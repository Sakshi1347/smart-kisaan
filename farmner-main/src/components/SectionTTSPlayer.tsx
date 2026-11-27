import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, Volume2, MessageSquareText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  findHindiVoice,
  findIndianVoice,
  findEnglishVoice,
  findPunjabiVoice,
  findMarathiVoice,
  isSpeechSynthesisSupported,
} from "@/lib/speechSynthesisHelper";
import AudioCaptionsViewer from "./AudioCaptionsViewer";

export interface SectionTTSPlayerProps {
  /** The text content to read aloud */
  text?: string;
  textToSpeak?: string;
  /** Optional title for the section being read */
  title?: string;
  sectionTitle?: string;
  /** Optional broken-down sentences */
  sentences?: string[];
  /** Optional custom CSS classes */
  className?: string;
  /** Compact button mode */
  compact?: boolean;
}

export type TTSPlayState = "idle" | "playing" | "paused";

export const SectionTTSPlayer: React.FC<SectionTTSPlayerProps> = ({
  text,
  textToSpeak: propTextToSpeak,
  title,
  sectionTitle: propSectionTitle,
  sentences,
  className = "",
  compact = false,
}) => {
  const effectiveText = text || propTextToSpeak || "";
  const effectiveTitle = title || propSectionTitle || "";
  const { t, language } = useLanguage();
  const [playState, setPlayState] = useState<TTSPlayState>("idle");
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [showCaptions, setShowCaptions] = useState<boolean>(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Stop speech if component unmounts
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const cleanTextForSpeech = (raw: string) => {
    // Strip markdown or redundant special characters for cleaner speech
    return raw
      .replace(/[*_#`~[\]]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const handleStartPlay = () => {
    if (!isSpeechSynthesisSupported()) {
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const textToSpeak = cleanTextForSpeech(effectiveText);
      if (!textToSpeak) return;

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utteranceRef.current = utterance;

      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      if (language === "hi") {
        const hindiVoice = findHindiVoice() || findIndianVoice();
        if (hindiVoice) {
          utterance.voice = hindiVoice;
          utterance.lang = hindiVoice.lang || "hi-IN";
        } else {
          utterance.lang = "hi-IN";
        }
      } else if (language === "pa") {
        const paVoice = findPunjabiVoice() || findHindiVoice() || findIndianVoice();
        if (paVoice) {
          utterance.voice = paVoice;
          utterance.lang = paVoice.lang || "pa-IN";
        } else {
          utterance.lang = "pa-IN";
        }
      } else if (language === "mr") {
        const mrVoice = findMarathiVoice() || findHindiVoice() || findIndianVoice();
        if (mrVoice) {
          utterance.voice = mrVoice;
          utterance.lang = mrVoice.lang || "mr-IN";
        } else {
          utterance.lang = "mr-IN";
        }
      } else {
        const englishVoice = findIndianVoice() || findEnglishVoice();
        if (englishVoice) {
          utterance.voice = englishVoice;
          utterance.lang = englishVoice.lang || "en-IN";
        } else {
          utterance.lang = "en-IN";
        }
      }

      utterance.onstart = () => {
        setPlayState("playing");
      };

      utterance.onend = () => {
        setPlayState("idle");
        utteranceRef.current = null;
      };

      utterance.onerror = () => {
        setPlayState("idle");
        utteranceRef.current = null;
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setPlayState("idle");
    }
  };

  const handlePause = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.pause();
        setPlayState("paused");
      } catch {
        // ignore
      }
    }
  };

  const handleResume = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.resume();
        setPlayState("playing");
      } catch {
        // If resume fails, restart
        handleStartPlay();
      }
    }
  };

  const handleStop = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setPlayState("idle");
    utteranceRef.current = null;
  };

  if (!effectiveText) {
    return null;
  }

  const isSupported = isSpeechSynthesisSupported();

  if (!isSupported) {
    return null;
  }

  const label = effectiveTitle ? `${t("tts.listenSection")}: ${effectiveTitle}` : t("tts.listen");

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        {playState === "idle" && (
          <button
            type="button"
            onClick={handleStartPlay}
            aria-label={label}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{t("tts.listen")}</span>
          </button>
        )}

        {playState === "playing" && (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handlePause}
              aria-label={t("tts.pause")}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t("tts.pause")}</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              aria-label={t("tts.stop")}
              className="min-h-[44px] min-w-[44px] p-2 rounded-xl text-xs font-bold bg-surface-high hover:bg-surface-highest text-destructive border border-outline-variant/20 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </button>
          </div>
        )}

        {playState === "paused" && (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handleResume}
              aria-label={t("tts.resume")}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-primary text-primary-foreground shadow inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t("tts.resume")}</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              aria-label={t("tts.stop")}
              className="min-h-[44px] min-w-[44px] p-2 rounded-xl text-xs font-bold bg-surface-high hover:bg-surface-highest text-destructive border border-outline-variant/20 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={label}
      className={`rounded-2xl border border-primary/25 bg-surface-container/90 p-4 shadow-sm space-y-3 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              playState === "playing"
                ? "bg-primary text-primary-foreground animate-pulse"
                : "bg-primary/10 text-primary"
            }`}
            aria-hidden="true"
          >
            <Volume2 className="h-4 w-4" />
          </span>
          <div>
            <h4 className="font-headline text-xs sm:text-sm font-bold text-foreground">
              {effectiveTitle ? `${t("tts.listenSection")}: ${effectiveTitle}` : t("tts.listen")}
            </h4>
            <span
              role="status"
              aria-live="polite"
              className="text-[11px] text-on-surface-variant flex items-center gap-1.5"
            >
              {playState === "playing" && (
                <>
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping" aria-hidden="true" />
                  <span className="text-emerald-400 font-semibold">{t("tts.playing")}</span>
                </>
              )}
              {playState === "paused" && (
                <span className="text-amber-400 font-semibold">{t("tts.paused")}</span>
              )}
              {playState === "idle" && (
                <span>{language === "hi" ? "सुनने के लिए प्ले दबाएँ" : "Tap play to listen aloud"}</span>
              )}
            </span>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center gap-2">
          {playState === "idle" && (
            <button
              type="button"
              onClick={handleStartPlay}
              aria-label={label}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold gradient-primary text-primary-foreground shadow-sm inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary active:scale-95 transition-all"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t("tts.listen")}</span>
            </button>
          )}

          {playState === "playing" && (
            <button
              type="button"
              onClick={handlePause}
              aria-label={t("tts.pause")}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t("tts.pause")}</span>
            </button>
          )}

          {playState === "paused" && (
            <button
              type="button"
              onClick={handleResume}
              aria-label={t("tts.resume")}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold gradient-primary text-primary-foreground shadow inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t("tts.resume")}</span>
            </button>
          )}

          {playState !== "idle" && (
            <button
              type="button"
              onClick={handleStop}
              aria-label={t("tts.stop")}
              className="min-h-[44px] min-w-[44px] p-2 rounded-xl text-xs font-bold bg-surface-high hover:bg-surface-highest text-destructive border border-outline-variant/20 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            </button>
          )}

          {/* Speed Selector */}
          <div className="relative">
            <label htmlFor="tts-speed-selector" className="sr-only">
              Reading speed
            </label>
            <select
              id="tts-speed-selector"
              aria-label="Reading speed"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              className="min-h-[44px] px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-surface-high hover:bg-surface-highest border border-outline-variant/20 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <option value="0.75">0.75x</option>
              <option value="0.9">1x</option>
              <option value="1.2">1.25x</option>
            </select>
          </div>

          {/* Toggle Subtitles / Transcript */}
          <button
            type="button"
            onClick={() => setShowCaptions(!showCaptions)}
            aria-label={t("captions.viewTranscript")}
            aria-pressed={showCaptions}
            className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              showCaptions
                ? "bg-primary/20 text-primary border-primary/30"
                : "bg-surface-high text-on-surface-variant hover:text-foreground border-outline-variant/20"
            }`}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t("captions.title")}</span>
          </button>
        </div>
      </div>

      {/* Embedded Captions / Transcript Drawer when toggled */}
      {showCaptions && (
        <AudioCaptionsViewer
          text={effectiveText}
          sentences={sentences}
          isSpeaking={playState === "playing"}
          title={effectiveTitle}
          defaultExpanded={true}
        />
      )}
    </div>
  );
};

export default SectionTTSPlayer;
