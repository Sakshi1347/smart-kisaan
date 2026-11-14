import React, { useState } from "react";
import { Copy, Check, MessageSquareText, ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export interface AudioCaptionsViewerProps {
  /** The full text being spoken or transcribed */
  text: string;
  /** Optional broken-down sentences */
  sentences?: string[];
  /** Whether the audio is currently playing */
  isSpeaking: boolean;
  /** Optional title for the transcript */
  title?: string;
  /** Optional custom CSS classes */
  className?: string;
  /** Whether the transcript details start expanded */
  defaultExpanded?: boolean;
}

export const AudioCaptionsViewer: React.FC<AudioCaptionsViewerProps> = ({
  text,
  sentences,
  isSpeaking,
  title,
  className = "",
  defaultExpanded = false,
}) => {
  const { t, language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [hasCopied, setHasCopied] = useState<boolean>(false);

  if (!text && (!sentences || sentences.length === 0)) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
    } catch {
      // Fallback if clipboard API is restricted
      setHasCopied(false);
    }
  };

  const displayTitle = title || t("captions.title");

  return (
    <section
      role="region"
      aria-label={t("captions.title")}
      className={`rounded-2xl border border-primary/30 bg-surface-container p-4 shadow-sm transition-all ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              isSpeaking ? "bg-primary text-primary-foreground animate-pulse" : "bg-primary/10 text-primary"
            }`}
            aria-hidden="true"
          >
            <MessageSquareText className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-headline text-xs sm:text-sm font-bold text-foreground">
              {displayTitle}
            </h3>
            <p className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
              {isSpeaking && (
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping" aria-hidden="true" />
              )}
              <span>{isSpeaking ? t("captions.statusPlaying") : t("captions.statusPaused")}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Copy Text Button */}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={t("captions.copyTranscript")}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-surface-high hover:bg-surface-highest text-foreground border border-outline-variant/20 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {hasCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-400">{t("captions.copied")}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("captions.copyTranscript")}</span>
              </>
            )}
          </button>

          {/* Expand/Collapse Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            aria-controls="audio-transcript-content"
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>{isExpanded ? t("captions.hideTranscript") : t("captions.viewTranscript")}</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Visual Accessibility Notice for Deaf / Hard of Hearing */}
      <div className="mt-2.5 pt-2 border-t border-outline-variant/15 text-[11px] text-on-surface-variant flex items-start gap-1.5">
        <span aria-hidden="true" className="shrink-0">🧏</span>
        <p className="leading-snug">{t("captions.visualAlternativeNotice")}</p>
      </div>

      {/* Transcript Text Body */}
      {isExpanded && (
        <div
          id="audio-transcript-content"
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl bg-surface-high/70 p-3.5 text-xs sm:text-sm leading-relaxed text-foreground border border-outline-variant/20 max-h-60 overflow-y-auto space-y-2"
        >
          {sentences && sentences.length > 0 ? (
            <ol className="space-y-1.5 list-decimal list-inside">
              {sentences.map((sentence, idx) => (
                <li key={idx} className="text-foreground/90 py-0.5">
                  <span className="font-medium">{sentence}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-foreground/90 whitespace-pre-wrap">{text}</p>
          )}
        </div>
      )}
    </section>
  );
};

export default AudioCaptionsViewer;
