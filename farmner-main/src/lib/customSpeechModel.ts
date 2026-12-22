/**
 * Smart Kisaan — Opt-in Custom Hindi + Kumaoni Speech ML Client
 *
 * Connects to the optional FastAPI server (`ml/serve.py`) hosting:
 *   1. Hindi vs. Kumaoni Log-Mel 2D CNN language/accent classifier
 *   2. Unified Bilingual Hindi + Kumaoni Whisper-LoRA ASR model
 *
 * IMPORTANT:
 * - Strictly opt-in via VITE_CUSTOM_ASR_URL (e.g. http://localhost:8000).
 * - Does NOT remove or modify English, Hindi, Punjabi, or Marathi Web Speech API support.
 * - Returns null on network/server failure so callers can smoothly fall back to Web Speech API.
 */

export type CustomDetectedLanguage = "hindi" | "kumaoni" | "hindi/kumaoni";

export interface CustomAsrHealth {
  status: string;
  device: string;
  classifier_loaded: boolean;
  whisper_lora_loaded: boolean;
  base_model: string | null;
  supported_languages: string[];
}

export interface CustomLanguagePrediction {
  language: "hindi" | "kumaoni";
  confidence: number;
  probabilities: Record<string, number>;
}

export interface CustomTranscriptionResult {
  text: string;
  detected_language: CustomDetectedLanguage;
  language_confidence?: number | null;
  probabilities?: Record<string, number> | null;
  model: string;
}

/**
 * Returns the configured custom ML server base URL (without trailing slash),
 * or empty string when not configured.
 */
export function getCustomAsrBaseUrl(): string {
  const raw =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_CUSTOM_ASR_URL) || "";
  return String(raw).trim().replace(/\/+$/, "");
}

/**
 * True when VITE_CUSTOM_ASR_URL is configured.
 */
export function isCustomAsrConfigured(): boolean {
  return Boolean(getCustomAsrBaseUrl());
}

/**
 * Check if the local/remote Hindi + Kumaoni ML server is online and ready.
 */
export async function checkCustomAsrHealth(
  timeoutMs = 2500,
): Promise<CustomAsrHealth | null> {
  const baseUrl = getCustomAsrBaseUrl();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/health`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as CustomAsrHealth;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Predict whether an audio clip is Hindi or Kumaoni using the CNN classifier.
 * Returns null if the server is unconfigured or unavailable.
 */
export async function predictHindiOrKumaoni(
  audioBlob: Blob,
  fileName = "recording.webm",
  timeoutMs = 15000,
): Promise<CustomLanguagePrediction | null> {
  const baseUrl = getCustomAsrBaseUrl();
  if (!baseUrl) return null;

  const formData = new FormData();
  formData.append("file", audioBlob, fileName);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/predict-language`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as CustomLanguagePrediction;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Transcribe Hindi or Kumaoni speech using the fine-tuned Whisper-LoRA server.
 * Returns null if the server is unconfigured or unavailable so callers fall back cleanly.
 */
export async function transcribeWithCustomModel(
  audioBlob: Blob,
  fileName = "recording.webm",
  timeoutMs = 30000,
): Promise<CustomTranscriptionResult | null> {
  const baseUrl = getCustomAsrBaseUrl();
  if (!baseUrl) return null;

  const formData = new FormData();
  formData.append("file", audioBlob, fileName);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/transcribe`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as CustomTranscriptionResult;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
