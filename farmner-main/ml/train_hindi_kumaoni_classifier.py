"""
Smart Kisaan — Hindi vs. Kumaoni Language/Accent Classifier (Log-Mel 2D CNN)

Trains a fast, lightweight PyTorch CNN on 64-bin Log-Mel Spectrograms extracted
from 16 kHz Hindi & Kumaoni speech clips. Produces examiner-ready outputs:
  - artifacts/classifier/best_model.pt
  - artifacts/classifier/metrics.json
  - artifacts/classifier/training_curves.png
  - artifacts/classifier/confusion_matrix.png

Usage:
  python train_hindi_kumaoni_classifier.py --max-per-lang 800 --epochs 15
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import List, Tuple

import librosa
import matplotlib.pyplot as plt
import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from torch.utils.data import DataLoader, Dataset

from data_utils import (
    ID_TO_LABEL,
    LABEL_TO_ID,
    TARGET_SR,
    AudioSample,
    load_custom_csv_samples,
    load_hindi_samples,
    load_kumaoni_samples,
    seed_everything,
    split_samples,
)


def extract_log_mel(
    waveform: np.ndarray,
    sr: int = TARGET_SR,
    clip_seconds: float = 4.0,
    n_mels: int = 64,
    n_fft: int = 1024,
    hop_length: int = 256,
) -> np.ndarray:
    """Convert raw audio to a fixed-size standardized Log-Mel Spectrogram (n_mels, time_frames)."""
    target_len = int(sr * clip_seconds)
    wav = np.asarray(waveform, dtype=np.float32)

    if len(wav) > target_len:
        # Center crop for deterministic evaluation
        start = (len(wav) - target_len) // 2
        wav = wav[start : start + target_len]
    elif len(wav) < target_len:
        wav = np.pad(wav, (0, target_len - len(wav)), mode="constant")

    mel = librosa.feature.melspectrogram(
        y=wav,
        sr=sr,
        n_fft=n_fft,
        hop_length=hop_length,
        n_mels=n_mels,
        fmin=50,
        fmax=7600,
    )
    log_mel = librosa.power_to_db(mel, ref=np.max)
    mean = float(np.mean(log_mel))
    std = float(np.std(log_mel)) + 1e-6
    return ((log_mel - mean) / std).astype(np.float32)


def spec_augment(spec: np.ndarray, freq_mask: int = 8, time_mask: int = 20) -> np.ndarray:
    """Lightweight SpecAugment to reduce overfitting on small regional datasets."""
    out = spec.copy()
    n_mels, n_frames = out.shape
    if n_mels > freq_mask:
        f = np.random.randint(0, freq_mask)
        f0 = np.random.randint(0, n_mels - f)
        out[f0 : f0 + f, :] = 0.0
    if n_frames > time_mask:
        t = np.random.randint(0, time_mask)
        t0 = np.random.randint(0, n_frames - t)
        out[:, t0 : t0 + t] = 0.0
    return out


class LogMelDataset(Dataset):
    def __init__(self, samples: List[AudioSample], clip_seconds: float, n_mels: int, augment: bool):
        self.features = [extract_log_mel(s.audio, clip_seconds=clip_seconds, n_mels=n_mels) for s in samples]
        self.labels = [LABEL_TO_ID[s.language] for s in samples]
        self.augment = augment

    def __len__(self) -> int:
        return len(self.labels)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        feat = self.features[idx]
        if self.augment:
            feat = spec_augment(feat)
        x = torch.from_numpy(feat).unsqueeze(0)  # (1, n_mels, time)
        y = torch.tensor(self.labels[idx], dtype=torch.long)
        return x, y


class HindiKumaoniCNN(nn.Module):
    """Compact 3-block 2D CNN for binary Hindi vs. Kumaoni speech classification."""

    def __init__(self, num_classes: int = 2):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(1, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d((4, 4)),
            nn.Flatten(),
            nn.Dropout(0.35),
            nn.Linear(128 * 4 * 4, 128),
            nn.ReLU(inplace=True),
            nn.Dropout(0.25),
            nn.Linear(128, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


def plot_curves(history: dict, output_path: Path) -> None:
    epochs = range(1, len(history["train_loss"]) + 1)
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.2))

    axes[0].plot(epochs, history["train_loss"], label="Train Loss", marker="o")
    axes[0].plot(epochs, history["val_loss"], label="Val Loss", marker="s")
    axes[0].set_title("Hindi vs Kumaoni CNN — Loss")
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("Cross-Entropy Loss")
    axes[0].grid(alpha=0.3)
    axes[0].legend()

    axes[1].plot(epochs, [a * 100 for a in history["train_acc"]], label="Train Acc", marker="o")
    axes[1].plot(epochs, [a * 100 for a in history["val_acc"]], label="Val Acc", marker="s")
    axes[1].set_title("Hindi vs Kumaoni CNN — Accuracy")
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Accuracy (%)")
    axes[1].grid(alpha=0.3)
    axes[1].legend()

    fig.tight_layout()
    fig.savefig(output_path, dpi=160)
    plt.close(fig)


def plot_confusion(cm: np.ndarray, output_path: Path) -> None:
    fig, ax = plt.subplots(figsize=(5.2, 4.6))
    im = ax.imshow(cm, interpolation="nearest", cmap=plt.cm.Greens)
    fig.colorbar(im, ax=ax)

    labels = [ID_TO_LABEL[0].title(), ID_TO_LABEL[1].title()]
    ax.set(
        xticks=[0, 1],
        yticks=[0, 1],
        xticklabels=labels,
        yticklabels=labels,
        ylabel="Actual Language",
        xlabel="Predicted Language",
        title="Test Confusion Matrix (Hindi vs Kumaoni)",
    )

    thresh = cm.max() / 2.0 if cm.max() > 0 else 0.5
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(
                j,
                i,
                format(cm[i, j], "d"),
                ha="center",
                va="center",
                color="white" if cm[i, j] > thresh else "black",
                fontsize=14,
                fontweight="bold",
            )

    fig.tight_layout()
    fig.savefig(output_path, dpi=160)
    plt.close(fig)


def run_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
    optimizer: torch.optim.Optimizer | None = None,
) -> Tuple[float, float, List[int], List[int]]:
    is_train = optimizer is not None
    model.train() if is_train else model.eval()

    total_loss = 0.0
    preds_all: List[int] = []
    targets_all: List[int] = []

    with torch.set_grad_enabled(is_train):
        for x, y in loader:
            x, y = x.to(device), y.to(device)
            if is_train:
                optimizer.zero_grad()
            logits = model(x)
            loss = criterion(logits, y)
            if is_train:
                loss.backward()
                optimizer.step()
            total_loss += float(loss.item()) * len(y)
            preds_all.extend(logits.argmax(dim=1).cpu().tolist())
            targets_all.extend(y.cpu().tolist())

    avg_loss = total_loss / max(1, len(targets_all))
    acc = accuracy_score(targets_all, preds_all)
    return avg_loss, acc, targets_all, preds_all


def main() -> None:
    parser = argparse.ArgumentParser(description="Train Hindi vs Kumaoni audio classifier.")
    parser.add_argument("--max-per-lang", type=int, default=800)
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--lr", type=float, default=1e-3)
    parser.add_argument("--clip-seconds", type=float, default=4.0)
    parser.add_argument("--n-mels", type=int, default=64)
    parser.add_argument("--custom-csv", type=str, default="")
    parser.add_argument("--hf-token", type=str, default="")
    parser.add_argument("--output-dir", type=str, default="artifacts/classifier")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    seed_everything(args.seed)
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[Classifier] Using device: {device}")

    samples = []
    samples.extend(load_kumaoni_samples(max_samples=args.max_per_lang, hf_token=args.hf_token or None))
    samples.extend(load_hindi_samples(max_samples=args.max_per_lang, hf_token=args.hf_token or None))
    if args.custom_csv:
        samples.extend(load_custom_csv_samples(args.custom_csv))

    train_s, val_s, test_s = split_samples(samples, seed=args.seed)

    train_ds = LogMelDataset(train_s, args.clip_seconds, args.n_mels, augment=True)
    val_ds = LogMelDataset(val_s, args.clip_seconds, args.n_mels, augment=False)
    test_ds = LogMelDataset(test_s, args.clip_seconds, args.n_mels, augment=False)

    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=args.batch_size, shuffle=False)
    test_loader = DataLoader(test_ds, batch_size=args.batch_size, shuffle=False)

    # Balanced class weights in case Hindi/Kumaoni counts differ slightly
    counts = np.bincount(train_ds.labels, minlength=2).astype(np.float32)
    weights = counts.sum() / (2.0 * np.maximum(counts, 1.0))
    criterion = nn.CrossEntropyLoss(weight=torch.tensor(weights, device=device))

    model = HindiKumaoniCNN(num_classes=2).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs)

    history = {"train_loss": [], "val_loss": [], "train_acc": [], "val_acc": []}
    best_val_acc = -1.0
    best_path = out_dir / "best_model.pt"

    for epoch in range(1, args.epochs + 1):
        tr_loss, tr_acc, _, _ = run_epoch(model, train_loader, criterion, device, optimizer)
        va_loss, va_acc, _, _ = run_epoch(model, val_loader, criterion, device)
        scheduler.step()

        history["train_loss"].append(tr_loss)
        history["val_loss"].append(va_loss)
        history["train_acc"].append(tr_acc)
        history["val_acc"].append(va_acc)

        print(
            f"Epoch {epoch:02d}/{args.epochs} | "
            f"train_loss={tr_loss:.4f} acc={tr_acc*100:.1f}% | "
            f"val_loss={va_loss:.4f} acc={va_acc*100:.1f}%"
        )

        if va_acc >= best_val_acc:
            best_val_acc = va_acc
            torch.save(
                {
                    "state_dict": model.state_dict(),
                    "clip_seconds": args.clip_seconds,
                    "n_mels": args.n_mels,
                    "sample_rate": TARGET_SR,
                    "id_to_label": ID_TO_LABEL,
                },
                best_path,
            )

    # Load best checkpoint and evaluate on held-out test set
    ckpt = torch.load(best_path, map_location=device, weights_only=False)
    model.load_state_dict(ckpt["state_dict"])
    test_loss, test_acc, y_true, y_pred = run_epoch(model, test_loader, criterion, device)

    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    metrics = {
        "test_loss": round(test_loss, 4),
        "test_accuracy": round(float(test_acc), 4),
        "precision_macro": round(float(precision_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "recall_macro": round(float(recall_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "f1_macro": round(float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "confusion_matrix": cm.tolist(),
        "labels": [ID_TO_LABEL[0], ID_TO_LABEL[1]],
        "report": classification_report(
            y_true, y_pred, target_names=[ID_TO_LABEL[0], ID_TO_LABEL[1]], output_dict=True, zero_division=0
        ),
        "train_samples": len(train_s),
        "val_samples": len(val_s),
        "test_samples": len(test_s),
    }

    with open(out_dir / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2, ensure_ascii=False)

    plot_curves(history, out_dir / "training_curves.png")
    plot_confusion(cm, out_dir / "confusion_matrix.png")

    print("\n[Classifier] Test Results:")
    print(f"  Accuracy : {metrics['test_accuracy']*100:.2f}%")
    print(f"  F1 Macro : {metrics['f1_macro']*100:.2f}%")
    print(f"  Saved to : {out_dir.resolve()}")


if __name__ == "__main__":
    main()
