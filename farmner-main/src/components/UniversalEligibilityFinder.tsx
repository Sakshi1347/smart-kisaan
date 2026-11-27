import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronRight,
  Sparkles,
  ArrowRight,
  FileText,
  Lock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  evaluateUniversalSchemes,
  generateSpeechSummary,
  UNIVERSAL_DOCS,
  UniversalDocOption,
  UniversalFarmerInput,
  UniversalLandOwnership,
  UniversalFarmingActivity,
  UniversalWaterSource,
  UniversalExclusion,
  UniversalSchemeResult,
} from "@/lib/universalEligibility";
import { speakSimpleVoice } from "@/lib/speechSynthesisHelper";

const STORAGE_KEY_UNIVERSAL = "smart_kisaan_universal_elig_v1";

interface UniversalEligibilityFinderProps {
  onSelectDetailedScheme?: (schemeId: string) => void;
}

export const UniversalEligibilityFinder: React.FC<UniversalEligibilityFinderProps> = ({
  onSelectDetailedScheme,
}) => {
  const { t, language } = useLanguage();

  // Load initial state from storage or profile
  const [landOwnership, setLandOwnership] = useState<UniversalLandOwnership | undefined>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL);
      if (saved) return JSON.parse(saved).landOwnership;
      const profileRaw = localStorage.getItem("smart_kisaan_farmer_profile_v1");
      if (profileRaw) {
        const p = JSON.parse(profileRaw);
        if (p.landDetails?.ownershipType === "TENANT" || p.landDetails?.ownershipType === "SHARECROPPER") return "tenant";
        if (p.landDetails?.khasraNumber || p.landholding) return "owner";
      }
    } catch {
      // ignore
    }
    return undefined;
  });

  const [farmingActivity, setFarmingActivity] = useState<UniversalFarmingActivity | undefined>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL);
      if (saved) return JSON.parse(saved).farmingActivity;
      const profileRaw = localStorage.getItem("smart_kisaan_farmer_profile_v1");
      if (profileRaw) {
        const p = JSON.parse(profileRaw);
        if (p.cropType?.toLowerCase().includes("dairy") || p.businessType === "dairy") return "dairy_allied";
        if (p.cropType?.toLowerCase().includes("vegetable") || p.cropType?.toLowerCase().includes("fruit")) return "horticulture";
        return "crops";
      }
    } catch {
      // ignore
    }
    return undefined;
  });

  const [waterSource, setWaterSource] = useState<UniversalWaterSource | undefined>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL);
      if (saved) return JSON.parse(saved).waterSource;
    } catch {
      // ignore
    }
    return undefined;
  });

  const [exclusion, setExclusion] = useState<UniversalExclusion>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL);
      if (saved) return JSON.parse(saved).exclusion || "none";
    } catch {
      // ignore
    }
    return "none";
  });

  const [documentsOwned, setDocumentsOwned] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL);
      if (saved && saved.documentsOwned) return saved.documentsOwned;
      const docInit: Record<string, boolean> = {};
      const profileRaw = localStorage.getItem("smart_kisaan_farmer_profile_v1");
      if (profileRaw) {
        const p = JSON.parse(profileRaw);
        if (p.aadhaarNumber || p.aadhaarMasked) docInit.aadhaar = true;
        if (p.bankDetails?.accountNumber) docInit.bank_passbook = true;
        if (p.landDetails?.khasraNumber) docInit.land_record = true;
      }
      return docInit;
    } catch {
      return {};
    }
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeResultsTab, setActiveResultsTab] = useState<"eligible" | "unlockable" | "all">("eligible");

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_UNIVERSAL,
        JSON.stringify({
          landOwnership,
          farmingActivity,
          waterSource,
          exclusion,
          documentsOwned,
        })
      );
    } catch {
      // ignore
    }
  }, [landOwnership, farmingActivity, waterSource, exclusion, documentsOwned]);

  // Clean speech when unmounting
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const inputPayload: UniversalFarmerInput = useMemo(
    () => ({
      landOwnership,
      farmingActivity,
      waterSource,
      exclusion,
      documentsOwned,
    }),
    [landOwnership, farmingActivity, waterSource, exclusion, documentsOwned]
  );

  const evaluationSummary = useMemo(() => {
    return evaluateUniversalSchemes(inputPayload);
  }, [inputPayload]);

  const hasAnyInteraction =
    Boolean(landOwnership) ||
    Boolean(farmingActivity) ||
    Boolean(waterSource) ||
    exclusion !== "none" ||
    Object.values(documentsOwned).some(Boolean);

  const handleToggleDoc = (docId: string) => {
    setDocumentsOwned((prev) => ({
      ...prev,
      [docId]: !prev[docId],
    }));
  };

  const handleResetAll = () => {
    setLandOwnership(undefined);
    setFarmingActivity(undefined);
    setWaterSource(undefined);
    setExclusion("none");
    setDocumentsOwned({});
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    try {
      localStorage.removeItem(STORAGE_KEY_UNIVERSAL);
    } catch {
      // ignore
    }
  };

  const handleToggleVoice = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const speechText = generateSpeechSummary(evaluationSummary, language);
    setIsSpeaking(true);
    speakSimpleVoice(speechText, language);

    // Reset speaking flag after reasonable duration
    const approxDuration = Math.max(3000, speechText.length * 80);
    setTimeout(() => {
      setIsSpeaking(false);
    }, approxDuration);
  }, [isSpeaking, evaluationSummary, language]);

  const getDocName = (doc: UniversalDocOption) => {
    if (language === "hi") return doc.nameHi;
    if (language === "pa") return doc.namePa;
    if (language === "mr") return doc.nameMr;
    return doc.nameEn;
  };

  const getDocDesc = (doc: UniversalDocOption) => {
    if (language === "hi") return doc.descriptionHi;
    if (language === "pa") return doc.descriptionPa;
    if (language === "mr") return doc.descriptionMr;
    return doc.descriptionEn;
  };

  const getSchemeTitle = (scheme: UniversalSchemeResult) => {
    if (language === "hi") return scheme.schemeNameHi;
    if (language === "pa") return scheme.schemeNamePa;
    if (language === "mr") return scheme.schemeNameMr;
    return scheme.schemeNameEn;
  };

  const getBenefitHeadline = (scheme: UniversalSchemeResult) => {
    if (language === "hi") return scheme.benefitHeadlineHi;
    if (language === "pa") return scheme.benefitHeadlinePa;
    if (language === "mr") return scheme.benefitHeadlineMr;
    return scheme.benefitHeadlineEn;
  };

  return (
    <section
      aria-labelledby="universal-checker-heading"
      className="bg-surface-container rounded-3xl p-5 sm:p-7 ghost-border mb-8 shadow-sm space-y-8"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-outline-variant/15">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("eligibility.modeUniversal")}</span>
          </div>
          <h2
            id="universal-checker-heading"
            className="font-headline font-extrabold text-xl sm:text-2xl md:text-3xl text-foreground tracking-tight"
          >
            {t("eligibility.universalTitle")}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
            {t("eligibility.universalSubtitle")}
          </p>
        </div>

        {/* Audio Speaker & Reset Controls */}
        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={isSpeaking ? t("eligibility.stopVoice") : t("eligibility.listenResultsVoice")}
            className={`min-h-[46px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${
              isSpeaking
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse"
                : "bg-primary text-primary-foreground shadow-md hover:brightness-110 active:scale-95"
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
                <span>{t("eligibility.stopVoice")}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>{t("eligibility.listenResultsVoice")}</span>
              </>
            )}
          </button>

          {hasAnyInteraction && (
            <button
              type="button"
              onClick={handleResetAll}
              aria-label={t("eligibility.resetAnswers")}
              className="min-h-[46px] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-rose-300 hover:bg-rose-950/30 border border-rose-500/20 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("eligibility.resetAnswers")}</span>
            </button>
          )}
        </div>
      </div>

      {/* PART 1: SIMPLE QUESTION CARDS */}
      <div className="space-y-6">
        <div>
          <h3 className="font-headline font-bold text-base sm:text-lg text-foreground flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-extrabold">
              1
            </span>
            <span>{t("eligibility.qProfileTitle")}</span>
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5 ml-8">
            {language === "hi"
              ? "अपनी स्थिति के अनुसार कार्ड पर क्लिक करें। कोई भी विवरण दर्ज करने की आवश्यकता नहीं है।"
              : "Tap the option matching your situation. No typing required."}
          </p>
        </div>

        {/* Question 1: Land Ownership */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-bold text-foreground block">
            {language === "hi"
              ? "कृषि भूमि का स्वामित्व (Land Ownership)"
              : language === "pa"
              ? "ਖੇਤੀ ਵਾਲੀ ਜ਼ਮੀਨ ਦੀ ਮਾਲਕੀ"
              : language === "mr"
              ? "शेतजमीन मालकी हक्क"
              : "Agricultural Land Ownership"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: "owner" as UniversalLandOwnership,
                title: language === "hi" ? "खुद के नाम पर ज़मीन (भू-स्वामी)" : language === "pa" ? "ਆਪਣੀ ਜ਼ਮੀਨ (ਮਾਲਕ)" : language === "mr" ? "स्वतःच्या नावावर जमीन" : "Registered Landowner",
                subtitle: language === "hi" ? "खसरा/खतौनी/7-12 में नाम दर्ज" : language === "pa" ? "ਰਿਕਾਰਡ ਵਿੱਚ ਨਾਮ ਦਰਜ" : language === "mr" ? "७/१२ उताऱ्यावर नाव नोंद" : "Title registered in land records",
                icon: "🌾",
              },
              {
                id: "tenant" as UniversalLandOwnership,
                title: language === "hi" ? "बटाईदार / काश्तकार" : language === "pa" ? "ਬਟਾਈਦਾਰ / ਕਾਸ਼ਤਕਾਰ" : language === "mr" ? "बटाईदार / भाडेतत्त्वावर" : "Tenant / Sharecropper",
                subtitle: language === "hi" ? "दूसरों की ज़मीन पर बटाई से खेती" : language === "pa" ? "ਦੂਜਿਆਂ ਦੀ ਜ਼ਮੀਨ 'ਤੇ ਖੇਤੀ" : language === "mr" ? "दुसऱ्यांच्या जमिनीवर शेती" : "Cultivating on lease / share",
                icon: "🤝",
              },
              {
                id: "landless" as UniversalLandOwnership,
                title: language === "hi" ? "भूमिहीन / पशुपालक / डेयरी" : language === "pa" ? "ਭੂਮੀਹੀਣ / ਪਸ਼ੂ ਪਾਲਕ / ਡੇਅਰੀ" : language === "mr" ? "भूमिहीन / दुग्ध / पशुपालक" : "Landless / Allied Farmer",
                subtitle: language === "hi" ? "कृषि भूमि नहीं / केवल पशुपालन" : language === "pa" ? "ਖੇਤੀ ਜ਼ਮੀਨ ਨਹੀਂ / ਪਸ਼ੂ" : language === "mr" ? "जमीन नाही / केवळ पशुपालन" : "Dairy, livestock or laborer",
                icon: "🐄",
              },
            ].map((opt) => {
              const isSelected = landOwnership === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLandOwnership(isSelected ? undefined : opt.id)}
                  aria-pressed={isSelected}
                  className={`p-3.5 rounded-2xl text-left border transition-all flex items-start gap-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${
                    isSelected
                      ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary"
                      : "bg-surface-high border-outline-variant/15 text-foreground hover:bg-surface-highest"
                  }`}
                >
                  <span className="text-2xl select-none" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-bold">{opt.title}</div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
                      {opt.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 2: Farming Activity & Question 3: Water Source */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Farming Activity */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-bold text-foreground block">
              {language === "hi"
                ? "मुख्य कृषि कार्य (Farming Activity)"
                : language === "pa"
                ? "ਮੁੱਖ ਖੇਤੀ ਕੰਮ"
                : language === "mr"
                ? "मुख्य शेती व्यवसाय"
                : "Primary Farming Activity"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  id: "crops" as UniversalFarmingActivity,
                  title: language === "hi" ? "अनाज व फसलें" : language === "pa" ? "ਫ਼ਸਲਾਂ" : language === "mr" ? "धान्य पिके" : "Field Crops",
                  icon: "🌾",
                },
                {
                  id: "horticulture" as UniversalFarmingActivity,
                  title: language === "hi" ? "फल व सब्जियाँ" : language === "pa" ? "ਬਾਗਬਾਨੀ" : language === "mr" ? "फळे/भाजीपाला" : "Horticulture",
                  icon: "🍎",
                },
                {
                  id: "dairy_allied" as UniversalFarmingActivity,
                  title: language === "hi" ? "डेयरी / पशु" : language === "pa" ? "ਡੇਅਰੀ / ਪਸ਼ੂ" : language === "mr" ? "दुग्ध/पशुपालन" : "Dairy/Allied",
                  icon: "🥛",
                },
              ].map((opt) => {
                const isSelected = farmingActivity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFarmingActivity(isSelected ? undefined : opt.id)}
                    aria-pressed={isSelected}
                    className={`p-3 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${
                      isSelected
                        ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary"
                        : "bg-surface-high border-outline-variant/15 text-foreground hover:bg-surface-highest"
                    }`}
                  >
                    <span className="text-xl select-none" aria-hidden="true">
                      {opt.icon}
                    </span>
                    <span className="text-xs font-bold leading-tight line-clamp-1">{opt.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assured Water Source */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-bold text-foreground block">
              {language === "hi"
                ? "सिंचाई का पक्का साधन (Assured Water Source)"
                : language === "pa"
                ? "ਸਿੰਚਾਈ ਦਾ ਪੱਕਾ ਸਾਧਨ"
                : language === "mr"
                ? "खात्रीशीर पाणी पुरवठा"
                : "Assured Irrigation Source"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  id: "yes" as UniversalWaterSource,
                  title: language === "hi" ? "हाँ (ट्यूबवेल/नहर/पंप)" : language === "pa" ? "ਹਾਂ (ਟਿਊਬਵੈੱਲ/ਨਹਿਰ)" : language === "mr" ? "होय (बोअरवेल/विहीर)" : "Yes (Well / Canal / Pump)",
                  icon: "💧",
                },
                {
                  id: "no" as UniversalWaterSource,
                  title: language === "hi" ? "नहीं (केवल बारिश)" : language === "pa" ? "ਨਹੀਂ (ਕੇਵਲ ਬਾਰਿਸ਼)" : language === "mr" ? "नाही (फक्त पाऊस)" : "No (Rainfed Only)",
                  icon: "🌧️",
                },
              ].map((opt) => {
                const isSelected = waterSource === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWaterSource(isSelected ? undefined : opt.id)}
                    aria-pressed={isSelected}
                    className={`p-3 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${
                      isSelected
                        ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary"
                        : "bg-surface-high border-outline-variant/15 text-foreground hover:bg-surface-highest"
                    }`}
                  >
                    <span className="text-xl select-none" aria-hidden="true">
                      {opt.icon}
                    </span>
                    <span className="text-xs font-bold leading-tight">{opt.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question 4: Household Exclusion Check */}
        <div className="space-y-2">
          <label className="text-xs sm:text-sm font-bold text-foreground block">
            {language === "hi"
              ? "क्या परिवार में कोई आयकर दाता या सरकारी कर्मचारी है?"
              : language === "pa"
              ? "ਕੀ ਪਰਿਵਾਰ ਵਿੱਚ ਕੋਈ ਇਨਕਮ ਟੈਕਸ ਦਾਤਾ ਜਾਂ ਸਰਕਾਰੀ ਮੁਲਾਜ਼ਮ ਹੈ?"
              : language === "mr"
              ? "कुटुंबात कोणी आयकर भरणारा किंवा शासकीय नोकरदार आहे का?"
              : "Is anyone in your household an income tax payer or government employee?"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                id: "none" as UniversalExclusion,
                title: language === "hi" ? "नहीं, कोई सरकारी कर्मचारी या करदाता नहीं" : language === "pa" ? "ਨਹੀਂ, ਕੋਈ ਸਰਕਾਰੀ ਮੁਲਾਜ਼ਮ ਜਾਂ ਟੈਕਸ ਦਾਤਾ ਨਹੀਂ" : language === "mr" ? "नाही, कोणीही करदाता किंवा शासकीय नोकरदार नाही" : "No, none in household",
                subtitle: language === "hi" ? "सभी सरकारी किसान योजनाओं के लिए सामान्य पात्र" : language === "pa" ? "ਸਾਰੀਆਂ ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਲਈ ਯੋਗ" : language === "mr" ? "सर्व शासकीय शेतकरी योजनांसाठी पात्र" : "Clean eligibility for all welfare schemes",
                icon: "✅",
              },
              {
                id: "has_exclusion" as UniversalExclusion,
                title: language === "hi" ? "हाँ, परिवार में आयकर दाता या सरकारी नौकरी है" : language === "pa" ? "ਹਾਂ, ਇਨਕਮ ਟੈਕਸ ਦਾਤਾ ਜਾਂ ਸਰਕਾਰੀ ਨੌਕਰੀ ਹੈ" : language === "mr" ? "होय, आयकर भरणारा किंवा शासकीय नोकरी आहे" : "Yes, someone pays tax or has govt job",
                subtitle: language === "hi" ? "पीएम-किसान जैसे सीधे नकद लाभ पर अपवाद लागू होगा" : language === "pa" ? "ਪੀਐਮ-ਕਿਸਾਨ ਵਰਗੀਆਂ ਸਕੀਮਾਂ 'ਤੇ ਅਪਵਾਦ ਲਾਗੂ ਹੋਵੇਗਾ" : language === "mr" ? "पीएम-किसान सारख्या थेट लाभावर अपवाद लागू होईल" : "Exclusions apply to direct cash transfers",
                icon: "⚠️",
              },
            ].map((opt) => {
              const isSelected = exclusion === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExclusion(opt.id)}
                  aria-pressed={isSelected}
                  className={`p-3.5 rounded-2xl text-left border transition-all flex items-start gap-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${
                    isSelected
                      ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary"
                      : "bg-surface-high border-outline-variant/15 text-foreground hover:bg-surface-highest"
                  }`}
                >
                  <span className="text-xl select-none" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-bold">{opt.title}</div>
                    <div className="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
                      {opt.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* PART 2: DOCUMENTS OWNED CHECKLIST */}
      <div className="space-y-4 pt-4 border-t border-outline-variant/15">
        <div>
          <h3 className="font-headline font-bold text-base sm:text-lg text-foreground flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-extrabold">
              2
            </span>
            <span>{t("eligibility.qDocsTitle")}</span>
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5 ml-8">
            {language === "hi"
              ? "जो दस्तावेज़ आपके पास इस समय तैयार हैं, उन पर टिक (✓) लगाएं। प्रणाली तुरंत आपकी योजनाएँ अपडेट कर देगी।"
              : "Tick (✓) the papers you currently hold. Eligible schemes will update instantly."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {UNIVERSAL_DOCS.map((doc) => {
            const isChecked = Boolean(documentsOwned[doc.id]);
            const docName = getDocName(doc);
            const docDesc = getDocDesc(doc);
            const inputId = `univ-doc-${doc.id}`;

            return (
              <label
                key={doc.id}
                htmlFor={inputId}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 select-none ${
                  isChecked
                    ? "bg-emerald-950/30 border-emerald-500/50 text-foreground shadow-sm ring-1 ring-emerald-500/40"
                    : "bg-surface-high border-outline-variant/15 text-foreground hover:bg-surface-highest"
                }`}
              >
                <input
                  type="checkbox"
                  id={inputId}
                  checked={isChecked}
                  onChange={() => handleToggleDoc(doc.id)}
                  className="w-5 h-5 mt-0.5 rounded text-emerald-600 focus:ring-4 focus:ring-emerald-400/40 cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base" aria-hidden="true">
                      {doc.icon}
                    </span>
                    <span className={`text-xs sm:text-sm font-bold ${isChecked ? "text-emerald-300" : "text-foreground"}`}>
                      {docName}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                    {docDesc}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* PART 3: SMART SCHEME RESULTS DASHBOARD */}
      <div className="pt-6 border-t border-outline-variant/15 space-y-6">
        {/* Result Header & Counter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline font-extrabold text-lg sm:text-xl text-foreground flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs flex items-center justify-center font-extrabold">
                3
              </span>
              <span>
                {language === "hi"
                  ? "आपकी पात्र सरकारी योजनाएँ (Matching Schemes)"
                  : language === "pa"
                  ? "ਤੁਹਾਡੀਆਂ ਯੋਗ ਸਰਕਾਰੀ ਸਕੀਮਾਂ"
                  : language === "mr"
                  ? "आपल्या पात्र शासकीय योजना"
                  : "Your Eligible Government Schemes"}
              </span>
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5 ml-8">
              {evaluationSummary.eligibleSchemes.length > 0
                ? language === "hi"
                  ? `बधाई! आपके उत्तरों और दस्तावेज़ों के आधार पर ${evaluationSummary.eligibleSchemes.length} योजनाएँ तुरंत आवेदन हेतु तैयार हैं।`
                  : `Matched ${evaluationSummary.eligibleSchemes.length} schemes ready for immediate application.`
                : t("eligibility.emptyPrompt")}
            </p>
          </div>

          {/* Results Filter Switcher */}
          <div className="flex items-center gap-1.5 bg-surface-high p-1 rounded-2xl ghost-border self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveResultsTab("eligible")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                activeResultsTab === "eligible"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-on-surface-variant hover:text-foreground"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("eligibility.eligibleCountBadge")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20">
                {evaluationSummary.eligibleSchemes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveResultsTab("unlockable")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                activeResultsTab === "unlockable"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-on-surface-variant hover:text-foreground"
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("eligibility.unlockableCountBadge")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20">
                {evaluationSummary.unlockableSchemes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveResultsTab("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 ${
                activeResultsTab === "all"
                  ? "bg-surface-highest text-foreground shadow-sm"
                  : "text-on-surface-variant hover:text-foreground"
              }`}
            >
              <span>
                {language === "hi" ? "सभी देखें" : "All"} ({evaluationSummary.totalEvaluated})
              </span>
            </button>
          </div>
        </div>

        {/* Display Schemes based on active tab */}
        <div className="space-y-4">
          {/* 1. Fully Eligible Schemes List */}
          {(activeResultsTab === "eligible" || activeResultsTab === "all") && (
            <div className="space-y-4">
              {evaluationSummary.eligibleSchemes.length > 0 ? (
                evaluationSummary.eligibleSchemes.map((scheme) => (
                  <motion.div
                    key={scheme.schemeId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 sm:p-6 rounded-3xl bg-emerald-950/25 border-2 border-emerald-500/50 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {scheme.shortCode}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500 text-black inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {language === "hi"
                              ? "पूर्णतः पात्र (100% Eligible)"
                              : language === "pa"
                              ? "ਪੂਰੀ ਤਰ੍ਹਾਂ ਯੋਗ"
                              : language === "mr"
                              ? "पूर्णपणे पात्र"
                              : "Fully Eligible"}
                          </span>
                        </span>
                        <span className="text-xs text-on-surface-variant font-medium">
                          {scheme.category}
                        </span>
                      </div>

                      <h4 className="font-headline font-extrabold text-base sm:text-lg text-foreground">
                        {getSchemeTitle(scheme)}
                      </h4>

                      <div className="text-xs sm:text-sm font-semibold text-emerald-300 bg-emerald-950/50 p-2.5 rounded-xl border border-emerald-500/20">
                        🎁 {getBenefitHeadline(scheme)}
                      </div>

                      {/* Criteria matched bullets */}
                      <ul className="space-y-1 text-xs text-foreground/90 pt-1">
                        {scheme.matchedCriteria.map((c, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span className="text-emerald-400 font-bold shrink-0">✓</span>
                            <span>
                              {language === "hi" ? c.hi : language === "pa" ? c.pa : language === "mr" ? c.mr : c.en}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions Column */}
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 justify-center">
                      <Link
                        to={scheme.applyUrl}
                        className="min-h-[48px] px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm gradient-primary text-primary-foreground shadow-lg inline-flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all text-center"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>{t("eligibility.applyForScheme")}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {onSelectDetailedScheme && (
                          <button
                            type="button"
                            onClick={() => onSelectDetailedScheme(scheme.schemeId)}
                            className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-high hover:bg-surface-highest text-foreground ghost-border inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            <FileText className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                            <span>{t("common.viewDetails")}</span>
                          </button>
                        )}

                        <a
                          href={scheme.officialPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t("eligibility.officialPortal")}: ${getSchemeTitle(scheme)}`}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-high hover:bg-surface-highest text-foreground ghost-border inline-flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : activeResultsTab === "eligible" ? (
                <div className="p-6 rounded-2xl bg-surface-high/60 border border-outline-variant/15 text-center text-on-surface-variant text-xs sm:text-sm space-y-2">
                  <HelpCircle className="w-6 h-6 mx-auto text-amber-400" aria-hidden="true" />
                  <p className="font-semibold text-foreground">
                    {language === "hi"
                      ? "वर्तमान में कोई योजना पूरी तरह मेल नहीं खा रही है।"
                      : "No scheme has met 100% of criteria yet."}
                  </p>
                  <p>
                    {language === "hi"
                      ? "ऊपर दिए गए '1 कदम पूरा करके पाएं' टैब पर क्लिक करें और देखें कि कौन सा दस्तावेज़ जोड़कर आप योजना अनलॉक कर सकते हैं।"
                      : "Check the 'Unlockable With 1 Step' tab to see which missing document will qualify you."}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* 2. Unlockable Schemes List (With Missing Documents Highlighted) */}
          {(activeResultsTab === "unlockable" || activeResultsTab === "all") && (
            <div className="space-y-4">
              {evaluationSummary.unlockableSchemes.length > 0 ? (
                evaluationSummary.unlockableSchemes.map((scheme) => (
                  <motion.div
                    key={scheme.schemeId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 sm:p-6 rounded-3xl bg-amber-950/20 border border-amber-500/40 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {scheme.shortCode}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {language === "hi"
                              ? "1 दस्तावेज़ जोड़कर अनलॉक करें"
                              : language === "pa"
                              ? "1 ਕਾਗਜ਼ ਜੋੜ ਕੇ ਅਨਲੌਕ ਕਰੋ"
                              : language === "mr"
                              ? "१ कागदपत्र जोडून अनलॉक करा"
                              : "Unlock With 1 Missing Document"}
                          </span>
                        </span>
                        <span className="text-xs text-on-surface-variant font-medium">
                          {scheme.category}
                        </span>
                      </div>

                      <h4 className="font-headline font-bold text-base sm:text-lg text-foreground">
                        {getSchemeTitle(scheme)}
                      </h4>

                      <div className="text-xs sm:text-sm text-foreground/90 bg-surface-high/60 p-2.5 rounded-xl border border-outline-variant/10">
                        🎯 <span className="font-semibold">{getBenefitHeadline(scheme)}</span>
                      </div>

                      {/* Missing Documents Highlight */}
                      {scheme.missingDocs.length > 0 && (
                        <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-1.5">
                          <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                            <span>{t("eligibility.missingReqLabel")}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {scheme.missingDocs.map((doc) => (
                              <span
                                key={doc.id}
                                className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-500/30 inline-flex items-center gap-1"
                              >
                                <span>{doc.icon}</span>
                                <span>{getDocName(doc)}</span>
                              </span>
                            ))}
                          </div>
                          <p className="text-[11px] text-amber-200/90 pt-1">
                            👉{" "}
                            {language === "hi"
                              ? scheme.nextAction.hi
                              : language === "pa"
                              ? scheme.nextAction.pa
                              : language === "mr"
                              ? scheme.nextAction.mr
                              : scheme.nextAction.en}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions Column */}
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 justify-center">
                      <Link
                        to={scheme.applyUrl}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all text-center"
                      >
                        <span>{t("eligibility.applyForScheme")}</span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>

                      {onSelectDetailedScheme && (
                        <button
                          type="button"
                          onClick={() => onSelectDetailedScheme(scheme.schemeId)}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-high hover:bg-surface-highest text-foreground ghost-border inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <FileText className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          <span>{t("common.viewDetails")}</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : activeResultsTab === "unlockable" ? (
                <div className="p-6 rounded-2xl bg-surface-high/60 border border-outline-variant/15 text-center text-on-surface-variant text-xs sm:text-sm">
                  <p>
                    {language === "hi"
                      ? "इस श्रेणी में कोई अधूरी योजना नहीं है।"
                      : "No unlockable schemes in this category."}
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* 3. Ineligible Schemes List (When 'All' tab is selected) */}
          {activeResultsTab === "all" && evaluationSummary.ineligibleSchemes.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-outline-variant/10">
              <h5 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {t("eligibility.ineligibleCountBadge")} ({evaluationSummary.ineligibleSchemes.length})
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {evaluationSummary.ineligibleSchemes.map((scheme) => (
                  <div
                    key={scheme.schemeId}
                    className="p-4 rounded-2xl bg-surface-high/40 border border-outline-variant/10 text-on-surface-variant text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">{scheme.shortCode}</span>
                      <span className="text-[10px] text-rose-300 font-semibold px-2 py-0.5 rounded-full bg-rose-950/40 border border-rose-500/20">
                        {t("eligibility.stateMayNotMeet")}
                      </span>
                    </div>
                    <div className="font-medium text-foreground/80 line-clamp-1">{getSchemeTitle(scheme)}</div>
                    {scheme.unmetCriteria.length > 0 && (
                      <p className="text-[11px] text-on-surface-variant">
                        ℹ️{" "}
                        {language === "hi"
                          ? scheme.unmetCriteria[0].hi
                          : language === "pa"
                          ? scheme.unmetCriteria[0].pa
                          : language === "mr"
                          ? scheme.unmetCriteria[0].mr
                          : scheme.unmetCriteria[0].en}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default UniversalEligibilityFinder;
