import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ScrollText,
  ShieldCheck,
  FileText,
  Camera,
  Sparkles,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Volume2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionTTSPlayer from "./SectionTTSPlayer";

export interface GuidedStepWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialStep?: number;
}

export const GuidedStepWizard: React.FC<GuidedStepWizardProps> = ({
  isOpen,
  onClose,
  initialStep = 1,
}) => {
  const { t, language } = useLanguage();
  const [currentStep, setCurrentStep] = useState<number>(initialStep);

  useEffect(() => {
    setCurrentStep(initialStep);
  }, [initialStep, isOpen]);

  // Handle Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const steps = [
    {
      step: 1,
      icon: ScrollText,
      iconColor: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
      badgeColor: "bg-emerald-950/80 text-emerald-300 border-emerald-500/30",
      title: t("wizard.step1Title"),
      desc: t("wizard.step1Desc"),
      actionLabel: t("wizard.step1Action"),
      to: "/schemes",
      speechText:
        language === "hi"
          ? "पहला चरण: सरकारी योजना खोजना। पीएम किसान, फसल बीमा और सोलर पंप जैसी सरकारी योजनाएं देखें। विवरण जानने के लिए किसी भी कार्ड पर टैप करें।"
          : "Step 1: Finding Government Schemes. Browse verified schemes like PM-Kisan, Crop Insurance, and Solar Pumps. Tap on any card to read details.",
    },
    {
      step: 2,
      icon: ShieldCheck,
      iconColor: "text-blue-400 bg-blue-500/15 border-blue-500/30",
      badgeColor: "bg-blue-950/80 text-blue-300 border-blue-500/30",
      title: t("wizard.step2Title"),
      desc: t("wizard.step2Desc"),
      actionLabel: t("wizard.step2Action"),
      to: "/eligibility",
      speechText:
        language === "hi"
          ? "दूसरा चरण: योजना की पात्रता जाँचना। अपनी ज़मीन और राज्य से जुड़े आसान सवालों के जवाब देकर जानें कि आप योजना के पात्र हैं या नहीं।"
          : "Step 2: Checking Scheme Eligibility. Answer simple questions about your land size and state to find out if a scheme fits your farm.",
    },
    {
      step: 3,
      icon: FileText,
      iconColor: "text-amber-400 bg-amber-500/15 border-amber-500/30",
      badgeColor: "bg-amber-950/80 text-amber-300 border-amber-500/30",
      title: t("wizard.step3Title"),
      desc: t("wizard.step3Desc"),
      actionLabel: t("wizard.step3Action"),
      to: "/documents",
      speechText:
        language === "hi"
          ? "तीसरा चरण: ज़रूरी सरकारी कागज़ात समझना। आधार कार्ड, ज़मीन के कागज़ यानी खसरा खतौनी, और बैंक पासबुक तैयार रखें। चेकलिस्ट से टिक करें ताकि कोई कागज़ न छूटे।"
          : "Step 3: Preparing Required Documents. Keep your Aadhaar card, Land Record (Khatauni), and Bank Passbook ready. Use our checklist so no paper is missed.",
    },
    {
      step: 4,
      icon: Camera,
      iconColor: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
      badgeColor: "bg-emerald-950/80 text-emerald-300 border-emerald-500/30",
      title: t("wizard.step4Title"),
      desc: t("wizard.step4Desc"),
      actionLabel: t("wizard.step4Action"),
      to: "/crop-disease",
      speechText:
        language === "hi"
          ? "चौथा चरण: पत्ती की फोटो से रोग पहचानना। खराब या पीली पत्ती की अपने मोबाइल कैमरे से साफ़ फोटो लें या गैलरी से अपलोड करें।"
          : "Step 4: Photograph Crop Leaf for Health Check. Take a clear picture of any yellowing or spotted crop leaf using your mobile camera or upload from gallery.",
    },
    {
      step: 5,
      icon: Sparkles,
      iconColor: "text-purple-400 bg-purple-500/15 border-purple-500/30",
      badgeColor: "bg-purple-950/80 text-purple-300 border-purple-500/30",
      title: t("wizard.step5Title"),
      desc: t("wizard.step5Desc"),
      actionLabel: t("wizard.step5Action"),
      to: "/crop-disease",
      speechText:
        language === "hi"
          ? "पाँचवाँ चरण: रोग का परिणाम और जैविक उपचार। नीम तेल जैसे आसान जैविक उपचार जानें या टोल-फ्री किसान हेल्पलाइन 1800 180 1551 पर सलाह लें।"
          : "Step 5: Understand Disease Result & Remedies. Read simple organic remedies like Neem Oil spray or consult the toll-free Kisan Helpline 1800 180 1551.",
    },
    {
      step: 6,
      icon: Download,
      iconColor: "text-teal-400 bg-teal-500/15 border-teal-500/30",
      badgeColor: "bg-teal-950/80 text-teal-300 border-teal-500/30",
      title: t("wizard.step6Title"),
      desc: t("wizard.step6Desc"),
      actionLabel: t("wizard.step6Action"),
      to: "/eligibility?tab=documents",
      speechText:
        language === "hi"
          ? "छठा चरण: आवेदन सारांश पीडीएफ डाउनलोड करना। अपनी चेकलिस्ट और योजना की जानकारी वाली एक साफ़ पीडीएफ डाउनलोड करें और नज़दीकी सीएससी सेंटर ले जाएँ।"
          : "Step 6: Download PDF Application Dossier. Download a ready-to-print PDF dossier with your verified checklist and scheme links to take to your local CSC center.",
    },
  ];

  const current = steps[currentStep - 1];
  const StepIcon = current.icon;
  const total = steps.length;
  const progressPct = Math.round((currentStep / total) * 100);

  const handleNext = () => {
    if (currentStep < total) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="wizard-dialog-title"
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-surface-container border-2 border-primary/35 shadow-2xl p-6 sm:p-8 space-y-6 text-foreground"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary mb-1 border border-primary/20">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("wizard.title")}</span>
            </span>
            <h2 id="wizard-dialog-title" className="font-headline text-xl sm:text-2xl font-extrabold">
              {t("wizard.subtitle")}
            </h2>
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

        {/* Progress Tracker */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-primary font-headline">
              {t("wizard.stepOf")
                .replace("{current}", String(currentStep))
                .replace("{total}", String(total))}
            </span>
            <span className="text-on-surface-variant">{progressPct}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-3 bg-surface-high rounded-full overflow-hidden border border-outline-variant/15"
          >
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Step Visual Card */}
        <div className="rounded-3xl border-2 border-primary/30 bg-surface-high/60 p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-sm ${current.iconColor}`}
            >
              <StepIcon className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${current.badgeColor}`}>
                {t("wizard.stepOf")
                  .replace("{current}", String(currentStep))
                  .replace("{total}", String(total))}
              </span>
              <h3 className="font-headline text-lg sm:text-2xl font-extrabold mt-1 text-foreground">
                {current.title}
              </h3>
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-on-surface-variant">
            {current.desc}
          </p>

          {/* Section TTS: Audio explanation for low-literacy users */}
          <SectionTTSPlayer
            text={current.speechText}
            title={current.title}
            compact={false}
          />

          {/* Direct Feature Link Button */}
          <div className="pt-2">
            <Link
              to={current.to}
              onClick={onClose}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm bg-surface-highest hover:bg-surface-high text-foreground border border-outline-variant/30 inline-flex items-center justify-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary transition-all"
            >
              <span>{current.actionLabel}</span>
              <ExternalLink className="w-4 h-4 text-primary" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Stepper Footer Buttons */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 1}
            aria-label={t("wizard.prev")}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
              currentStep === 1
                ? "opacity-40 cursor-not-allowed text-on-surface-variant"
                : "bg-surface-high hover:bg-surface-highest text-foreground border border-outline-variant/20"
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t("wizard.prev")}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {steps.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                aria-label={`Jump to Step ${s.step}`}
                className={`h-3 rounded-full transition-all ${
                  s.step === currentStep ? "w-8 bg-primary" : "w-3 bg-surface-highest hover:bg-primary/50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label={currentStep === total ? t("wizard.finish") : t("wizard.next")}
            className="min-h-[48px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold gradient-primary text-primary-foreground shadow-md inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary active:scale-95 transition-all"
          >
            <span>{currentStep === total ? t("wizard.finish") : t("wizard.next")}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuidedStepWizard;
