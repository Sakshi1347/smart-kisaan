import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  checkCustomAsrHealth,
  getCustomAsrBaseUrl,
  isCustomAsrConfigured,
  predictHindiOrKumaoni,
  transcribeWithCustomModel,
} from "@/lib/customSpeechModel";

describe("customSpeechModel (opt-in Hindi + Kumaoni ML client)", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("stays disabled by default when VITE_CUSTOM_ASR_URL is unset", async () => {
    vi.stubEnv("VITE_CUSTOM_ASR_URL", "");
    expect(getCustomAsrBaseUrl()).toBe("");
    expect(isCustomAsrConfigured()).toBe(false);
    expect(await checkCustomAsrHealth()).toBeNull();
    expect(await predictHindiOrKumaoni(new Blob(["abc"]))).toBeNull();
    expect(await transcribeWithCustomModel(new Blob(["abc"]))).toBeNull();
  });

  it("strips trailing slashes and parses health response", async () => {
    vi.stubEnv("VITE_CUSTOM_ASR_URL", "http://localhost:8000///");
    expect(getCustomAsrBaseUrl()).toBe("http://localhost:8000");
    expect(isCustomAsrConfigured()).toBe(true);

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: "ok",
        device: "cpu",
        classifier_loaded: true,
        whisper_lora_loaded: true,
        base_model: "openai/whisper-small",
        supported_languages: ["hindi", "kumaoni"],
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const health = await checkCustomAsrHealth();
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/health",
      expect.objectContaining({ method: "GET" }),
    );
    expect(health?.supported_languages).toEqual(["hindi", "kumaoni"]);
  });

  it("sends audio blob to /transcribe and falls back cleanly on error", async () => {
    vi.stubEnv("VITE_CUSTOM_ASR_URL", "http://localhost:8000");
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          text: "मेरा नाम रमेश है",
          detected_language: "hindi",
          language_confidence: 0.94,
          model: "openai/whisper-small+lora-hindi-kumaoni",
        }),
      })
      .mockRejectedValueOnce(new Error("server offline"));
    vi.stubGlobal("fetch", mockFetch);

    const result = await transcribeWithCustomModel(new Blob(["wav-bytes"]));
    expect(result?.text).toBe("मेरा नाम रमेश है");
    expect(result?.detected_language).toBe("hindi");

    const fallback = await transcribeWithCustomModel(new Blob(["wav-bytes"]));
    expect(fallback).toBeNull();
  });
});
