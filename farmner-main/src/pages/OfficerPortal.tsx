import { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams, Navigate } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Download,
  FileText,
  Sparkles,
  Send,
  Wand2,
  Eye,
  Clock,
  Search,
  X,
  QrCode,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  listSubmittedApplications,
  advanceApplicationStatus,
  exportAcknowledgementReceiptPdf,
  SubmittedApplicationRecord,
  STATUS_LABELS,
  STATUS_ORDER,
} from "@/lib/submittedApplications";
import {
  listRealApplications,
  updateApplicationStatus,
  generateOfficialAcknowledgementReceiptPdf,
  RealGovernmentApplicationRecord,
} from "@/lib/govPortalConnector";

const OfficerPortal = () => {
  return <Navigate to="/dashboard" replace />;
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState<string>(urlSearch);

  const [applications, setApplications] = useState<SubmittedApplicationRecord[]>(() =>
    listSubmittedApplications()
  );
  const [realApps, setRealApps] = useState<RealGovernmentApplicationRecord[]>(() =>
    listRealApplications()
  );
  const [rejectionModalApp, setRejectionModalApp] = useState<RealGovernmentApplicationRecord | null>(null);
  const [rejectionReasonText, setRejectionReasonText] = useState<string>("");

  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const firstReal = listRealApplications()[0];
    if (firstReal) return firstReal.id;
    const first = listSubmittedApplications()[0];
    return first ? first.trackingId : null;
  });

  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
    isPdf: boolean;
    fileName: string;
  } | null>(null);

  const refreshApplications = () => {
    setApplications(listSubmittedApplications());
    setRealApps(listRealApplications());
  };

  const handleVerifyRevenue = (appId: string) => {
    updateApplicationStatus(
      appId,
      "under_officer_verification",
      "District Revenue & Bhulekh land title records verified by Nodal Officer.",
      "ज़िला राजस्व एवं भूलेख रिकॉर्ड का नोडल अधिकारी द्वारा सत्यापन पूर्ण किया गया।"
    );
    refreshApplications();
  };

  const handleApproveScheme = (appId: string) => {
    updateApplicationStatus(
      appId,
      "approved",
      "Application approved by District Agriculture Nodal Officer and enrolled for DBT release.",
      "ज़िला कृषि नोडल अधिकारी द्वारा आवेदन स्वीकृत होकर डीबीटी किस्त भुगतान हेतु पंजीकृत किया गया।"
    );
    refreshApplications();
  };

  const handleConfirmRejection = () => {
    if (!rejectionModalApp || !rejectionReasonText.trim()) return;
    updateApplicationStatus(
      rejectionModalApp.id,
      "rejected",
      `Application rejected: ${rejectionReasonText.trim()}`,
      `आवेदन अस्वीकृत: ${rejectionReasonText.trim()}`,
      rejectionReasonText.trim(),
      rejectionReasonText.trim()
    );
    setRejectionModalApp(null);
    setRejectionReasonText("");
    refreshApplications();
  };

  useEffect(() => {
    if (urlSearch) {
      setSearchQuery(urlSearch);
      const match = applications.find(
        (a) =>
          a.trackingId.toLowerCase() === urlSearch.toLowerCase() ||
          (a.mobileNumber && a.mobileNumber.includes(urlSearch))
      );
      if (match) {
        setExpandedId(match.trackingId);
      }
    }
  }, [urlSearch, applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((app) => {
      return (
        app.trackingId.toLowerCase().includes(q) ||
        app.farmerName.toLowerCase().includes(q) ||
        app.schemeTitleEn.toLowerCase().includes(q) ||
        app.schemeTitleHi.toLowerCase().includes(q) ||
        (app.mobileNumber && app.mobileNumber.includes(q))
      );
    });
  }, [applications, searchQuery]);

  const handleStepAdvance = (
    trackingId: string,
    status: "documents_verified" | "dispatched_gateway" | "enrolled"
  ) => {
    advanceApplicationStatus(trackingId, status);
    refreshApplications();
  };

  const handleAutoApproveAllSteps = (app: SubmittedApplicationRecord) => {
    const currentIdx = STATUS_ORDER.indexOf(app.status);
    if (currentIdx < 1) {
      advanceApplicationStatus(app.trackingId, "documents_verified");
    }
    if (currentIdx < 2) {
      advanceApplicationStatus(app.trackingId, "dispatched_gateway");
    }
    if (currentIdx < 3) {
      advanceApplicationStatus(app.trackingId, "enrolled");
    }
    refreshApplications();
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      {/* Top Nav */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="text-xs sm:text-sm font-semibold text-on-surface-variant hover:text-foreground inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === "hi" ? "किसान डैशबोर्ड पर लौटें" : "Back to Farmer Dashboard"}</span>
        </Link>

        <Link
          to="/apply/pm-kisan"
          className="text-xs font-bold px-3.5 py-2 rounded-xl bg-primary/15 text-primary border border-primary/25 hover:bg-primary/25"
        >
          {language === "hi" ? "+ नया आवेदन जमा करें" : "+ Submit New Application"}
        </Link>
      </div>

      {/* Header */}
      <header className="rounded-3xl bg-surface-container p-6 sm:p-8 ghost-border shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <ShieldCheck className="w-4 h-4" />
          <span>
            {language === "hi"
              ? "सीएससी / नोडल अधिकारी प्रसंस्करण गेटवे"
              : "CSC / Nodal Officer Application Gateway"}
          </span>
        </div>
        <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-foreground">
          {language === "hi"
            ? "जमा किए गए किसान आवेदनों की जाँच और स्वीकृति"
            : "Submitted Farmer Applications & Automated Dispatch Queue"}
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-3xl leading-relaxed">
          {language === "hi"
            ? "यहाँ किसान द्वारा भरे गए सभी सरकारी फ़ील्ड और योजना के मानक प्रारूप में स्वतः रूपांतरित दस्तावेज़ बिना दोबारा टाइप किए सीधे उपलब्ध हैं। (प्रोडक्शन में यह पैनल अधिकृत API Setu / State DBT गेटवे से जुड़ता है।)"
            : "All auto-filled government form fields and auto-converted scheme documents arrive here directly with zero re-typing. (In production, this layer dispatches to authorized API Setu / State DBT gateways.)"}
        </p>
      </header>

      {/* CSC Quick Lookup & Tracking Search Bar */}
      <div className="bg-surface-container rounded-3xl p-4 sm:p-5 ghost-border shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.trim()) {
                setSearchParams({ search: val.trim() });
              } else {
                setSearchParams({});
              }
            }}
            placeholder={
              language === "hi"
                ? "सीएससी खोज: ट्रैकिंग आईडी (उदा. SK-PMKISAN-xxxx), किसान का नाम या मोबाइल नंबर..."
                : "CSC Search: Type Tracking ID (e.g. SK-PMKISAN-xxxx), Farmer Name, or Mobile..."
            }
            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-surface-highest/60 border border-border/40 text-foreground text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchParams({});
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-on-surface-variant px-1">
          <span className="font-semibold text-primary">
            {language === "hi"
              ? `दिखाए जा रहे आवेदन: ${filteredApplications.length + realApps.length} (वास्तविक: ${realApps.length}, कतार: ${applications.length})`
              : `Total Applications: ${filteredApplications.length + realApps.length} (Official Portal: ${realApps.length})`}
          </span>
        </div>
      </div>

      {/* Real Government Applications Section */}
      {realApps.length > 0 && (
        <section aria-labelledby="real-apps-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 id="real-apps-heading" className="font-headline font-bold text-lg text-foreground">
              {language === "hi"
                ? "सरकारी पोर्टल वास्तविक आवेदन एवं नोडल सत्यापन"
                : "Official Portal Submissions & Nodal Revenue Queue"}
            </h2>
          </div>

          <div className="space-y-4">
            {realApps.map((app) => {
              const isApproved = app.status === "approved";
              const isRejected = app.status === "rejected";
              const isUnderVerification = app.status === "under_officer_verification";

              return (
                <div
                  key={app.id}
                  className="rounded-3xl bg-surface-container p-6 border border-emerald-500/30 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {language === "hi" ? "सरकारी संदर्भ: " : "Govt Ref: "}
                          {app.officialReferenceId || "Pending"}
                        </span>
                        <span className="font-mono text-xs text-primary font-bold">
                          {app.id}
                        </span>
                      </div>
                      <h3 className="font-headline font-bold text-base sm:text-lg text-foreground pt-1">
                        {app.farmerName} — {language === "hi" ? app.schemeTitleHi : app.schemeTitleEn}
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        {language === "hi" ? "जमा पोर्टल: " : "Portal: "} {app.officialPortalName} •{" "}
                        {language === "hi" ? "दिनांक: " : "Submitted: "}
                        {app.submittedAt ? new Date(app.submittedAt).toLocaleString() : "—"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-surface-highest text-foreground border border-border/40">
                        {language === "hi" ? app.statusLabelHi : app.statusLabelEn}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const blob = await generateOfficialAcknowledgementReceiptPdf(app, language);
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `Smart_Kisaan_Receipt_${app.officialReferenceId || app.id}.pdf`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{language === "hi" ? "रसीद PDF" : "Receipt PDF"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Rejection Notice */}
                  {isRejected && app.rejectionReasonEn && (
                    <div className="p-3.5 rounded-2xl bg-destructive/15 border border-destructive/30 text-xs text-destructive space-y-1">
                      <p className="font-bold">{language === "hi" ? "निरस्तीकरण कारण:" : "Rejection Reason:"}</p>
                      <p>{language === "hi" ? app.rejectionReasonHi : app.rejectionReasonEn}</p>
                    </div>
                  )}

                  {/* Officer Action Buttons */}
                  {!isApproved && !isRejected && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-border/30">
                      {!isUnderVerification && (
                        <button
                          type="button"
                          onClick={() => handleVerifyRevenue(app.id)}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 inline-flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{language === "hi" ? "भूलेख राजस्व सत्यापन मार्क करें" : "Mark Land Verified"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleApproveScheme(app.id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === "hi" ? "स्वीकृत करें (डीबीटी नामांकन)" : "Approve & Enroll"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRejectionModalApp(app);
                          setRejectionReasonText("");
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-destructive/15 hover:bg-destructive/25 text-destructive border border-destructive/30 inline-flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{language === "hi" ? "अस्वीकृत करें (कारण सहित)" : "Reject with Reason"}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="rounded-3xl bg-surface-container p-10 ghost-border text-center space-y-4">
          <FileText className="w-10 h-10 text-primary mx-auto opacity-80" />
          <div className="space-y-1">
            <h2 className="font-headline text-lg font-bold text-foreground">
              {searchQuery
                ? language === "hi"
                  ? `खोज '${searchQuery}' के लिए कोई आवेदन नहीं मिला`
                  : `No applications match '${searchQuery}'`
                : language === "hi"
                ? "अभी कोई आवेदन जमा नहीं हुआ है"
                : "No Submitted Applications Yet"}
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mx-auto">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchParams({});
                  }}
                  className="text-primary underline font-bold"
                >
                  {language === "hi" ? "फ़िल्टर हटाएं" : "Clear search filter"}
                </button>
              ) : language === "hi" ? (
                "पहले सहायक आवेदन फॉर्म से कोई योजना आवेदन भरकर 'सीधे आवेदन जमा करें' दबाएँ।"
              ) : (
                "Complete an assisted scheme application and click 'Submit Application Now' to see it arrive here automatically."
              )}
            </p>
          </div>
          {!searchQuery && (
            <Link
              to="/apply/pm-kisan"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === "hi" ? "PM-KISAN आवेदन शुरू करें" : "Start PM-KISAN Application"}</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map((app) => {
            const isExpanded = expandedId === app.trackingId;
            const statusInfo = STATUS_LABELS[app.status];
            const currentStepIdx = STATUS_ORDER.indexOf(app.status);

            return (
              <article
                key={app.trackingId}
                className="rounded-3xl bg-surface-container p-6 ghost-border shadow-sm space-y-5"
              >
                {/* Top Summary Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-surface-highest border border-border/40 text-primary">
                        {app.trackingId}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.badgeClass}`}
                      >
                        {language === "hi" ? statusInfo.hi : statusInfo.en}
                      </span>
                    </div>
                    <h2 className="font-headline text-lg sm:text-xl font-bold text-foreground">
                      {app.farmerName} —{" "}
                      <span className="text-on-surface-variant font-semibold">
                        {language === "hi" ? app.schemeTitleHi : app.schemeTitleEn}
                      </span>
                    </h2>
                    <p className="text-xs text-on-surface-variant flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {language === "hi" ? "जमा समय:" : "Submitted:"}{" "}
                        {new Date(app.submittedAt).toLocaleString("en-IN")}
                        {app.mobileNumber ? ` • 📱 ${app.mobileNumber}` : ""}
                      </span>
                    </p>
                  </div>

                  {/* Quick Officer Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {app.status !== "enrolled" && (
                      <button
                        type="button"
                        onClick={() => handleAutoApproveAllSteps(app)}
                        className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {language === "hi"
                            ? "सत्यापित कर पंजीकृत करें (Approve & Enroll)"
                            : "Verify & Approve Enrollment"}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => exportAcknowledgementReceiptPdf(app, language)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-semibold text-xs inline-flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>{language === "hi" ? "रसीद PDF" : "Receipt PDF"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : app.trackingId)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-primary/15 text-primary border border-primary/25 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" />
                      <span>
                        {isExpanded
                          ? language === "hi"
                            ? "विवरण छुपाएँ"
                            : "Hide Details"
                          : language === "hi"
                          ? "फ़ॉर्म और दस्तावेज़ देखें"
                          : "Inspect Form & Docs"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Step-by-Step Pipeline Controls */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-border/30">
                  {STATUS_ORDER.map((stepStatus, idx) => {
                    const isDone = idx <= currentStepIdx;
                    const label =
                      language === "hi" ? STATUS_LABELS[stepStatus].hi : STATUS_LABELS[stepStatus].en;
                    const canClickNext = idx === currentStepIdx + 1 && stepStatus !== "submitted";

                    return (
                      <button
                        key={stepStatus}
                        type="button"
                        disabled={!canClickNext}
                        onClick={() => {
                          if (canClickNext) {
                            handleStepAdvance(
                              app.trackingId,
                              stepStatus as "documents_verified" | "dispatched_gateway" | "enrolled"
                            );
                          }
                        }}
                        className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                          isDone
                            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                            : canClickNext
                            ? "bg-primary/15 border-primary text-primary hover:bg-primary/25 cursor-pointer"
                            : "bg-surface-highest/50 border-border/30 text-on-surface-variant opacity-70"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                            isDone ? "bg-emerald-500 text-white" : "bg-surface-high"
                          }`}
                        >
                          {isDone ? "✓" : idx + 1}
                        </span>
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Expanded Inspection View: Mapped Official Fields + Auto-Converted Documents */}
                {isExpanded && (
                  <div className="pt-4 border-t border-border/40 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left: Mapped Official Fields */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {language === "hi"
                            ? "सरकारी पोर्टल हेतु तैयार डेटा (API Payload)"
                            : "Structured Official Field Payload"}
                        </span>
                      </h3>
                      <div className="rounded-2xl border border-border/30 bg-surface-highest/40 divide-y divide-border/25">
                        {app.mappedFields.map((f) => (
                          <div key={f.questionId} className="p-3 flex items-center justify-between gap-3 text-xs">
                            <div>
                              <p className="font-bold text-foreground">
                                {language === "hi" ? f.govFieldLabelHi : f.govFieldLabelEn}
                              </p>
                              <p className="font-mono text-[10px] text-on-surface-variant">
                                {f.govFieldKey}
                              </p>
                            </div>
                            <span className="font-semibold text-emerald-300 text-right">{f.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Auto-Converted Documents & Audit Timeline */}
                    <div className="space-y-4">
                      <div className="space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>
                            {language === "hi"
                              ? "जमा व स्वतः रूपांतरित दस्तावेज़"
                              : "Submitted & Auto-Converted Documents"}
                          </span>
                        </h3>
                        {app.documents.length === 0 ? (
                          <p className="text-xs text-on-surface-variant">
                            {language === "hi" ? "कोई दस्तावेज़ संलग्न नहीं" : "No documents attached."}
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {app.documents.map((docItem) => (
                              <div
                                key={docItem.questionId}
                                className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-foreground">
                                    {language === "hi" ? docItem.labelHi : docItem.labelEn}
                                  </span>
                                  {docItem.metadata.convertedDataUrl && (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const isPdf =
                                            docItem.metadata.convertedDataUrl.startsWith("data:application/pdf") ||
                                            docItem.metadata.fileName.toLowerCase().endsWith(".pdf");
                                          setPreviewDoc({
                                            title: language === "hi" ? docItem.labelHi : docItem.labelEn,
                                            url: docItem.metadata.convertedDataUrl,
                                            isPdf,
                                            fileName: docItem.metadata.fileName,
                                          });
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary font-bold text-[11px] inline-flex items-center gap-1"
                                      >
                                        <Eye className="w-3 h-3" />
                                        <span>{language === "hi" ? "देखें" : "View"}</span>
                                      </button>

                                      <a
                                        href={docItem.metadata.convertedDataUrl}
                                        download={docItem.metadata.fileName}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                                      >
                                        <Download className="w-3 h-3" />
                                        <span>{language === "hi" ? "डाउनलोड" : "Download"}</span>
                                      </a>
                                    </div>
                                  )}
                                </div>
                                <p className="text-emerald-300 font-semibold">
                                  ✓ {docItem.metadata.fileName} ({docItem.metadata.fileSize})
                                </p>
                                {docItem.metadata.converted && (
                                  <p className="text-[11px] text-primary">
                                    {language === "hi"
                                      ? docItem.metadata.conversionNoteHi
                                      : docItem.metadata.conversionNoteEn}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                          {language === "hi" ? "प्रसंस्करण लॉग" : "Audit Timeline"}
                        </h4>
                        <div className="space-y-1.5">
                          {app.timeline.map((ev, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl bg-surface-highest/50 border border-border/25 text-[11px]"
                            >
                              <span className="font-bold text-primary">
                                {language === "hi"
                                  ? STATUS_LABELS[ev.status].hi
                                  : STATUS_LABELS[ev.status].en}
                              </span>
                              {" — "}
                              <span className="text-on-surface-variant">
                                {language === "hi" ? ev.noteHi : ev.noteEn}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Verified Document In-App Inspector Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-surface-container rounded-3xl max-w-3xl w-full p-6 space-y-4 ghost-border shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline font-bold text-base text-foreground">
                  {previewDoc.title}
                </h3>
                <p className="text-[11px] font-mono text-emerald-400">
                  ✓ {previewDoc.fileName} (Scheme Verified)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-2 rounded-xl bg-surface-highest hover:bg-surface-high text-on-surface-variant hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-black/20 p-2 flex items-center justify-center min-h-[350px] max-h-[550px]">
              {previewDoc.isPdf ? (
                <iframe
                  src={previewDoc.url}
                  className="w-full h-[500px] rounded-xl bg-white border border-border/40"
                  title="Document PDF Inspector"
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  className="max-h-[500px] w-auto object-contain rounded-xl shadow-sm"
                />
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/30">
              <a
                href={previewDoc.url}
                download={previewDoc.fileName}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>{language === "hi" ? "फ़ाइल डाउनलोड करें" : "Download File"}</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl bg-surface-highest hover:bg-surface-high text-foreground font-semibold text-xs"
              >
                {language === "hi" ? "बंद करें" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection with Stated Reason Dialog */}
      {rejectionModalApp && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-surface-container rounded-3xl max-w-lg w-full p-6 space-y-4 ghost-border shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-base text-foreground flex items-center gap-2">
                <X className="w-5 h-5 text-destructive" />
                <span>
                  {language === "hi"
                    ? "आवेदन निरस्तीकरण कारण दर्ज करें"
                    : "Enter Reason for Application Rejection"}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setRejectionModalApp(null)}
                className="p-2 rounded-xl bg-surface-highest hover:bg-surface-high text-on-surface-variant hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-on-surface-variant leading-relaxed">
              {language === "hi"
                ? `किसान ${rejectionModalApp.farmerName} के आवेदन (${rejectionModalApp.officialReferenceId || rejectionModalApp.id}) को निरस्त करने का कारण लिखें। यह कारण किसान के डैशबोर्ड पर दिखाई देगा:`
                : `Specify why the application for ${rejectionModalApp.farmerName} (${rejectionModalApp.officialReferenceId || rejectionModalApp.id}) is being rejected. This reason will appear on the farmer's dashboard:`}
            </p>

            <textarea
              rows={3}
              value={rejectionReasonText}
              onChange={(e) => setRejectionReasonText(e.target.value)}
              placeholder={
                language === "hi"
                  ? "उदा. खतौनी में खसरा संख्या 58/2 का रकबा राजस्व रिकॉर्ड से मेल नहीं खाता।"
                  : "e.g. Land revenue discrepancy in Khasra 58/2; mismatched titleholder name."
              }
              className="w-full p-3.5 rounded-2xl bg-surface-highest/60 border border-border/40 text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-destructive"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRejectionModalApp(null)}
                className="px-4 py-2 rounded-xl bg-surface-high hover:bg-surface-highest text-foreground text-xs font-bold"
              >
                {language === "hi" ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={!rejectionReasonText.trim()}
                onClick={handleConfirmRejection}
                className="px-5 py-2 rounded-xl bg-destructive hover:bg-destructive/90 disabled:opacity-50 text-destructive-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <span>{language === "hi" ? "अस्वीकृति की पुष्टि करें" : "Confirm Rejection"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerPortal;
