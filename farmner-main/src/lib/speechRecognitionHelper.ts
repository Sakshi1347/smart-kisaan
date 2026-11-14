/**
 * Smart Kisaan — Simple, Resilient Web Speech Recognition & Conversational Voice Q&A
 *
 * Provides bilingual (Hindi & English) conversational voice interaction:
 * 1. Website asks the question clearly aloud (via speakSmartKisaanAudio).
 * 2. Waits for audio output to finish cleanly so speaker echo never blocks the mic.
 * 3. Starts browser SpeechRecognition with zero infinite error loops and clear diagnostics.
 * 4. Smart helpers normalize spoken numbers (mobile/account) and match spoken choice cards.
 */

import { speakSmartKisaanAudio, stopAllAudio } from "./speechSynthesisHelper";

export interface SpeechSessionOptions {
  language: "en" | "hi";
  continuous?: boolean;
  interimResults?: boolean;
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onResult: (finalText: string) => void;
  onError?: (friendlyMessage: string, errorCode: string) => void;
  onEnd?: () => void;
  onVolumeChange?: (volumePercent: number) => void;
}

export interface SpeechSession {
  stop: () => void;
  abort: () => void;
}

export type VoiceConversationPhase = "idle" | "asking" | "listening" | "error";

export interface AskAndListenOptions {
  questionHi: string;
  questionEn: string;
  language: "hi" | "en";
  onPhaseChange?: (phase: VoiceConversationPhase) => void;
  onInterim?: (text: string) => void;
  onResult: (finalText: string) => void;
  onError?: (friendlyMessage: string, errorCode: string) => void;
  onVolumeChange?: (volumePercent: number) => void;
}

export interface BrowserEnvironmentInfo {
  browserName: "brave" | "edge" | "chrome" | "firefox" | "safari" | "other";
  isSpeechApiAvailable: boolean;
}

/**
 * Detects browser environment for honest, actionable voice diagnostics.
 */
export function detectBrowserEnvironment(): BrowserEnvironmentInfo {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { browserName: "other", isSpeechApiAvailable: false };
  }

  const ua = navigator.userAgent || "";
  const isBrave = Boolean((navigator as any).brave);
  let browserName: BrowserEnvironmentInfo["browserName"] = "other";

  if (isBrave) {
    browserName = "brave";
  } else if (ua.includes("Edg/")) {
    browserName = "edge";
  } else if (ua.includes("Firefox/")) {
    browserName = "firefox";
  } else if (ua.includes("Chrome/") && !ua.includes("OPR/")) {
    browserName = "chrome";
  } else if (ua.includes("Safari/")) {
    browserName = "safari";
  }

  return {
    browserName,
    isSpeechApiAvailable: isSpeechRecognitionSupported(),
  };
}

/**
 * Checks if the Web Speech Recognition API is supported by the current browser.
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

/**
 * Gets the native SpeechRecognition constructor or null if unsupported.
 */
export function getSpeechRecognitionConstructor(): any | null {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
}

/**
 * Friendly, honest error messages in everyday Hindi & English explaining why voice didn't capture.
 */
export function getSpeechErrorMessage(errorCode: string, language: "en" | "hi"): string {
  const isHi = language === "hi";
  const { browserName } = detectBrowserEnvironment();

  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return isHi
        ? "माइक अनुमति बंद है। एड्रेस बार में 🔒 लॉक आइकन दबाकर माइक्रोफ़ोन को 'Allow' करें।"
        : "Microphone permission blocked. Click the 🔒 lock icon in the address bar and set Microphone to 'Allow'.";

    case "network": {
      if (browserName === "brave") {
        return isHi
          ? "Brave ब्राउज़र आवाज़-से-लिखने (Speech-to-Text) की सेवा को ब्लॉक करता है। कृपया Microsoft Edge या Google Chrome में खोलें, या नीचे के त्वरित विकल्प चुनें।"
          : "Brave blocks browser Speech-to-Text. Please open this page in Microsoft Edge or Google Chrome, or select quick options below.";
      }
      if (browserName === "edge") {
        return isHi
          ? "Microsoft Edge की स्पीच सेवा बंद है। Windows Settings → Privacy & security → Speech में 'Online speech recognition' चालू करें (या Google Chrome उपयोग करें), या नीचे विकल्प चुनें।"
          : "Edge speech service could not connect. Turn ON 'Online speech recognition' in Windows Settings → Privacy & security → Speech (or use Google Chrome), or tap options below.";
      }
      return isHi
        ? "ब्राउज़र की आवाज़-से-लिखने (Speech) सेवा नेटवर्क पर नहीं जुड़ पा रही है। कृपया Chrome/Edge की सेटिंग जांचें या नीचे 1-क्लिक विकल्प चुनें।"
        : "Browser speech-to-text service could not connect (network error). Please check Chrome/Edge settings or tap quick options below.";
    }

    case "no-speech":
      return isHi
        ? "कोई आवाज़ सुनाई नहीं दी। कृपया माइक के पास साफ़ बोलें (या नीचे विकल्प चुनें)।"
        : "No speech heard. Please speak clearly closer to the microphone (or pick an option below).";

    case "audio-capture":
      return isHi
        ? "कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक कनेक्ट करें या नीचे से चुनें।"
        : "No microphone detected. Please connect a microphone or pick an option below.";

    case "language-not-supported":
      return isHi
        ? "आपके ब्राउज़र में हिन्दी स्पीच भाषा समर्थित नहीं है। कृपया Google Chrome उपयोग करें या English में बोलें।"
        : "Selected speech language is not supported by this browser. Please try Google Chrome or switch language.";

    case "not-supported":
      return isHi
        ? "बोलकर लिखने के लिए कृपया Google Chrome या Microsoft Edge ब्राउज़र खोलें।"
        : "For voice input, please use Google Chrome or Microsoft Edge browser.";

    default:
      return isHi
        ? "आवाज़ लिखने में समस्या आई। कृपया फिर से बोलें या नीचे विकल्प चुनें।"
        : "Could not capture speech. Please try speaking again or select an option below.";
  }
}

const DIGIT_WORDS: Record<string, string> = {
  zero: "0", oh: "0", शून्य: "0", जीरो: "0",
  one: "1", एक: "1",
  two: "2", दो: "2",
  three: "3", तीन: "3",
  four: "4", चार: "4",
  five: "5", पांच: "5", पाँच: "5",
  six: "6", छह: "6", छः: "6",
  seven: "7", सात: "7",
  eight: "8", आठ: "8",
  nine: "9", नौ: "9",
};

/**
 * Normalizes spoken numeric input (e.g., "987 654 3210" or "नौ आठ सात..." -> "9876543210").
 */
export function normalizeSpokenDigits(spokenText: string): string {
  const tokens = spokenText.trim().split(/\s+/);
  const converted = tokens
    .map((tok) => {
      const lower = tok.toLowerCase().replace(/[,.-]/g, "");
      if (DIGIT_WORDS[lower] !== undefined) return DIGIT_WORDS[lower];
      return tok;
    })
    .join("");

  const digitsOnly = converted.replace(/[^\d]/g, "");
  return digitsOnly || spokenText.trim();
}

/**
 * Matches spoken Hindi/English words to selectable choice card options.
 */
export function matchSpokenChoiceOption(
  spokenText: string,
  options: Array<{ value: string; labelEn: string; labelHi: string }>
): string | null {
  const text = spokenText.trim().toLowerCase();
  if (!text || !options.length) return null;

  const synonymMap: Record<string, string[]> = {
    GENERAL: ["general", "gen", "सामान्य", "जनरल"],
    OBC: ["obc", "other backward", "ओबीसी", "ओ बी सी", "पिछड़ा"],
    SC: ["sc", "scheduled caste", "एस सी", "एससी", "अनुसूचित जाति"],
    ST: ["st", "scheduled tribe", "एस टी", "एसटी", "अनुसूचित जनजाति", "जनजाति"],
    SMALL_MARGINAL: ["small", "marginal", "लघु", "सीमांत", "छोटा", "दो हेक्टेयर", "5 एकड़"],
    OTHER: ["other", "large", "अन्य", "बड़ा", "ज्यादा"],
    KHARIF: ["kharif", "खरीफ", "धान", "मक्का", "कपास"],
    RABI: ["rabi", "रबी", "गेहूं", "गेहूँ", "सरसों"],
    NEW_LOAN: ["new", "fresh", "नया", "नई"],
    RENEWAL: ["renew", "renewal", "limit", "नवीनीकरण", "बढ़ाना"],
  };

  for (const opt of options) {
    const valLower = opt.value.toLowerCase();
    const labelEnLower = opt.labelEn.toLowerCase();
    const labelHiLower = opt.labelHi.toLowerCase();

    if (
      text.includes(valLower) ||
      labelEnLower.includes(text) ||
      labelHiLower.includes(text)
    ) {
      return opt.value;
    }

    const keywords = synonymMap[opt.value];
    if (keywords && keywords.some((kw) => text.includes(kw))) {
      return opt.value;
    }
  }

  return null;
}

/**
 * Starts a reliable Speech Recognition session.
 * Never loops silently on fatal errors (such as 'network' or 'not-allowed').
 */
export function startSpeechSession(options: SpeechSessionOptions): SpeechSession | null {
  const SpeechRecognitionClass = getSpeechRecognitionConstructor();

  if (!SpeechRecognitionClass) {
    options.onError?.(getSpeechErrorMessage("not-supported", options.language), "not-supported");
    return null;
  }

  // Ensure any TTS speaker playback stops before opening mic
  stopAllAudio();

  let recognition: any = null;
  let isExplicitlyStopped = false;
  let hasFatalError = false;
  let resultDelivered = false;
  let noSpeechRetries = 0;
  let accumulatedText = "";
  let safetyTimer: any = null;

  const cleanup = () => {
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    options.onVolumeChange?.(0);
  };

  const deliverFinalResult = () => {
    const trimmed = accumulatedText.trim();
    if (!resultDelivered && trimmed) {
      resultDelivered = true;
      options.onResult(trimmed);
    }
  };

  const createAndStart = () => {
    if (isExplicitlyStopped || hasFatalError) return;

    try {
      recognition = new SpeechRecognitionClass();
      recognition.lang = options.language === "hi" ? "hi-IN" : "en-IN";
      // Single utterance (continuous: false) is vastly more reliable across Edge & Chrome
      recognition.continuous = options.continuous === true;
      recognition.interimResults = options.interimResults !== false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (isExplicitlyStopped) return;
        options.onStart?.();
        options.onVolumeChange?.(15);
      };

      recognition.onaudiostart = () => {
        if (!isExplicitlyStopped && !hasFatalError) options.onVolumeChange?.(25);
      };

      recognition.onsoundstart = () => {
        if (!isExplicitlyStopped && !hasFatalError) options.onVolumeChange?.(55);
      };

      recognition.onspeechstart = () => {
        if (!isExplicitlyStopped && !hasFatalError) options.onVolumeChange?.(85);
      };

      recognition.onspeechend = () => {
        if (!isExplicitlyStopped && !hasFatalError) options.onVolumeChange?.(20);
      };

      recognition.onresult = (event: any) => {
        if (isExplicitlyStopped) return;
        let fullTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript?.trim();
          if (piece) {
            fullTranscript = fullTranscript ? `${fullTranscript} ${piece}` : piece;
          }
        }

        if (fullTranscript) {
          accumulatedText = fullTranscript;
          options.onVolumeChange?.(95);
          options.onInterim?.(accumulatedText);
        }
      };

      recognition.onerror = (event: any) => {
        const err = event?.error || "unknown";
        if (err === "aborted" || isExplicitlyStopped) return;

        // Allow at most 1 quiet retry on 'no-speech' if nothing was captured yet
        if (err === "no-speech" && noSpeechRetries < 1 && !accumulatedText) {
          noSpeechRetries += 1;
          return;
        }

        // Fatal error ('network', 'not-allowed', 'audio-capture', repeated 'no-speech', etc.)
        // Stop immediately so the UI NEVER gets stuck showing "Listening..."
        hasFatalError = true;
        cleanup();
        options.onError?.(getSpeechErrorMessage(err, options.language), err);
      };

      recognition.onend = () => {
        // Only perform the 1-time quiet restart if it ended solely from initial 'no-speech'
        if (
          !isExplicitlyStopped &&
          !hasFatalError &&
          !accumulatedText &&
          noSpeechRetries === 1
        ) {
          noSpeechRetries = 2; // prevent any further retries
          try {
            createAndStart();
            return;
          } catch {
            // Fall through to clean end
          }
        }

        cleanup();
        deliverFinalResult();
        if (!hasFatalError) {
          options.onEnd?.();
        }
      };

      recognition.start();
    } catch {
      hasFatalError = true;
      cleanup();
      options.onError?.(getSpeechErrorMessage("unknown", options.language), "start-failed");
    }
  };

  createAndStart();

  // Safety stop after 15 seconds max
  safetyTimer = setTimeout(() => {
    if (!isExplicitlyStopped && !hasFatalError) {
      isExplicitlyStopped = true;
      try {
        recognition?.stop();
      } catch {}
      cleanup();
      deliverFinalResult();
      options.onEnd?.();
    }
  }, 15000);

  return {
    stop: () => {
      isExplicitlyStopped = true;
      cleanup();
      try {
        recognition?.stop();
      } catch {}
      deliverFinalResult();
      options.onEnd?.();
    },
    abort: () => {
      isExplicitlyStopped = true;
      cleanup();
      try {
        recognition?.abort();
      } catch {}
    },
  };
}

/**
 * Conversational Voice Assistant:
 * 1. Speaks the question clearly aloud in Hindi or English.
 * 2. Waits for the question speech to end (+250ms echo guard).
 * 3. Automatically starts listening for the farmer's spoken reply and writes it.
 */
export function startAskAndListenSession(options: AskAndListenOptions): SpeechSession {
  let cancelled = false;
  let activeSpeechSession: SpeechSession | null = null;
  let cancelTts: (() => void) | null = null;
  let delayTimer: any = null;
  let ttsFailsafeTimer: any = null;
  let hasMovedToListening = false;

  const clearTimers = () => {
    if (delayTimer) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
    if (ttsFailsafeTimer) {
      clearTimeout(ttsFailsafeTimer);
      ttsFailsafeTimer = null;
    }
  };

  const beginListeningPhase = () => {
    if (cancelled || hasMovedToListening) return;
    hasMovedToListening = true;
    clearTimers();
    stopAllAudio();

    delayTimer = setTimeout(() => {
      if (cancelled) return;
      options.onPhaseChange?.("listening");

      activeSpeechSession = startSpeechSession({
        language: options.language,
        continuous: false,
        interimResults: true,
        onStart: () => {
          if (!cancelled) options.onPhaseChange?.("listening");
        },
        onVolumeChange: options.onVolumeChange,
        onInterim: options.onInterim,
        onResult: (finalText) => {
          if (!cancelled) options.onResult(finalText);
        },
        onError: (msg, code) => {
          if (!cancelled) {
            options.onPhaseChange?.("error");
            options.onError?.(msg, code);
          }
        },
        onEnd: () => {
          if (!cancelled) {
            options.onPhaseChange?.("idle");
          }
        },
      });

      if (!activeSpeechSession && !cancelled) {
        options.onPhaseChange?.("error");
      }
    }, 220);
  };

  options.onPhaseChange?.("asking");

  const activeText = options.language === "hi" ? options.questionHi : options.questionEn;
  const isJsdom =
    typeof navigator !== "undefined" &&
    navigator.userAgent &&
    navigator.userAgent.includes("jsdom");

  // Failsafe so if browser TTS stalls or is muted, mic still opens promptly
  const estimatedMs = isJsdom ? 80 : Math.min(8000, Math.max(2200, activeText.length * 75));
  ttsFailsafeTimer = setTimeout(() => {
    beginListeningPhase();
  }, estimatedMs);

  cancelTts = speakSmartKisaanAudio({
    textHi: options.questionHi,
    textHiPhonetic: options.questionHi,
    textEn: options.questionEn,
    language: options.language,
    rate: 0.92,
    onEnd: () => {
      beginListeningPhase();
    },
    onError: () => {
      beginListeningPhase();
    },
  });

  return {
    stop: () => {
      cancelled = true;
      clearTimers();
      try {
        cancelTts?.();
      } catch {}
      stopAllAudio();
      activeSpeechSession?.stop();
      options.onPhaseChange?.("idle");
    },
    abort: () => {
      cancelled = true;
      clearTimers();
      try {
        cancelTts?.();
      } catch {}
      stopAllAudio();
      activeSpeechSession?.abort();
      options.onPhaseChange?.("idle");
    },
  };
}
