# Smart Kisaan — Hindi + Kumaoni Speech ML Module

This folder adds **real, trained Machine Learning models** for **Hindi** and **Kumaoni** (Central Pahadi language of Uttarakhand) without removing or affecting English, Punjabi, or Marathi anywhere in Smart Kisaan.

---

## What Is Inside

| File | Purpose |
| :--- | :--- |
| `data_utils.py` | Shared loader for `sourabsb/kumaoni-dataset` (Kumaoni), `ai4bharat/IndicVoices` (`hindi`, streaming), and optional custom Smart Kisaan recordings CSV. Performs 16 kHz mono resampling and speaker-disjoint train/val/test splits. |
| `train_hindi_kumaoni_classifier.py` | Trains a compact **2D CNN** on 64-bin **Log-Mel Spectrograms** (with SpecAugment) to classify **Hindi vs. Kumaoni** speech. Saves `best_model.pt`, `metrics.json`, `training_curves.png`, and `confusion_matrix.png`. |
| `train_hindi_kumaoni_whisper_lora.py` | Fine-tunes **`openai/whisper-small` with LoRA (PEFT)** on balanced Hindi + Kumaoni audio-text pairs (both in Devanagari script). Measures **Base Whisper vs. Fine-Tuned** WER & CER separately for Hindi and Kumaoni. Saves `adapter/`, `metrics.json`, `loss_curve.png`, `wer_cer_comparison.png`, and `sample_predictions.csv`. |
| `serve.py` | Lightweight **FastAPI** server exposing `/health`, `/predict-language`, and `/transcribe`. |
| `SmartKisaan_Hindi_Kumaoni_ML.ipynb` | One-click **Google Colab (T4 GPU)** notebook that runs everything and downloads `artifacts/`. |

---

## Quick Start (Free Google Colab T4 GPU)

1. Open [Google Colab](https://colab.research.google.com/) and upload `SmartKisaan_Hindi_Kumaoni_ML.ipynb`.
2. Switch runtime: **Runtime → Change runtime type → T4 GPU**.
3. Create a free Hugging Face account, accept terms on [`ai4bharat/IndicVoices`](https://huggingface.co/datasets/ai4bharat/IndicVoices), and log in when Cell 3 prompts for your Read token.
4. Run cells top to bottom.
   - Tip: Test Whisper quickly first with `--model-name openai/whisper-tiny` and `--max-per-lang 200`, then run full `openai/whisper-small` with `--max-per-lang 800` for your final viva graphs.
5. Download `smart_kisaan_ml_artifacts.zip` and extract its `artifacts/` folder right inside `farmner-main/ml/`.

---

## Optional: Add Your Own Farming Voice Clips (Huge Viva Bonus)

Record 30–60 short clips of yourself or friends speaking Smart Kisaan terms (*PM-KISAN, khasra, khatauni, fasal bima, gehu, dhan, madua*, names, mobile numbers) in Hindi and Kumaoni. Save a `manifest.csv`:

```csv
path,text,language,speaker_id
clips/hi_01.wav,मेरा नाम रमेश कुमार है,hindi,spk1
clips/km_01.wav,म्यर नौ रमेश छ,kumaoni,spk2
```

Pass `--custom-csv /path/to/manifest.csv` to either training script. Use a separate `speaker_id` for test speakers so evaluation stays unbiased.

---

## Running the Local Inference Server & Connecting to Smart Kisaan

```powershell
cd farmner-main/ml
pip install -r requirements.txt
uvicorn serve:app --host 0.0.0.0 --port 8000
```

Then in `farmner-main/.env.local`, set:

```env
VITE_CUSTOM_ASR_URL=http://localhost:8000
```

- When `VITE_CUSTOM_ASR_URL` is set and the server is running, Smart Kisaan's opt-in helper (`src/lib/customSpeechModel.ts`) can call `/predict-language` and `/transcribe`.
- When it is unset or offline, **English, Hindi, Punjabi, and Marathi** continue working seamlessly via the existing browser Web Speech API.

---

## Viva Proof Checklist (What to Show Your Examiner)

1. **Dataset Summary:** Balanced Hindi (`ai4bharat/IndicVoices`, rural/Uttarakhand prioritized) + Kumaoni (`sourabsb/kumaoni-dataset`), 16 kHz mono, speaker-disjoint split.
2. **Classifier Graphs:** `artifacts/classifier/training_curves.png` & `artifacts/classifier/confusion_matrix.png` + Accuracy / Macro-F1.
3. **ASR Graphs:** `artifacts/whisper_lora/loss_curve.png` & `artifacts/whisper_lora/wer_cer_comparison.png` showing **Base Whisper vs. Fine-Tuned Whisper-LoRA** WER & CER separately on Hindi and Kumaoni.
4. **Parameter Efficiency:** Report `trainable_pct` from `artifacts/whisper_lora/metrics.json` (LoRA trains only a tiny fraction of Whisper parameters!).
5. **Sample Table:** Open `artifacts/whisper_lora/sample_predictions.csv` showing real Ground Truth vs. Base vs. Fine-Tuned transcriptions.
6. **Scalability Line:** *"Our LoRA adapter pipeline is modular and language-agnostic. Adding Marathi or Punjabi accents later only requires swapping in the target `IndicVoices` subset — English and all other app languages remain untouched."*
