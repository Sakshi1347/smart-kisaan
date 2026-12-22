"""
Shared dataset loading, audio preprocessing, and speaker-disjoint splitting
for Smart Kisaan Hindi + Kumaoni ML pipelines.

Public datasets used:
  - Kumaoni: sourabsb/kumaoni-dataset (Hugging Face, ~2,112 pairs, Devanagari + audio)
  - Hindi:   ai4bharat/IndicVoices ("hindi" config, streaming, gated free login)

Optional custom recordings CSV (--custom-csv):
  Columns: path,text,language,speaker_id
  where `language` is "hindi" or "kumaoni".
"""

from __future__ import annotations

import io
import os
import random
from dataclasses import dataclass
from pathlib import Path
from typing import Any, List, Optional, Tuple

import librosa
import numpy as np
import pandas as pd
import soundfile as sf
from sklearn.model_selection import GroupShuffleSplit, train_test_split
from tqdm import tqdm

TARGET_SR = 16000
LABEL_TO_ID = {"hindi": 0, "kumaoni": 1}
ID_TO_LABEL = {0: "hindi", 1: "kumaoni"}


@dataclass
class AudioSample:
    audio: np.ndarray  # mono float32 at 16 kHz
    text: str
    language: str  # "hindi" or "kumaoni"
    speaker_id: str
    source: str
    duration_sec: float


def seed_everything(seed: int = 42) -> None:
    random.seed(seed)
    np.random.seed(seed)
    try:
        import torch

        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)
    except ImportError:
        pass


def normalize_waveform(waveform: np.ndarray, orig_sr: int, target_sr: int = TARGET_SR) -> np.ndarray:
    """Convert to mono float32 resampled at target_sr."""
    arr = np.asarray(waveform, dtype=np.float32)
    if arr.ndim == 2:
        arr = np.mean(arr, axis=0 if arr.shape[0] <= arr.shape[1] else 1)
    if orig_sr != target_sr and arr.size > 0:
        arr = librosa.resample(arr, orig_sr=orig_sr, target_sr=target_sr)
    peak = float(np.max(np.abs(arr))) if arr.size > 0 else 0.0
    if peak > 1.0:
        arr = arr / peak
    return arr.astype(np.float32)


def load_audio_from_bytes_or_path(audio_obj: Any, target_sr: int = TARGET_SR) -> Optional[np.ndarray]:
    """Decode audio from Hugging Face Audio dict, raw bytes, or local file path."""
    if audio_obj is None:
        return None

    try:
        # Hugging Face Audio dict: {"array": ..., "sampling_rate": ..., "bytes": ..., "path": ...}
        if isinstance(audio_obj, dict):
            if audio_obj.get("array") is not None and audio_obj.get("sampling_rate"):
                return normalize_waveform(audio_obj["array"], int(audio_obj["sampling_rate"]), target_sr)
            if audio_obj.get("bytes"):
                wav, sr = sf.read(io.BytesIO(audio_obj["bytes"]), dtype="float32")
                return normalize_waveform(wav, int(sr), target_sr)
            if audio_obj.get("path") and os.path.exists(audio_obj["path"]):
                wav, sr = librosa.load(audio_obj["path"], sr=target_sr, mono=True)
                return wav.astype(np.float32)

        if isinstance(audio_obj, (bytes, bytearray)):
            wav, sr = sf.read(io.BytesIO(bytes(audio_obj)), dtype="float32")
            return normalize_waveform(wav, int(sr), target_sr)

        if isinstance(audio_obj, (str, Path)) and os.path.exists(str(audio_obj)):
            wav, sr = librosa.load(str(audio_obj), sr=target_sr, mono=True)
            return wav.astype(np.float32)
    except Exception:
        return None

    return None


def _pick_text_value(row: dict, candidates: Tuple[str, ...]) -> str:
    for key in candidates:
        val = row.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return ""


def _resolve_hf_audio(row: dict, repo_id: str, token: Optional[str]) -> Optional[np.ndarray]:
    for col in ("audio", "audio_path", "wav", "path"):
        if col not in row or row[col] is None:
            continue
        val = row[col]
        decoded = load_audio_from_bytes_or_path(val)
        if decoded is not None:
            return decoded

        # If it is a relative path inside the Hugging Face dataset repo, try downloading it
        if isinstance(val, str) and not os.path.exists(val):
            try:
                from huggingface_hub import hf_hub_download

                local_path = hf_hub_download(
                    repo_id=repo_id,
                    filename=val.lstrip("/"),
                    repo_type="dataset",
                    token=token,
                )
                wav, sr = librosa.load(local_path, sr=TARGET_SR, mono=True)
                return wav.astype(np.float32)
            except Exception:
                continue
    return None


def load_kumaoni_samples(
    max_samples: int = 1200,
    min_duration: float = 0.8,
    max_duration: float = 20.0,
    hf_token: Optional[str] = None,
    dataset_name: str = "sourabsb/kumaoni-dataset",
) -> List[AudioSample]:
    """Load Kumaoni speech samples (Devanagari transcripts) from Hugging Face."""
    from datasets import Audio, load_dataset

    token = hf_token or os.environ.get("HF_TOKEN") or None
    print(f"[Data] Loading Kumaoni dataset: {dataset_name} (max_samples={max_samples}) ...", flush=True)

    ds = load_dataset(dataset_name, split="train", token=token)
    if len(ds) > 0:
        print(f"[Data] Kumaoni columns: {list(ds.column_names)}", flush=True)
        for col in ("audio", "audio_path", "wav"):
            if col in ds.features and isinstance(ds.features[col], Audio):
                ds = ds.cast_column(col, Audio(decode=False))
    samples: List[AudioSample] = []

    pbar = tqdm(total=min(max_samples, len(ds)), desc="Loading Kumaoni", unit="clip")
    for idx, row in enumerate(ds):
        if len(samples) >= max_samples:
            break
        text = _pick_text_value(row, ("kumaoni", "text", "sentence", "transcription", "raw_transcription", "normalized"))
        if not text:
            continue
        wav = _resolve_hf_audio(row, dataset_name, token)
        if wav is None or wav.size == 0:
            continue
        dur = len(wav) / float(TARGET_SR)
        if dur < min_duration or dur > max_duration:
            continue

        speaker = str(row.get("speaker_id") or row.get("speaker") or f"kumaoni_{idx}")
        samples.append(
            AudioSample(
                audio=wav,
                text=text,
                language="kumaoni",
                speaker_id=speaker,
                source=dataset_name,
                duration_sec=dur,
            )
        )
        pbar.update(1)
    pbar.close()

    print(
        f"[Data] Loaded {len(samples)} valid Kumaoni samples ({sum(s.duration_sec for s in samples)/60:.1f} min).",
        flush=True,
    )
    return samples


def load_hindi_samples(
    max_samples: int = 1200,
    min_duration: float = 0.8,
    max_duration: float = 20.0,
    hf_token: Optional[str] = None,
    dataset_name: str = "google/fleurs",
    config_name: str = "hi_in",
    prefer_rural: bool = True,
) -> List[AudioSample]:
    """
    Stream Hindi samples from Hugging Face.
    Defaults to ungated `google/fleurs` (`hi_in`) for fast, reliable Colab loading
    (no token required). Also works with gated `ai4bharat/IndicVoices` (`hindi`)
    when an HF token is provided.
    """
    from datasets import Audio, load_dataset

    token = hf_token or os.environ.get("HF_TOKEN") or None
    print(f"[Data] Streaming Hindi dataset: {dataset_name} ({config_name}, max_samples={max_samples}) ...", flush=True)

    try:
        stream = load_dataset(
            dataset_name,
            config_name,
            split="train",
            streaming=True,
            token=token,
        )
        # decode=False avoids TorchCodec/FFmpeg failures in Google Colab (datasets 3.x / 4.x)
        try:
            stream = stream.cast_column("audio", Audio(decode=False))
        except Exception:
            if hasattr(stream, "decode"):
                stream = stream.decode(False)
    except Exception as exc:
        print(
            "\n[Data] WARNING: Could not open Hindi dataset "
            f"'{dataset_name}'. Reason: {exc}\n",
            flush=True,
        )
        return []

    samples: List[AudioSample] = []
    use_rural_filter = prefer_rural and ("indicvoices" in dataset_name.lower())
    seen_cap = max_samples * (4 if use_rural_filter else 2)

    pbar = tqdm(total=max_samples, desc="Loading Hindi", unit="clip")
    for idx, row in enumerate(stream):
        if len(samples) >= max_samples or idx >= seen_cap:
            break

        area = str(row.get("area") or "").lower()
        state = str(row.get("state") or "").lower()

        if use_rural_filter and idx < (max_samples * 2):
            if "uttarakhand" not in state and "rural" not in area:
                continue

        text = _pick_text_value(
            row,
            ("raw_transcription", "transcription", "normalized", "text", "verbatim", "sentence"),
        )
        if not text:
            continue

        wav = load_audio_from_bytes_or_path(row.get("audio"), target_sr=TARGET_SR)
        if wav is None or wav.size == 0:
            continue
        dur = len(wav) / float(TARGET_SR)
        if dur < min_duration or dur > max_duration:
            continue

        speaker = str(row.get("speaker_id") or row.get("id") or f"hindi_{idx}")
        samples.append(
            AudioSample(
                audio=wav,
                text=text,
                language="hindi",
                speaker_id=speaker,
                source=f"{dataset_name}/{state or 'india'}",
                duration_sec=dur,
            )
        )
        pbar.update(1)
    pbar.close()

    print(
        f"[Data] Loaded {len(samples)} valid Hindi samples ({sum(s.duration_sec for s in samples)/60:.1f} min).",
        flush=True,
    )
    return samples


def load_custom_csv_samples(
    csv_path: str,
    min_duration: float = 0.5,
    max_duration: float = 25.0,
) -> List[AudioSample]:
    """
    Load optional self-recorded Smart Kisaan audio clips from a CSV manifest.
    Expected columns: path,text,language,speaker_id
    (`speaker_id` is optional).
    """
    if not csv_path or not os.path.exists(csv_path):
        return []

    df = pd.read_csv(csv_path)
    base_dir = Path(csv_path).parent
    samples: List[AudioSample] = []

    for idx, row in df.iterrows():
        lang = str(row.get("language", "")).strip().lower()
        if lang not in LABEL_TO_ID:
            continue
        raw_path = Path(str(row.get("path", "")).strip())
        audio_path = raw_path if raw_path.is_absolute() else (base_dir / raw_path)
        if not audio_path.exists():
            continue
        text = str(row.get("text", "")).strip()
        if not text:
            continue
        wav, _ = librosa.load(str(audio_path), sr=TARGET_SR, mono=True)
        dur = len(wav) / float(TARGET_SR)
        if dur < min_duration or dur > max_duration:
            continue
        speaker = str(row.get("speaker_id") or f"custom_{lang}_{idx}")
        samples.append(
            AudioSample(
                audio=wav.astype(np.float32),
                text=text,
                language=lang,
                speaker_id=speaker,
                source="custom_csv",
                duration_sec=dur,
            )
        )

    print(f"[Data] Loaded {len(samples)} custom recordings from {csv_path}.")
    return samples


def split_samples(
    samples: List[AudioSample],
    val_ratio: float = 0.12,
    test_ratio: float = 0.15,
    seed: int = 42,
) -> Tuple[List[AudioSample], List[AudioSample], List[AudioSample]]:
    """
    Speaker-disjoint split per language whenever multiple speakers are repeated;
    otherwise stratified random split per language.
    """
    train_all: List[AudioSample] = []
    val_all: List[AudioSample] = []
    test_all: List[AudioSample] = []

    for lang in ("hindi", "kumaoni"):
        bucket = [s for s in samples if s.language == lang]
        if len(bucket) < 10:
            raise ValueError(
                f"Not enough '{lang}' samples ({len(bucket)}) to split safely. Need at least 10."
            )
        speakers = [s.speaker_id for s in bucket]
        unique_speakers = set(speakers)
        indices = np.arange(len(bucket))

        has_repeated_speakers = len(unique_speakers) < len(bucket) and len(unique_speakers) >= 6
        if has_repeated_speakers:
            gss_test = GroupShuffleSplit(n_splits=1, test_size=test_ratio, random_state=seed)
            rem_idx, test_idx = next(gss_test.split(indices, groups=speakers))
            rem_groups = [speakers[i] for i in rem_idx]
            rel_val = val_ratio / (1.0 - test_ratio)
            gss_val = GroupShuffleSplit(n_splits=1, test_size=rel_val, random_state=seed + 1)
            tr_sub, va_sub = next(gss_val.split(rem_idx, groups=rem_groups))
            train_idx = rem_idx[tr_sub]
            val_idx = rem_idx[va_sub]
        else:
            rem_idx, test_idx = train_test_split(indices, test_size=test_ratio, random_state=seed)
            rel_val = val_ratio / (1.0 - test_ratio)
            train_idx, val_idx = train_test_split(rem_idx, test_size=rel_val, random_state=seed + 1)

        train_all.extend(bucket[int(i)] for i in train_idx)
        val_all.extend(bucket[int(i)] for i in val_idx)
        test_all.extend(bucket[int(i)] for i in test_idx)

    rng = random.Random(seed)
    rng.shuffle(train_all)
    rng.shuffle(val_all)
    rng.shuffle(test_all)

    def _stats(name: str, items: List[AudioSample]) -> str:
        hi = sum(1 for s in items if s.language == "hindi")
        km = sum(1 for s in items if s.language == "kumaoni")
        mins = sum(s.duration_sec for s in items) / 60.0
        return f"  {name:5s}: {len(items):4d} clips (hindi={hi}, kumaoni={km}, {mins:.1f} min)"

    print("[Data] Final split:")
    print(_stats("train", train_all))
    print(_stats("val", val_all))
    print(_stats("test", test_all))

    return train_all, val_all, test_all
