import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Search, X, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  startSpeechSession,
  SpeechSession,
  isSpeechRecognitionSupported,
} from "@/lib/speechRecognitionHelper";

export interface VoiceSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
  placeholder?: string;
  id?: string;
  label?: string;
  className?: string;
}

export type VoiceState = "idle" | "listening" | "processing" | "error";

export const VoiceSearchInput: React.FC<VoiceSearchInputProps> = ({
  value,
  onChange,
  onSearch,
  placeholder,
  id = "voice-search-input",
  label,
  className = "",
}) => {
  const { t, language } = useLanguage();
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [micVolume, setMicVolume] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const speechSessionRef = useRef<SpeechSession | null>(null);
  const recognitionRef = useRef<any>(null);

  // Check speech recognition support
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsSupported(isSpeechRecognitionSupported());
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      speechSessionRef.current?.abort();
    };
  }, []);

  const handleStartListening = () => {
    setStatusMessage(null);

    const session = startSpeechSession({
      language,
      continuous: false,
      interimResults: true,
      onStart: () => {
        setVoiceState("listening");
        setStatusMessage(t("voiceInput.listening"));
      },
      onVolumeChange: (vol) => {
        setMicVolume(vol);
      },
      onInterim: (transcript) => {
        if (transcript.trim()) {
          onChange(transcript.trim());
        }
      },
      onResult: (finalText) => {
        if (finalText.trim()) {
          onChange(finalText.trim());
          onSearch?.(finalText.trim());
        }
      },
      onError: (message, rawCode) => {
        setVoiceState("error");
        setMicVolume(0);
        setStatusMessage(message);
      },
      onEnd: () => {
        setVoiceState("idle");
        setMicVolume(0);
      },
    });

    if (session) {
      speechSessionRef.current = session;
      recognitionRef.current = session;
    } else {
      setVoiceState("error");
      setMicVolume(0);
    }
  };

  const handleStopListening = () => {
    speechSessionRef.current?.stop();
    setVoiceState("idle");
    setMicVolume(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSearch?.(value);
    }
  };

  const displayLabel = label || t("schemes.searchLabel");
  const displayPlaceholder = placeholder || t("schemes.searchPlaceholder");

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="relative flex items-center">
        <label htmlFor={id} className="sr-only">
          {displayLabel}
        </label>

        {/* Search Icon */}
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant pointer-events-none"
          aria-hidden="true"
        />

        {/* Text Input Field */}
        <input
          id={id}
          type="search"
          placeholder={displayPlaceholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-surface-highest pl-10 pr-24 py-3 rounded-2xl text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/40 border border-outline-variant/15 min-h-[48px] shadow-sm"
        />

        {/* Action Buttons inside Input Bar: Clear & Microphone */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label={t("schemes.clearSearch")}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 text-on-surface-variant hover:text-foreground rounded-xl hover:bg-surface-high transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Microphone Button (Speech-to-Text) */}
          <button
            type="button"
            onClick={voiceState === "listening" ? handleStopListening : handleStartListening}
            aria-label={voiceState === "listening" ? t("voiceInput.stop") : t("voiceInput.start")}
            aria-pressed={voiceState === "listening"}
            className={`min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
              voiceState === "listening"
                ? "bg-rose-500 text-white animate-pulse shadow-md"
                : "bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25"
            }`}
          >
            {voiceState === "listening" ? (
              <>
                <MicOff className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only text-[11px] font-extrabold uppercase">
                  {language === "hi" ? "सुन रहे हैं" : "Listening"}
                </span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only text-[11px] font-bold">
                  {language === "hi" ? "बोलें" : "Voice"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Voice Status or Error Announcement Banner */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`space-y-2 p-3 rounded-xl text-xs ${
            voiceState === "listening"
              ? "bg-primary/15 border border-primary/30 text-foreground"
              : voiceState === "error"
              ? statusMessage.includes("💡")
                ? "bg-primary/15 border border-primary/30 text-foreground"
                : "bg-rose-950/30 border border-rose-500/30 text-rose-300"
              : "bg-surface-container border border-outline-variant/20 text-on-surface-variant"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {voiceState === "listening" ? (
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMessage}</span>
            </div>

            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-on-surface-variant hover:text-foreground p-1 text-xs font-semibold"
            >
              ✕
            </button>
          </div>

          {/* Dynamic Audio Level Meter when Listening */}
          {voiceState === "listening" && (
            <div className="w-full bg-primary/20 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-75 rounded-full"
                style={{ width: `${Math.max(10, Math.min(100, micVolume * 1.6))}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Quick Spoken Search Suggestions */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[11px] text-on-surface-variant font-medium">
          {language === "hi" ? "त्वरित खोज:" : "Quick voice:"}
        </span>
        {[
          { labelHi: "पीएम किसान", labelEn: "PM Kisan", query: "PM Kisan" },
          { labelHi: "फसल बीमा", labelEn: "Crop Insurance", query: "Fasal Bima" },
          { labelHi: "केसीसी ऋण", labelEn: "KCC Loan", query: "KCC" },
          { labelHi: "कृषि सिंचाई", labelEn: "Irrigation", query: "Sinchayee" },
        ].map((item) => {
          const text = language === "hi" ? item.labelHi : item.labelEn;
          return (
            <button
              key={item.query}
              type="button"
              onClick={() => {
                onChange(item.query);
                onSearch?.(item.query);
                setStatusMessage(null);
              }}
              className="px-2 py-0.5 rounded-lg bg-surface-highest hover:bg-primary/20 text-on-surface-variant hover:text-foreground text-[11px] border border-border/30 transition-colors"
            >
              🗣️ {text}
            </button>
          );
        })}
      </div>

      {/* Manual Typing Guidance for Speech Disabilities / Fallback */}
      {voiceState === "error" && (
        <p className="text-[11px] text-on-surface-variant">
          💡 {t("voiceInput.manualAlternative")}
        </p>
      )}
    </div>
  );
};

export default VoiceSearchInput;
