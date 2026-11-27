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
  language: "en" | "hi" | "pa" | "mr";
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
  questionHiPhonetic?: string;
  questionEn: string;
  questionPa?: string;
  questionMr?: string;
  language: "en" | "hi" | "pa" | "mr";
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
export function getSpeechErrorMessage(errorCode: string, language: "en" | "hi" | "pa" | "mr"): string {
  const isHi = language === "hi";
  const isPa = language === "pa";
  const isMr = language === "mr";
  const { browserName } = detectBrowserEnvironment();

  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      if (isPa) return "ਮਾਈਕ ਦੀ ਇਜਾਜ਼ਤ ਬੰਦ ਹੈ। ਐਡਰੈੱਸ ਬਾਰ ਵਿੱਚ 🔒 ਆਈਕਨ ਦਬਾ ਕੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੂੰ 'Allow' ਕਰੋ।";
      if (isMr) return "माईक परवानगी बंद आहे. ॲड्रेस बारमधील 🔒 लॉक आयकॉन दाबून मायक्रोफोन 'Allow' करा.";
      return isHi
        ? "माइक अनुमति बंद है। एड्रेस बार में 🔒 लॉक आइकन दबाकर माइक्रोफ़ोन को 'Allow' करें।"
        : "Microphone permission blocked. Click the 🔒 lock icon in the address bar and set Microphone to 'Allow'.";

    case "network": {
      if (browserName === "brave") {
        if (isPa) return "Brave ਬ੍ਰਾਊਜ਼ਰ ਆਵਾਜ਼-ਤੋਂ-ਲਿਖਣ ਸੇਵਾ ਨੂੰ ਰੋਕਦਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ Google Chrome ਜਾਂ Edge ਵਰਤੋ।";
        if (isMr) return "Brave ब्राउझर व्हॉइस टायपिंग सेवेला ब्लॉक करतो. कृपया Google Chrome किंवा Edge वापरा.";
        return isHi
          ? "Brave ब्राउज़र आवाज़-से-लिखने (Speech-to-Text) की सेवा को ब्लॉक करता है। कृपया Microsoft Edge या Google Chrome में खोलें, या नीचे के त्वरित विकल्प चुनें।"
          : "Brave blocks browser Speech-to-Text. Please open this page in Microsoft Edge or Google Chrome, or select quick options below.";
      }
      if (browserName === "edge") {
        if (isPa) return "Microsoft Edge ਸਪੀਚ ਸੇਵਾ ਕਨੈਕਟ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ Chrome ਵਰਤੋ ਜਾਂ ਹੇਠਾਂ ਵਿਕਲਪ ਚੁਣੋ।";
        if (isMr) return "Microsoft Edge स्पीच सेवा कनेक्ट होऊ शकली नाही. कृपया Chrome वापरा किंवा खालील पर्याय निवडा.";
        return isHi
          ? "Microsoft Edge की स्पीच सेवा बंद है। Windows Settings → Privacy & security → Speech में 'Online speech recognition' चालू करें (या Google Chrome उपयोग करें), या नीचे विकल्प चुनें।"
          : "Edge speech service could not connect. Turn ON 'Online speech recognition' in Windows Settings → Privacy & security → Speech (or use Google Chrome), or tap options below.";
      }
      if (isPa) return "ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਸਪੀਚ ਸੇਵਾ ਨੈੱਟਵਰਕ ਨਾਲ ਨਹੀਂ ਜੁੜ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਵਿਕਲਪ ਚੁਣੋ।";
      if (isMr) return "ब्राउझरची स्पीच सेवा नेटवर्कशी कनेक्ट होऊ शकली नाही. कृपया खालील पर्याय निवडा.";
      return isHi
        ? "ब्राउज़र की आवाज़-से-लिखने (Speech) सेवा नेटवर्क पर नहीं जुड़ पा रही है। कृपया Chrome/Edge की सेटिंग जांचें या नीचे 1-क्लिक विकल्प चुनें।"
        : "Browser speech-to-text service could not connect (network error). Please check Chrome/Edge settings or tap quick options below.";
    }

    case "no-speech":
      if (isPa) return "ਕੋਈ ਆਵਾਜ਼ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਮਾਈਕ ਦੇ ਨੇੜੇ ਸਾਫ਼ ਬੋਲੋ।";
      if (isMr) return "कोणताही आवाज ऐकू आला नाही. कृपया माईकजवळ स्पष्ट बोला.";
      return isHi
        ? "कोई आवाज़ सुनाई नहीं दी। कृपया माइक के पास साफ़ बोलें (या नीचे विकल्प चुनें)।"
        : "No speech heard. Please speak clearly closer to the microphone (or pick an option below).";

    case "audio-capture":
      if (isPa) return "ਕੋਈ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਮਿਲਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਮਾਈਕ ਕਨੈਕਟ ਕਰੋ।";
      if (isMr) return "मायक्रोफोन आढळला नाही. कृपया माईक कनेक्ट करा.";
      return isHi
        ? "कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक कनेक्ट करें या नीचे से चुनें।"
        : "No microphone detected. Please connect a microphone or pick an option below.";

    case "language-not-supported":
      return "Selected speech language is not supported by this browser. Please try Google Chrome or switch language.";

    case "not-supported":
      if (isPa) return "ਬੋਲ ਕੇ ਲਿਖਣ ਲਈ ਕਿਰਪਾ ਕਰਕੇ Google Chrome ਜਾਂ Edge ਬ੍ਰਾਊਜ਼ਰ ਖੋਲ੍ਹੋ।";
      if (isMr) return "बोलून लिहिण्यासाठी कृपया Google Chrome किंवा Edge ब्राउझर वापरा.";
      return isHi
        ? "बोलकर लिखने के लिए कृपया Google Chrome या Microsoft Edge ब्राउज़र खोलें।"
        : "For voice input, please use Google Chrome or Microsoft Edge browser.";

    default:
      if (isPa) return "ਆਵਾਜ਼ ਦਰਜ ਕਰਨ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।";
      if (isMr) return "आवाज नोंदवण्यात अडचण आली. कृपया पुन्हा बोला.";
      return isHi
        ? "आवाज़ लिखने में समस्या आई। कृपया फिर से बोलें या नीचे विकल्प चुनें।"
        : "Could not capture speech. Please try speaking again or select an option below.";
  }
}

const DIGIT_WORDS: Record<string, string> = {
  // English
  zero: "0", oh: "0", nil: "0",
  one: "1", won: "1",
  two: "2", to: "2", too: "2",
  three: "3",
  four: "4", for: "4", fore: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8", ate: "8",
  nine: "9",
  // Hindi
  शून्य: "0", जीरो: "0", सिफर: "0",
  एक: "1",
  दो: "2",
  तीन: "3",
  चार: "4",
  पांच: "5", पाँच: "5",
  छह: "6", छः: "6", छे: "6",
  सात: "7",
  आठ: "8",
  नौ: "9", नो: "9",
  // Punjabi
  ਸਿਫ਼ਰ: "0", ਜ਼ੀਰੋ: "0",
  ਇੱਕ: "1", ਇਕ: "1",
  ਦੋ: "2",
  ਤਿੰਨ: "3",
  ਚਾਰ: "4",
  ਪੰਜ: "5",
  ਛੇ: "6",
  ਸੱਤ: "7",
  ਅੱਠ: "8",
  ਨੌਂ: "9", ਨੌ: "9",
  // Marathi
  झिरो: "0",
  दोन: "2",
  पाच: "5",
  सहा: "6",
  नऊ: "9",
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
 * Matches spoken Hindi/English/Punjabi/Marathi words to selectable choice card options.
 */
export function matchSpokenChoiceOption(
  spokenText: string,
  options: Array<{ value: string; labelEn: string; labelHi: string }>
): string | null {
  const text = spokenText.trim().toLowerCase();
  if (!text || !options.length) return null;

  const synonymMap: Record<string, string[]> = {
    GENERAL: ["general", "gen", "सामान्य", "जनरल", "खुला", "सर्वसाधारण", "ਜਨਰਲ", "ਆਮ"],
    OBC: ["obc", "other backward", "ओबीसी", "ओ बी सी", "पिछड़ा", "इतर मागासवर्गीय", "ਪੱਛੜੀਆਂ"],
    SC: ["sc", "scheduled caste", "एस सी", "एससी", "अनुसूचित जाति", "अनुसूचित जाती", "ਐਸਸੀ"],
    ST: ["st", "scheduled tribe", "एस टी", "एसटी", "अनुसूचित जनजाति", "अनुसूचित जमाती", "ਐਸਟੀ"],
    SMALL_MARGINAL: [
      "small", "marginal", "लघु", "सीमांत", "छोटा", "दो हेक्टेयर", "5 एकड़",
      "लहान", "अल्प", "अत्यल्प", "दोन हेक्टर", "पाच एकर",
      "ਛੋਟਾ", "ਸੀਮਾਂਤ", "ਦੋ ਹੈਕਟੇਅਰ", "ਪੰਜ ਏਕੜ",
    ],
    OTHER: ["other", "large", "अन्य", "बड़ा", "ज्यादा", "मोठे", "इतर", "ਵੱਡਾ", "ਹੋਰ"],
    KHARIF: ["kharif", "खरीफ", "धान", "मक्का", "कपास", "खरीप", "भात", "सोयाबीन", "ਖਰੀਫ਼", "ਝੋਨਾ"],
    RABI: ["rabi", "रबी", "गेहूं", "गेहूँ", "सरसों", "रब्बी", "गहू", "हरभरा", "ਜਵਾਰ", "ਹਾੜ੍ਹੀ", "ਕਣਕ"],
    NEW_LOAN: ["new", "fresh", "नया", "नई", "नवीन", "ਨਵਾਂ"],
    RENEWAL: ["renew", "renewal", "limit", "नवीनीकरण", "बढ़ाना", "नूतनीकरण", "ਨਵੀਨੀਕਰਨ"],
    SINGLE: ["single", "एकल", "खुद", "एकटा", "ਸਿੰਗਲ"],
    JOINT: ["joint", "संयुक्त", "सांझा", "एकत्रित", "ਸਾਂਝਾ"],
    YES: ["yes", "हाँ", "होय", "ਹਾਂ", "उपलब्ध", "सहमति", "सत्यापित", "हो"],
    NO: ["no", "नहीं", "नाही", "ਨਹੀਂ", "अनुपलब्ध"],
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
  let debounceFinalizeTimer: any = null;
  let audioStream: MediaStream | null = null;

  // Activate hardware noise-suppression and echo cancellation on the audio input
  if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
    try {
      navigator.mediaDevices
        .getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        })
        .then((stream) => {
          if (isExplicitlyStopped || hasFatalError) {
            stream.getTracks().forEach((track) => track.stop());
          } else {
            audioStream = stream;
          }
        })
        .catch(() => {
          // Gracefully continue with standard recognition
        });
    } catch {
      // ignore
    }
  }

  const cleanup = () => {
    if (debounceFinalizeTimer) {
      clearTimeout(debounceFinalizeTimer);
      debounceFinalizeTimer = null;
    }
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (audioStream) {
      try {
        audioStream.getTracks().forEach((track) => track.stop());
      } catch {}
      audioStream = null;
    }
    options.onVolumeChange?.(0);
  };

  const deliverFinalResult = () => {
    if (debounceFinalizeTimer) {
      clearTimeout(debounceFinalizeTimer);
      debounceFinalizeTimer = null;
    }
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
      recognition.lang =
        options.language === "hi"
          ? "hi-IN"
          : options.language === "pa"
          ? "pa-IN"
          : options.language === "mr"
          ? "mr-IN"
          : "en-IN";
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

          // Fast noise-resilient debounce:
          // In exam/presentation rooms, ambient sounds (fans, AC, room echo, murmurs)
          // prevent the browser VAD from detecting natural silence, which causes a 4-8 second lag.
          // Once the user has spoken, finalize automatically after 850ms of quiet.
          if (debounceFinalizeTimer) {
            clearTimeout(debounceFinalizeTimer);
          }
          debounceFinalizeTimer = setTimeout(() => {
            if (!isExplicitlyStopped && !hasFatalError && accumulatedText.trim()) {
              isExplicitlyStopped = true;
              cleanup();
              try {
                recognition?.stop();
              } catch {}
              deliverFinalResult();
              options.onEnd?.();
            }
          }, 850);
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

  const activeText =
    options.language === "hi"
      ? options.questionHi
      : options.language === "pa"
      ? options.questionPa || options.questionHi || options.questionEn
      : options.language === "mr"
      ? options.questionMr || options.questionHi || options.questionEn
      : options.questionEn;
  const isJsdom =
    typeof navigator !== "undefined" &&
    navigator.userAgent &&
    navigator.userAgent.includes("jsdom");

  // Failsafe timer: in case browser speech never starts (e.g., audio hardware muted or unsupported)
  const initialTimeoutMs = isJsdom ? 80 : 7000;
  ttsFailsafeTimer = setTimeout(() => {
    beginListeningPhase();
  }, initialTimeoutMs);

  cancelTts = speakSmartKisaanAudio({
    textHi: options.questionHi,
    textHiPhonetic: options.questionHiPhonetic || options.questionHi,
    textEn: options.questionEn,
    language: options.language === "en" ? "en" : "hi",
    rate: 0.92,
    onStart: () => {
      // Speech has actively started! Clear the initial timeout and allow up to 20s for natural sentence completion
      if (ttsFailsafeTimer) {
        clearTimeout(ttsFailsafeTimer);
        ttsFailsafeTimer = setTimeout(() => {
          beginListeningPhase();
        }, 20000);
      }
    },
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
