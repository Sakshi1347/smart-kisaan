"""
Smart Kisaan — FastAPI Inference Server for Hindi + Kumaoni ML Models

Loads whichever trained artifacts exist inside ./artifacts/:
  - artifacts/classifier/best_model.pt   (Hindi vs Kumaoni CNN classifier)
  - artifacts/whisper_lora/adapter/      (Whisper + LoRA bilingual ASR)

Endpoints:
  GET  /health             -> model status & device
  POST /predict-language   -> {"language": "hindi"|"kumaoni", "confidence": 0.94, "probabilities": {...}}
  POST /transcribe         -> {"text": "...", "detected_language": "...", "language_confidence": 0.94, "model": "..."}

Run locally:
  uvicorn serve:app --host 0.0.0.0 --port 8000 --reload
"""

from __future__ import annotations

import io
import json
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, Optional

import librosa
import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from data_utils import TARGET_SR, normalize_waveform
from train_hindi_kumaoni_classifier import HindiKumaoniCNN, extract_log_mel

BASE_DIR = Path(__file__).parent
CLASSIFIER_PATH = Path(os.environ.get("CLASSIFIER_PATH", BASE_DIR / "artifacts" / "classifier" / "best_model.pt"))
ADAPTER_DIR = Path(os.environ.get("WHISPER_ADAPTER_DIR", BASE_DIR / "artifacts" / "whisper_lora" / "adapter"))
METRICS_PATH = Path(os.environ.get("WHISPER_METRICS_PATH", BASE_DIR / "artifacts" / "whisper_lora" / "metrics.json"))

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

app = FastAPI(
    title="Smart Kisaan Hindi + Kumaoni Speech ML API",
    version="1.0.0",
    description="Optional regional speech backend (Web Speech API remains the default fallback in frontend).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Runtime state
_classifier_model: Optional[HindiKumaoniCNN] = None
_classifier_meta: Dict[str, Any] = {}
_asr_model: Any = None
_asr_processor: Any = None
_asr_base_name: str = ""


def _decode_uploaded_audio(raw_bytes: bytes, filename: str) -> np.ndarray:
    """Decode WAV/FLAC/OGG/MP3/WebM bytes into 16 kHz mono float32 waveform."""
    try:
        wav, sr = sf.read(io.BytesIO(raw_bytes), dtype="float32")
        return normalize_waveform(wav, int(sr), TARGET_SR)
    except Exception:
        pass

    suffix = Path(filename or "audio.webm").suffix or ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_in:
        tmp_in.write(raw_bytes)
        in_path = tmp_in.name

    out_path = in_path + ".wav"
    try:
        try:
            subprocess.run(
                ["ffmpeg", "-y", "-i", in_path, "-ar", str(TARGET_SR), "-ac", "1", out_path],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            wav, _ = librosa.load(out_path, sr=TARGET_SR, mono=True)
            return wav.astype(np.float32)
        except Exception:
            wav, _ = librosa.load(in_path, sr=TARGET_SR, mono=True)
            return wav.astype(np.float32)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not decode audio file: {exc}") from exc
    finally:
        for p in (in_path, out_path):
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass


def _load_models() -> None:
    global _classifier_model, _classifier_meta, _asr_model, _asr_processor, _asr_base_name

    if CLASSIFIER_PATH.exists():
        ckpt = torch.load(CLASSIFIER_PATH, map_location=DEVICE, weights_only=False)
        model = HindiKumaoniCNN(num_classes=2).to(DEVICE)
        model.load_state_dict(ckpt["state_dict"])
        model.eval()
        _classifier_model = model
        _classifier_meta = {
            "clip_seconds": float(ckpt.get("clip_seconds", 4.0)),
            "n_mels": int(ckpt.get("n_mels", 64)),
            "id_to_label": {int(k): v for k, v in ckpt.get("id_to_label", {0: "hindi", 1: "kumaoni"}).items()},
        }
        print(f"[Serve] Loaded classifier from {CLASSIFIER_PATH}")
    else:
        print(f"[Serve] Classifier not found at {CLASSIFIER_PATH} (skipping).")

    if ADAPTER_DIR.exists():
        from peft import PeftModel
        from transformers import WhisperForConditionalGeneration, WhisperProcessor

        base_name = "openai/whisper-small"
        if METRICS_PATH.exists():
            try:
                base_name = json.loads(METRICS_PATH.read_text(encoding="utf-8")).get("base_model", base_name)
            except Exception:
                pass
        _asr_base_name = base_name
        _asr_processor = WhisperProcessor.from_pretrained(str(ADAPTER_DIR))
        base_model = WhisperForConditionalGeneration.from_pretrained(base_name)
        _asr_model = PeftModel.from_pretrained(base_model, str(ADAPTER_DIR)).to(DEVICE)
        _asr_model.eval()
        print(f"[Serve] Loaded Whisper-LoRA ({base_name}) from {ADAPTER_DIR}")
    else:
        print(f"[Serve] Whisper-LoRA adapter not found at {ADAPTER_DIR} (skipping).")


def _run_classifier(wav: np.ndarray) -> Dict[str, Any]:
    if _classifier_model is None:
        return {}
    spec = extract_log_mel(
        wav,
        sr=TARGET_SR,
        clip_seconds=_classifier_meta["clip_seconds"],
        n_mels=_classifier_meta["n_mels"],
    )
    x = torch.from_numpy(spec).unsqueeze(0).unsqueeze(0).to(DEVICE)
    with torch.inference_mode():
        probs = torch.softmax(_classifier_model(x), dim=1)[0].cpu().numpy()
    id_to_label = _classifier_meta["id_to_label"]
    best_id = int(np.argmax(probs))
    return {
        "language": id_to_label[best_id],
        "confidence": round(float(probs[best_id]), 4),
        "probabilities": {id_to_label[i]: round(float(probs[i]), 4) for i in range(len(probs))},
    }


@app.on_event("startup")
def startup_event() -> None:
    _load_models()


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "device": str(DEVICE),
        "classifier_loaded": _classifier_model is not None,
        "whisper_lora_loaded": _asr_model is not None,
        "base_model": _asr_base_name or None,
        "supported_languages": ["hindi", "kumaoni"],
    }


@app.post("/predict-language")
async def predict_language(file: UploadFile = File(...)) -> Dict[str, Any]:
    if _classifier_model is None:
        raise HTTPException(
            status_code=503,
            detail="Classifier model not loaded. Run train_hindi_kumaoni_classifier.py first.",
        )
    raw = await file.read()
    wav = _decode_uploaded_audio(raw, file.filename or "audio.webm")
    return _run_classifier(wav)


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)) -> Dict[str, Any]:
    if _asr_model is None or _asr_processor is None:
        raise HTTPException(
            status_code=503,
            detail="Whisper-LoRA adapter not loaded. Run train_hindi_kumaoni_whisper_lora.py first.",
        )
    raw = await file.read()
    wav = _decode_uploaded_audio(raw, file.filename or "audio.webm")

    cls_result = _run_classifier(wav)
    feats = _asr_processor.feature_extractor(wav, sampling_rate=TARGET_SR, return_tensors="pt").input_features.to(
        DEVICE
    )
    forced_ids = _asr_processor.get_decoder_prompt_ids(language="hi", task="transcribe")

    with torch.inference_mode():
        gen_ids = _asr_model.generate(
            input_features=feats,
            forced_decoder_ids=forced_ids,
            max_new_tokens=160,
        )
    text = _asr_processor.batch_decode(gen_ids, skip_special_tokens=True)[0].strip()

    return {
        "text": text,
        "detected_language": cls_result.get("language", "hindi/kumaoni"),
        "language_confidence": cls_result.get("confidence"),
        "probabilities": cls_result.get("probabilities"),
        "model": f"{_asr_base_name}+lora-hindi-kumaoni",
    }
