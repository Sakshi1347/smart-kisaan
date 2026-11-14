import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  X,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ApplicationDossier, exportApplicationDossierPdf } from "@/lib/applicationDossier";
import { toast } from "sonner";

export interface DossierReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  dossier: ApplicationDossier;
  onDossierDownloaded?: () => void;
}

export const DossierReviewModal: React.FC<DossierReviewModalProps> = ({
  isOpen,
  onClose,
  dossier,
  onDossierDownloaded,
}) => {
  const { t, language } = useLanguage();
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const downloadButtonRef = useRef<HTMLButtonElement>(null);

  // Focus trap & Escape listener
  useEffect(() => {
    if (!isOpen) return;

    setTimeout(() => {
      downloadButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    try {
      setIsGenerating(true);
      const pdf = exportApplicationDossierPdf(dossier);
      const safeTitle = dossier.schemeTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const fileName = `${safeTitle || "smart-kisaan"}-dossier.pdf`;

      pdf.save(fileName);

      toast.success(
        language === "hi"
          ? "आवेदन सारांश पीडीएफ सफलतापूर्वक डाउनलोड हो गया।"
          : "Application dossier PDF downloaded successfully."
      );

      onDossierDownloaded?.();
    } catch (err) {
      console.error("Failed to generate PDF dossier:", err);
      toast.error(
        language === "hi"
          ? "पीडीएफ तैयार करने में त्रुटि हुई।"
          : "Could not generate PDF dossier."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-dialog-title"
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-surface-container border-2 border-primary/30 shadow-2xl p-6 sm:p-8 space-y-6 text-foreground"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary mb-1.5 border border-primary/20">
              <FileCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("dossier.reviewTitle")}</span>
            </span>
            <h2 id="dossier-dialog-title" className="font-headline text-xl sm:text-2xl font-extrabold">
              {dossier.schemeTitle}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {t("dossier.reviewSubtitle")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="min-h-[44px] min-w-[44px] p-2 rounded-2xl bg-surface-high hover:bg-surface-highest text-on-surface-variant hover:text-foreground border border-outline-variant/20 inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Readiness and Confidence Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-surface-high p-3.5 border border-outline-variant/15 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {language === "hi" ? "दस्तावेज़ पूर्णता" : "Document Readiness"}
            </span>
            <span className="font-headline text-2xl font-extrabold text-primary">
              {dossier.readinessPct}%
            </span>
          </div>

          <div className="rounded-2xl bg-surface-high p-3.5 border border-outline-variant/15 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {language === "hi" ? "पात्रता स्कोर" : "Eligibility Confidence"}
            </span>
            <span className="font-headline text-2xl font-extrabold text-emerald-400">
              {dossier.confidence}%
            </span>
          </div>

          <div className="rounded-2xl bg-surface-high p-3.5 border border-outline-variant/15 text-center col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {t("dossier.generatedOn")}
            </span>
            <span className="text-xs font-semibold text-foreground/90 mt-1 block">
              {dossier.generatedAt}
            </span>
          </div>
        </div>

        {/* Important Preparation Disclaimer (Requirement F) */}
        <div
          role="note"
          className="rounded-2xl bg-amber-950/30 border border-amber-500/35 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {t("dossier.disclaimerHeading")}
            </h4>
            <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
              {t("dossier.disclaimerText")}
            </p>
          </div>
        </div>

        {/* Summary Sections */}
        <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
          {dossier.sections.map((section, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-surface-high/50 p-4 border border-outline-variant/15 space-y-2"
            >
              <h4 className="font-headline text-xs font-bold uppercase tracking-wider text-primary">
                {section.title}
              </h4>
              <ul className="space-y-1">
                {section.lines.map((line, lIdx) => (
                  <li key={lIdx} className="text-xs text-foreground/90 flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-on-surface-variant flex items-center gap-1.5 self-start sm:self-auto">
            <PhoneCall className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Kisan Call Centre: 1800-180-1551</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-on-surface-variant hover:text-foreground bg-surface-high hover:bg-surface-highest border border-outline-variant/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary w-1/2 sm:w-auto"
            >
              {t("common.close")}
            </button>

            <button
              ref={downloadButtonRef}
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="min-h-[48px] px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm gradient-primary text-primary-foreground shadow-md inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary active:scale-95 transition-all w-1/2 sm:w-auto"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{t("dossier.generating")}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{t("dossier.downloadPdfBtn")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DossierReviewModal;
