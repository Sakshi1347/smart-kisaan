"""
Smart Kisaan — Unified Bilingual Hindi + Kumaoni ASR (Whisper + LoRA PEFT)

Fine-tunes a pretrained multilingual Whisper model (default: openai/whisper-small)
using parameter-efficient LoRA adapters on balanced Hindi + Kumaoni audio-text pairs.
Both languages share Devanagari script, enabling cross-lingual transfer from Hindi
to low-resource Kumaoni.

Produces examiner-ready proof in artifacts/whisper_lora/:
  - adapter/                   (LoRA adapter weights + processor)
  - metrics.json               (Baseline vs Fine-tuned WER & CER per language)
  - loss_curve.png             (Training & validation loss curve)
  - wer_cer_comparison.png     (Before vs After bar chart for Hindi & Kumaoni)
  - sample_predictions.csv     (Ground Truth vs Base vs Fine-tuned transcriptions)

Usage (Google Colab T4 GPU recommended):
  python train_hindi_kumaoni_whisper_lora.py --model-name openai/whisper-small --max-per-lang 800 --epochs 3
"""

from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Union

import jiwer
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import torch
from peft import LoraConfig, get_peft_model
from torch.utils.data import Dataset
from tqdm import tqdm
from transformers import (
    Seq2SeqTrainer,
    Seq2SeqTrainingArguments,
    WhisperForConditionalGeneration,
    WhisperProcessor,
)

from data_utils import (
    TARGET_SR,
    AudioSample,
    load_custom_csv_samples,
    load_hindi_samples,
    load_kumaoni_samples,
    seed_everything,
    split_samples,
)


def normalize_devanagari(text: str) -> str:
    """Light normalization for fair WER/CER evaluation without stripping Devanagari matras."""
    cleaned = re.sub(r"[।,;:!?\"'()\[\]{}\-–—]+", " ", str(text or ""))
    cleaned = re.sub(r"\s+", " ", cleaned).strip().lower()
    return cleaned


class WhisperAsrDataset(Dataset):
    def __init__(self, samples: List[AudioSample], processor: WhisperProcessor):
        self.samples = samples
        self.processor = processor

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> Dict[str, Any]:
        sample = self.samples[idx]
        input_features = self.processor.feature_extractor(
            sample.audio, sampling_rate=TARGET_SR
        ).input_features[0]
        labels = self.processor.tokenizer(sample.text).input_ids
        return {"input_features": input_features, "labels": labels}


@dataclass
class WhisperSeq2SeqCollator:
    processor: WhisperProcessor

    def __call__(self, features: List[Dict[str, Union[List[int], torch.Tensor]]]) -> Dict[str, torch.Tensor]:
        input_features = [{"input_features": f["input_features"]} for f in features]
        batch = self.processor.feature_extractor.pad(input_features, return_tensors="pt")

        label_features = [{"input_ids": f["labels"]} for f in features]
        labels_batch = self.processor.tokenizer.pad(label_features, return_tensors="pt")

        labels = labels_batch["input_ids"].masked_fill(labels_batch.attention_mask.ne(1), -100)
        bos_id = self.processor.tokenizer.bos_token_id
        if bos_id is not None and labels.shape[1] > 0 and (labels[:, 0] == bos_id).all().item():
            labels = labels[:, 1:]

        batch["labels"] = labels
        return batch


@torch.inference_mode()
def evaluate_model(
    model: torch.nn.Module,
    processor: WhisperProcessor,
    samples: List[AudioSample],
    device: torch.device,
    batch_size: int = 8,
    desc: str = "Evaluating",
) -> Dict[str, Any]:
    """Compute WER & CER separately for Hindi, Kumaoni, and Overall."""
    model.eval()
    forced_decoder_ids = processor.get_decoder_prompt_ids(language="hi", task="transcribe")

    predictions: List[str] = []
    references: List[str] = []
    languages: List[str] = []

    for start in tqdm(range(0, len(samples), batch_size), desc=desc):
        chunk = samples[start : start + batch_size]
        feats = processor.feature_extractor(
            [s.audio for s in chunk], sampling_rate=TARGET_SR, return_tensors="pt"
        ).input_features.to(device)
        if next(model.parameters()).dtype == torch.float16:
            feats = feats.half()

        gen_ids = model.generate(
            input_features=feats,
            forced_decoder_ids=forced_decoder_ids,
            max_new_tokens=160,
        )
        decoded = processor.batch_decode(gen_ids, skip_special_tokens=True)

        predictions.extend(decoded)
        references.extend(s.text for s in chunk)
        languages.extend(s.language for s in chunk)

    def _compute_subset(lang_filter: str | None) -> Dict[str, float]:
        refs_norm, preds_norm = [], []
        for r, p, l in zip(references, predictions, languages):
            if lang_filter is not None and l != lang_filter:
                continue
            rn = normalize_devanagari(r)
            pn = normalize_devanagari(p)
            if not rn:
                continue
            refs_norm.append(rn)
            preds_norm.append(pn)
        if not refs_norm:
            return {"wer": 0.0, "cer": 0.0, "count": 0}
        return {
            "wer": round(float(jiwer.wer(refs_norm, preds_norm)) * 100, 2),
            "cer": round(float(jiwer.cer(refs_norm, preds_norm)) * 100, 2),
            "count": len(refs_norm),
        }

    return {
        "overall": _compute_subset(None),
        "hindi": _compute_subset("hindi"),
        "kumaoni": _compute_subset("kumaoni"),
        "rows": [
            {"language": l, "reference": r, "prediction": p}
            for l, r, p in zip(languages, references, predictions)
        ],
    }


def plot_loss_curve(log_history: List[Dict[str, Any]], output_path: Path) -> None:
    tr_steps, tr_loss = [], []
    va_steps, va_loss = [], []
    for entry in log_history:
        if "loss" in entry and "step" in entry:
            tr_steps.append(entry["step"])
            tr_loss.append(entry["loss"])
        if "eval_loss" in entry and "step" in entry:
            va_steps.append(entry["step"])
            va_loss.append(entry["eval_loss"])

    fig, ax = plt.subplots(figsize=(7.5, 4.4))
    if tr_steps:
        ax.plot(tr_steps, tr_loss, label="Train Loss", marker="o")
    if va_steps:
        ax.plot(va_steps, va_loss, label="Validation Loss", marker="s")
    ax.set_title("Whisper + LoRA (Hindi + Kumaoni) — Loss Curve")
    ax.set_xlabel("Training Step")
    ax.set_ylabel("Loss")
    ax.grid(alpha=0.3)
    ax.legend()
    fig.tight_layout()
    fig.savefig(output_path, dpi=160)
    plt.close(fig)


def plot_wer_cer(baseline: Dict[str, Any], finetuned: Dict[str, Any], output_path: Path) -> None:
    labels = ["Hindi", "Kumaoni", "Overall"]
    keys = ["hindi", "kumaoni", "overall"]
    x = np.arange(len(labels))
    width = 0.35

    fig, axes = plt.subplots(1, 2, figsize=(11, 4.4))
    for ax, metric, title in [
        (axes[0], "wer", "Word Error Rate (WER % — Lower is Better)"),
        (axes[1], "cer", "Character Error Rate (CER % — Lower is Better)"),
    ]:
        base_vals = [baseline[k][metric] for k in keys]
        ft_vals = [finetuned[k][metric] for k in keys]
        b1 = ax.bar(x - width / 2, base_vals, width, label="Base Whisper", color="#94a3b8")
        b2 = ax.bar(x + width / 2, ft_vals, width, label="Fine-Tuned (LoRA)", color="#16a34a")
        ax.set_title(title)
        ax.set_xticks(x)
        ax.set_xticklabels(labels)
        ax.set_ylabel(f"{metric.upper()} (%)")
        ax.grid(axis="y", alpha=0.3)
        ax.legend()
        for bars in (b1, b2):
            for bar in bars:
                h = bar.get_height()
                ax.annotate(
                    f"{h:.1f}",
                    xy=(bar.get_x() + bar.get_width() / 2, h),
                    xytext=(0, 3),
                    textcoords="offset points",
                    ha="center",
                    fontsize=8,
                )

    fig.tight_layout()
    fig.savefig(output_path, dpi=160)
    plt.close(fig)


def main() -> None:
    parser = argparse.ArgumentParser(description="Fine-tune Whisper with LoRA on Hindi + Kumaoni.")
    parser.add_argument("--model-name", type=str, default="openai/whisper-small")
    parser.add_argument("--max-per-lang", type=int, default=800)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--grad-accum", type=int, default=2)
    parser.add_argument("--lr", type=float, default=1e-4)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--lora-alpha", type=int, default=32)
    parser.add_argument("--custom-csv", type=str, default="")
    parser.add_argument("--hf-token", type=str, default="")
    parser.add_argument("--output-dir", type=str, default="artifacts/whisper_lora")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    seed_everything(args.seed)
    out_dir = Path(args.output_dir)
    adapter_dir = out_dir / "adapter"
    out_dir.mkdir(parents=True, exist_ok=True)
    adapter_dir.mkdir(parents=True, exist_ok=True)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    use_fp16 = torch.cuda.is_available()
    print(f"[Whisper-LoRA] Device={device} | fp16={use_fp16} | base={args.model_name}")

    # 1. Load balanced Hindi + Kumaoni data
    samples: List[AudioSample] = []
    samples.extend(load_kumaoni_samples(max_samples=args.max_per_lang, hf_token=args.hf_token or None))
    samples.extend(load_hindi_samples(max_samples=args.max_per_lang, hf_token=args.hf_token or None))
    if args.custom_csv:
        samples.extend(load_custom_csv_samples(args.custom_csv))

    train_s, val_s, test_s = split_samples(samples, seed=args.seed)

    # 2. Load processor & base model
    processor = WhisperProcessor.from_pretrained(args.model_name, language="hi", task="transcribe")
    model = WhisperForConditionalGeneration.from_pretrained(args.model_name)
    model.config.forced_decoder_ids = processor.get_decoder_prompt_ids(language="hi", task="transcribe")
    model.config.suppress_tokens = []
    model.config.use_cache = False
    model.to(device)

    # 3. Measure BASELINE before fine-tuning
    print("\n[Whisper-LoRA] Step 1/3: Measuring baseline Whisper WER/CER ...")
    base_results = evaluate_model(model, processor, test_s, device, batch_size=args.batch_size, desc="Baseline")
    print(
        f"  Baseline -> Hindi WER={base_results['hindi']['wer']}% CER={base_results['hindi']['cer']}% | "
        f"Kumaoni WER={base_results['kumaoni']['wer']}% CER={base_results['kumaoni']['cer']}%"
    )

    # 4. Attach LoRA adapters (tiny trainable parameter footprint)
    lora_config = LoraConfig(
        r=args.lora_r,
        lora_alpha=args.lora_alpha,
        lora_dropout=0.05,
        bias="none",
        target_modules=["q_proj", "v_proj"],
    )
    model = get_peft_model(model, lora_config)
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    total = sum(p.numel() for p in model.parameters())
    print(f"[Whisper-LoRA] Trainable params: {trainable:,} / {total:,} ({100*trainable/total:.2f}%)")

    train_ds = WhisperAsrDataset(train_s, processor)
    val_ds = WhisperAsrDataset(val_s, processor)
    collator = WhisperSeq2SeqCollator(processor)

    training_args = Seq2SeqTrainingArguments(
        output_dir=str(out_dir / "checkpoints"),
        per_device_train_batch_size=args.batch_size,
        per_device_eval_batch_size=args.batch_size,
        gradient_accumulation_steps=args.grad_accum,
        learning_rate=args.lr,
        warmup_ratio=0.1,
        num_train_epochs=args.epochs,
        fp16=use_fp16,
        eval_strategy="epoch",
        save_strategy="epoch",
        logging_steps=15,
        predict_with_generate=False,
        remove_unused_columns=False,
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        report_to="none",
        seed=args.seed,
    )

    trainer = Seq2SeqTrainer(
        args=training_args,
        model=model,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        data_collator=collator,
        tokenizer=processor.feature_extractor,
    )

    print("\n[Whisper-LoRA] Step 2/3: Fine-tuning on Hindi + Kumaoni ...")
    trainer.train()

    # Save LoRA adapter + processor
    model.save_pretrained(str(adapter_dir))
    processor.save_pretrained(str(adapter_dir))

    # 5. Evaluate FINE-TUNED model on the EXACT same held-out test set
    print("\n[Whisper-LoRA] Step 3/3: Evaluating fine-tuned model ...")
    ft_results = evaluate_model(model, processor, test_s, device, batch_size=args.batch_size, desc="Fine-tuned")
    print(
        f"  Fine-tuned -> Hindi WER={ft_results['hindi']['wer']}% CER={ft_results['hindi']['cer']}% | "
        f"Kumaoni WER={ft_results['kumaoni']['wer']}% CER={ft_results['kumaoni']['cer']}%"
    )

    # Save comparison metrics, plots, and sample CSV
    metrics = {
        "base_model": args.model_name,
        "lora_r": args.lora_r,
        "lora_alpha": args.lora_alpha,
        "trainable_params": trainable,
        "total_params": total,
        "trainable_pct": round(100 * trainable / total, 2),
        "epochs": args.epochs,
        "split_sizes": {"train": len(train_s), "val": len(val_s), "test": len(test_s)},
        "baseline": {k: base_results[k] for k in ("overall", "hindi", "kumaoni")},
        "finetuned": {k: ft_results[k] for k in ("overall", "hindi", "kumaoni")},
    }
    with open(out_dir / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2, ensure_ascii=False)

    plot_loss_curve(trainer.state.log_history, out_dir / "loss_curve.png")
    plot_wer_cer(base_results, ft_results, out_dir / "wer_cer_comparison.png")

    sample_rows = []
    for base_row, ft_row in zip(base_results["rows"][:30], ft_results["rows"][:30]):
        sample_rows.append(
            {
                "language": base_row["language"],
                "ground_truth": base_row["reference"],
                "base_whisper": base_row["prediction"],
                "finetuned_whisper_lora": ft_row["prediction"],
            }
        )
    pd.DataFrame(sample_rows).to_csv(out_dir / "sample_predictions.csv", index=False, encoding="utf-8-sig")

    print(f"\n[Whisper-LoRA] All outputs saved to: {out_dir.resolve()}")


if __name__ == "__main__":
    main()
