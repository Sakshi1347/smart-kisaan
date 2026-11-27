import { useMemo, useState } from "react";
import {
  Zap,
  Upload,
  GitCompareArrows,
  PlusCircle,
  Bookmark,
  ChevronRight,
  Droplets,
  MilkOff,
  Settings2,
  HelpCircle,
  LayoutGrid,
  Languages,
  LogIn,
  Loader2,
  Leaf,
  ScrollText,
  ShieldCheck,
  FileText,
  Sparkles,
  PhoneCall,
  ArrowRight,
  LogOut,
  HeartHandshake,
  CheckCircle2,
  Eye,
  Ear,
  BookOpen,
  MousePointerClick,
  Headphones,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import FarmerProfileCard from "@/components/FarmerProfileCard";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import DocumentConverter from "@/components/DocumentConverter";
import CropHealthScanner from "@/components/CropHealthScanner";
import SectionTTSPlayer from "@/components/SectionTTSPlayer";
import { GuidedStepWizard } from "@/components/GuidedStepWizard";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useSavedSchemes } from "@/hooks/useSavedSchemes";
import { useSchemes } from "@/hooks/useSchemes";
import { buildProfileSearchText } from "@/lib/copilot";
import { findRelevantSchemes } from "@/lib/schemeMatching";
import { deriveAccessibilitySettings } from "@/lib/farmerAccount";
import {
  listSubmittedApplications,
  exportAcknowledgementReceiptPdf,
  STATUS_LABELS,
} from "@/lib/submittedApplications";
import {
  listRealApplications,
  generateOfficialAcknowledgementReceiptPdf,
  RealGovernmentApplicationRecord,
} from "@/lib/govPortalConnector";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

type DashboardTab = "overview" | "converter" | "crop-health";

const Dashboard = () => {
  const { user, loading } = useAuth();
  const { t, language } = useLanguage();
  const {
    farmerAccount,
    isRegistered,
    visualCuesPreferred,
    audioGuidancePreferred,
    simplifiedMode,
    largeButtonsPreferred,
    logoutFarmer,
  } = useAccessibility();
  const navigate = useNavigate();

  const { profile, saveProfile, isSaving } = useFarmerProfile(language);
  const { data: savedSchemes = [], isLoading: savedLoading } = useSavedSchemes();
  const { data: catalogSchemes = [] } = useSchemes();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const realGovApplications = useMemo(
    () => listRealApplications(farmerAccount?.id),
    [farmerAccount?.id, activeTab]
  );
  const submittedApplications = useMemo(
    () => listSubmittedApplications(farmerAccount?.id),
    [farmerAccount?.id, activeTab]
  );

  const handleDownloadRealPdf = async (record: RealGovernmentApplicationRecord) => {
    try {
      const blob = await generateOfficialAcknowledgementReceiptPdf(record, language);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Smart_Kisaan_Receipt_${record.officialReferenceId || record.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.warn("Failed to download PDF receipt:", e);
    }
  };

  const farmerName =
    farmerAccount?.name || profile?.displayName || user?.email?.split("@")[0] || "Farmer";

  const derived = deriveAccessibilitySettings(
    farmerAccount?.requirements || [],
    farmerAccount?.preferredMethod || "read_simple_text"
  );

  const newsItems = [t("dash.news1"), t("dash.news2"), t("dash.news3")];
  const explainableRecommendations = useMemo(
    () =>
      findRelevantSchemes(
        catalogSchemes,
        `recommended farmer schemes ${buildProfileSearchText(profile)}`,
        2,
        { profile },
      ),
    [catalogSchemes, profile],
  );

  const copy = useMemo(
    () =>
      language === "hi"
        ? {
            converterTab: "दस्तावेज़ कनवर्टर",
            cropHealthTab: "क्रॉप हेल्थ स्कैनर",
            overviewTab: "अवलोकन",
            openConverter: "दस्तावेज़ कनवर्टर खोलें",
            converterHint: "OCR + अनुवाद",
            openCropScanner: "क्रॉप हेल्थ स्कैनर खोलें",
            cropScannerHint: "लाइव कैमरा + रोग संकेत",
            cropHealthTitle: "क्रॉप हेल्थ डेस्क",
            cropHealthDesc: "लाइव पत्ती जांच, जोखिम ओवरले और उपाय सारांश",
            cropHealthAction: "लाइव स्कैन शुरू करें",
            cropHealthActionHint: "कैमरा, ओवरले, योजना लिंक",
            eligibleStatus: "पात्र",
            savedStatus: "सहेजा गया",
          }
        : {
            converterTab: "Document Converter",
            cropHealthTab: "Crop Health Scanner",
            overviewTab: "Overview",
            openConverter: "Open document converter",
            converterHint: "OCR + translation",
            openCropScanner: "Open crop health scanner",
            cropScannerHint: "Live camera + disease signals",
            cropHealthTitle: "Crop Health Desk",
            cropHealthDesc: "Live leaf analysis, risk overlays, and next-step advice",
            cropHealthAction: "Start live scan",
            cropHealthActionHint: "Camera, overlays, scheme links",
            eligibleStatus: "Eligible",
            savedStatus: "Saved",
          },
    [language],
  );

  const sidebarItems = [
    {
      icon: LayoutGrid,
      label: t("sidebar.overview"),
      active: activeTab === "overview",
      onClick: () => setActiveTab("overview"),
    },
    {
      icon: Languages,
      label: copy.converterTab,
      active: activeTab === "converter",
      onClick: () => setActiveTab("converter"),
    },
    {
      icon: Leaf,
      label: copy.cropHealthTab,
      active: activeTab === "crop-health",
      onClick: () => setActiveTab("crop-health"),
    },
  ];

  // 6 Core Accessible Modules (Requirement 6)
  const coreModules = [
    {
      id: "schemes",
      title: t("dash.schemesCard"),
      desc: t("dash.schemesCardDesc"),
      to: "/schemes",
      icon: ScrollText,
      badge: catalogSchemes.length > 0 ? `${catalogSchemes.length} Schemes` : "Catalog",
      colorClass: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    },
    {
      id: "eligibility",
      title: t("dash.eligibilityCard"),
      desc: t("dash.eligibilityCardDesc"),
      to: "/eligibility",
      icon: ShieldCheck,
      badge: "Eligibility Copilot",
      colorClass: "bg-amber-500/15 border-amber-500/30 text-amber-400",
    },
    {
      id: "documents",
      title: t("dash.documentsCard"),
      desc: t("dash.documentsCardDesc"),
      to: "/documents",
      icon: FileText,
      badge: "Aadhaar & Land",
      colorClass: "bg-sky-500/15 border-sky-500/30 text-sky-400",
    },
    {
      id: "crop-disease",
      title: t("dash.cropHealthCard"),
      desc: t("dash.cropHealthCardDesc"),
      to: "/crop-disease",
      icon: Leaf,
      badge: "Offline Leaf Scanner",
      colorClass: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    },
    {
      id: "dossier",
      title: t("dash.dossierCard"),
      desc: t("dash.dossierCardDesc"),
      to: "/documents",
      icon: Sparkles,
      badge: "Printable PDF",
      colorClass: "bg-violet-500/15 border-violet-500/30 text-violet-400",
    },
    {
      id: "help",
      title: t("dash.helpCard"),
      desc: t("dash.helpCardDesc"),
      to: "/help",
      icon: PhoneCall,
      badge: "1800-180-1551",
      colorClass: "bg-rose-500/15 border-rose-500/30 text-rose-400",
    },
  ];

  // Speech summary text for TTS Player on Dashboard
  const dashboardSpeech =
    language === "hi"
      ? `नमस्ते ${farmerName}। आपका व्यक्तिगत किसान डैशबोर्ड। यहाँ छह मुख्य सेवाएँ उपलब्ध हैं: नंबर 1 सरकारी योजनाएँ, नंबर 2 पात्रता जाँच, नंबर 3 ज़रूरी कागज़ात, नंबर 4 फसल रोग जाँच, नंबर 5 दस्तावेज़ तैयारी और पीडीएफ, और नंबर 6 किसान हेल्पलाइन 1800-180-1551।`
      : `Namaste ${farmerName}. Welcome to your Personalized Farmer Dashboard. Here are your 6 core farm services: Number 1 Government Schemes, Number 2 Eligibility Copilot, Number 3 Required Documents, Number 4 Crop Disease Detection, Number 5 Document Assistance and PDF Dossier, and Number 6 Kisan Helpline 1800-180-1551.`;

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // If user is not logged in AND has not completed accessible registration
  if (!user && !isRegistered) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-6">
        <div className="text-center max-w-lg bg-surface-container p-8 sm:p-10 rounded-3xl ghost-border shadow-xl space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-foreground">
            {t("reg.bannerTitle")}
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {t("reg.bannerSubtitle")}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="min-h-[52px] px-7 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 shadow-md transition-all"
            >
              <span>{t("reg.startBtn")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/auth"
              className="min-h-[52px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-sm inline-flex items-center justify-center gap-2 transition-all"
            >
              <span>{t("reg.alreadyRegistered")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-20 md:pb-8 flex">
      {/* Sidebar for quick views */}
      <Sidebar
        title={t("chat.title")}
        subtitle={farmerName}
        items={sidebarItems}
        bottomActions={
          <>
            <Link
              to="/schemes"
              className="block w-full gradient-primary text-primary-foreground font-headline font-bold py-3 rounded-xl text-sm text-center shadow-sm"
            >
              {t("dash.startNewApp")}
            </Link>
            <div className="flex flex-col gap-1 mt-2">
              <Link
                to="/register"
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-foreground rounded-lg"
              >
                <Settings2 className="w-4 h-4 text-primary" /> {t("dash.editPreferences")}
              </Link>
              <Link
                to="/help"
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-foreground rounded-lg"
              >
                <HelpCircle className="w-4 h-4 text-primary" /> {t("common.support")}
              </Link>
            </div>
          </>
        }
      />

      <main className="flex-1 min-w-0 px-4 sm:px-8 md:px-10 py-8">
        <div className="max-w-6xl space-y-8">
          {/* Personalized Welcome Card & Accommodations Status */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={0}
            className="rounded-3xl bg-surface-container p-6 sm:p-8 ghost-border shadow-md space-y-5"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-border/40 pb-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("dash.personalizedTitle")}</span>
                </div>
                <h1 className="font-headline font-extrabold text-2xl sm:text-4xl text-foreground">
                  {t("dash.namaste")}, {farmerName}!
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant max-w-2xl">
                  {language === "hi"
                    ? "आपकी सुगमता आवश्यकताएँ सक्रिय हैं। यह ऐप आपके अनुकूल स्वतः व्यवस्थित है।"
                    : "Your selected accessibility accommodations are active and applied automatically across the application."}
                </p>
              </div>

              {/* TTS Listen Button & Edit Preferences Action */}
              <div className="flex flex-wrap items-center gap-2.5">
                <SectionTTSPlayer
                  compact
                  textToSpeak={dashboardSpeech}
                  sectionTitle={t("dash.personalizedTitle")}
                />
                <Link
                  to="/register"
                  className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
                >
                  <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("dash.editPreferences")}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logoutFarmer();
                    navigate("/");
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-950/20 border border-rose-500/20 inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("dash.switchUser")}</span>
                </button>
              </div>
            </div>

            {/* Active Accommodations Badges */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {t("dash.activeAccommodations")}
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {derived.visualCuesPreferred && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/25">
                    <Ear className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Visual Alerts & Captions</span>
                  </span>
                )}
                {derived.audioGuidancePreferred && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                    <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Audio Guidance Active</span>
                  </span>
                )}
                {derived.textSize !== "normal" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/25">
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Large Text ({derived.textSize.toUpperCase()})</span>
                  </span>
                )}
                {derived.highContrast && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/25">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>High Contrast View</span>
                  </span>
                )}
                {derived.simplifiedMode && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/25">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pictorial Guided Mode</span>
                  </span>
                )}
                {derived.largeButtonsPreferred && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/25">
                    <MousePointerClick className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>48px+ Large Controls</span>
                  </span>
                )}
                {farmerAccount?.isAssisted && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-950/40 text-emerald-300 border border-emerald-500/30">
                    <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {t("dash.assistedNotice")}: {farmerAccount.assistantName || "Helper"}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Low-Literacy / Pictorial Guidance Integration (Feature 10) */}
          {(simplifiedMode || isWizardOpen) && (
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
              <GuidedStepWizard onClose={() => setIsWizardOpen(false)} />
            </motion.div>
          )}

          {/* 6 Large Primary Action Cards (Requirement 6) */}
          <section aria-labelledby="core-services-heading" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="core-services-heading"
                  className="font-headline text-xl sm:text-2xl font-bold text-foreground"
                >
                  {t("dash.coreModulesTitle")}
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant">
                  {language === "hi"
                    ? "सीधे किसी भी मुख्य सेवा पर जाने के लिए बड़े बटन दबाएँ।"
                    : "Large accessible buttons to directly navigate to all major services."}
                </p>
              </div>
              {!simplifiedMode && !isWizardOpen && (
                <button
                  type="button"
                  onClick={() => setIsWizardOpen(true)}
                  className="min-h-[44px] px-3.5 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{language === "hi" ? "चित्र-आधारित गाइड खोलें" : "Open 6-Step Visual Guide"}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coreModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.id}
                    to={mod.to}
                    className="min-h-[110px] p-5 rounded-3xl bg-surface-container hover:bg-surface-high border border-border/40 hover:border-primary/50 shadow-sm transition-all flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${mod.colorClass}`}
                      >
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-highest text-on-surface-variant border border-border/30">
                        {mod.badge}
                      </span>
                    </div>

                    <div className="mt-3">
                      <h3 className="font-headline font-bold text-base text-foreground group-hover:text-primary transition-colors flex items-center justify-between">
                        <span>{mod.title}</span>
                        <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1 leading-snug line-clamp-2">
                        {mod.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Tabs for Advanced Modules (Overview, Converter, Crop Scanner) */}
          <div className="pt-4 border-t border-border/40">
            <div className="flex flex-wrap gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`min-h-[44px] rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                  activeTab === "overview"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-surface-container text-on-surface-variant hover:text-foreground border border-border/30"
                }`}
              >
                {copy.overviewTab}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("converter")}
                className={`min-h-[44px] rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                  activeTab === "converter"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-surface-container text-on-surface-variant hover:text-foreground border border-border/30"
                }`}
              >
                {copy.converterTab}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("crop-health")}
                className={`min-h-[44px] rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                  activeTab === "crop-health"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-surface-container text-on-surface-variant hover:text-foreground border border-border/30"
                }`}
              >
                {copy.cropHealthTab}
              </button>
            </div>

            {activeTab === "overview" ? (
              <div className="space-y-6">
                {/* Submitted Scheme Applications & Live Status Tracker */}
                <div className="bg-surface-container rounded-3xl p-6 ghost-border space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-headline font-bold text-base text-foreground">
                        {language === "hi"
                          ? "जमा किए गए योजना आवेदन एवं लाइव स्थिति"
                          : "Submitted Scheme Applications & Live Status"}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/apply/pm-kisan"
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        {language === "hi" ? "+ नया आवेदन करें" : "+ Apply for Scheme"}
                      </Link>
                    </div>
                  </div>

                  {realGovApplications.length === 0 && submittedApplications.length === 0 ? (
                    <p className="text-xs sm:text-sm text-on-surface-variant bg-surface-highest/40 p-4 rounded-2xl border border-border/25">
                      {language === "hi"
                        ? "अभी कोई आवेदन जमा नहीं किया गया है। '+ नया आवेदन करें' चुनें—डेटा स्वतः तैयार होकर सरकारी पोर्टल पर जमा हो जाएगा।"
                        : "No applications recorded yet. Choose '+ Apply for Scheme' — your stored data will prepare and submit to the official portal."}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {/* Real Government Applications */}
                      {realGovApplications.map((app) => (
                        <div
                          key={app.id}
                          className="p-5 rounded-2xl bg-surface-highest/70 border border-emerald-500/30 flex flex-col justify-between gap-4 shadow-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
                                  {language === "hi" ? "सरकारी संदर्भ: " : "Govt Ref: "}
                                  {app.officialReferenceId || "Pending"}
                                </span>
                                <span className="font-mono text-[11px] text-on-surface-variant">
                                  SK ID: {app.id}
                                </span>
                              </div>
                              <h4 className="font-headline font-bold text-base text-foreground pt-1">
                                {language === "hi" ? app.schemeTitleHi : app.schemeTitleEn}
                              </h4>
                              <p className="text-xs text-on-surface-variant">
                                {app.farmerName} • {language === "hi" ? "जमा दिनांक: " : "Submitted: "}
                                {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : "—"}
                              </p>
                            </div>

                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              {language === "hi" ? app.statusLabelHi : app.statusLabelEn}
                            </span>
                          </div>

                          {/* Rejection notice if any */}
                          {app.status === "rejected" && app.rejectionReasonEn && (
                            <div className="p-3 rounded-xl bg-destructive/15 border border-destructive/30 text-xs text-destructive space-y-0.5">
                              <p className="font-bold">{language === "hi" ? "निरस्त होने का कारण:" : "Rejection Reason:"}</p>
                              <p>{language === "hi" ? app.rejectionReasonHi : app.rejectionReasonEn}</p>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/30 text-xs">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleDownloadRealPdf(app)}
                                className="font-bold text-primary hover:underline inline-flex items-center gap-1.5"
                              >
                                <ScrollText className="w-4 h-4" />
                                <span>{language === "hi" ? "पावती रसीद PDF" : "Official Receipt PDF"}</span>
                              </button>

                              <a
                                href={app.officialStatusTrackingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-emerald-400 hover:underline inline-flex items-center gap-1"
                              >
                                <span>{language === "hi" ? "सरकारी पोर्टल पर लाइव स्थिति ↗" : "Official Portal Status ↗"}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </a>
                            </div>

                            <span className="text-[11px] text-on-surface-variant">
                              {language === "hi" ? "राजस्व अधिकारी सत्यापन लंबित" : "Official Nodal Verification Queue"}
                            </span>
                          </div>
                        </div>
                      ))}

                      {/* Legacy Applications (if any) */}
                      {submittedApplications.map((app) => {
                        const statusInfo = STATUS_LABELS[app.status];
                        return (
                          <div
                            key={app.trackingId}
                            className="p-4 rounded-2xl bg-surface-highest/40 border border-border/30 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[11px] font-bold text-primary">
                                  {app.trackingId}
                                </span>
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}
                                >
                                  {language === "hi" ? statusInfo.hi : statusInfo.en}
                                </span>
                              </div>
                              <p className="font-bold text-sm text-foreground">
                                {language === "hi" ? app.schemeTitleHi : app.schemeTitleEn}
                              </p>
                              <p className="text-[11px] text-on-surface-variant">
                                {app.farmerName} • {app.documents.length}{" "}
                                {language === "hi" ? "दस्तावेज़ जमा" : "doc(s) attached"}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/25">
                              <button
                                type="button"
                                onClick={() => exportAcknowledgementReceiptPdf(app, language)}
                                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                              >
                                <ScrollText className="w-3.5 h-3.5" />
                                <span>{language === "hi" ? "रसीद PDF" : "Receipt PDF"}</span>
                              </button>
                              <span className="text-xs text-on-surface-variant font-medium">
                                {language === "hi" ? "सत्यापन प्रक्रियाधीन" : "Live Processing"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid lg:grid-cols-5 gap-6">
                  {/* News & Updates */}
                  <div className="lg:col-span-3 bg-surface-container rounded-3xl p-6 ghost-border space-y-4">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-accent" />
                      <h3 className="font-headline font-bold text-base text-foreground">
                        {t("dash.aiNews")}
                      </h3>
                    </div>
                    <ul className="space-y-2.5">
                      {newsItems.map((news, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-xs sm:text-sm text-foreground/90 bg-surface-highest/50 p-3 rounded-2xl border border-border/20 leading-relaxed"
                        >
                          <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                          <span>{news}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Farmer Profile Summary Card */}
                  <div className="lg:col-span-2 space-y-4">
                    <FarmerProfileCard profile={profile} onSave={saveProfile} isSaving={isSaving} />
                  </div>
                </div>
              </div>
            ) : activeTab === "converter" ? (
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
                <DocumentConverter />
              </motion.div>
            ) : (
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
                <CropHealthScanner />
              </motion.div>
            )}
          </div>
        </div>
        <Footer />
      </main>
    </div>
  );
};

export default Dashboard;
