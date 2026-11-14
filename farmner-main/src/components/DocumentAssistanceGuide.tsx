import React, { useState, useRef } from "react";
import {
  FileText,
  CreditCard,
  Building,
  Landmark,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Trash2,
  ExternalLink,
  Info,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import SectionTTSPlayer from "./SectionTTSPlayer";

export interface DocumentInfoItem {
  id: string;
  nameEn: string;
  nameHi: string;
  icon: React.ElementType;
  purposeEn: string;
  purposeHi: string;
  whyNeededEn: string;
  whyNeededHi: string;
  howToGetEn: string[];
  howToGetHi: string[];
  sampleFileUrl?: string;
}

export const COMMON_DOCUMENTS: DocumentInfoItem[] = [
  {
    id: "aadhaar",
    nameEn: "Aadhaar Card",
    nameHi: "आधार कार्ड",
    icon: CreditCard,
    purposeEn: "Primary proof of identity and Direct Benefit Transfer (DBT) linking.",
    purposeHi: "पहचान का मुख्य प्रमाण और डीबीटी (सीधे बैंक खाते में सब्सिडी) के लिए अनिवार्य।",
    whyNeededEn:
      "Required for biometric identity verification and linking bank accounts for direct government benefit transfers.",
    whyNeededHi:
      "बायोमेट्रिक पहचान सत्यापन और सीधे खाते में सरकारी योजना की राशि पहुँचाने के लिए आवश्यक।",
    howToGetEn: [
      "Keep original Aadhaar card with updated mobile number.",
      "Can be updated or downloaded from nearest CSC (Common Service Centre) or uidai.gov.in.",
      "Ensure name matches exactly with bank passbook and land records.",
    ],
    howToGetHi: [
      "मूल आधार कार्ड और उससे जुड़ा मोबाइल नंबर चालू रखें।",
      "नज़दीकी सीएससी (CSC) सेंटर या uidai.gov.in से डाउनलोड या अपडेट कराया जा सकता है।",
      "ध्यान दें कि आधार का नाम बैंक पासबुक और खतौनी के नाम से मिलता हो।",
    ],
    sampleFileUrl: "/documents/aadhaar-card.png",
  },
  {
    id: "land_records",
    nameEn: "Land Ownership Record (Khatauni / Khasra / 7/12)",
    nameHi: "ज़मीन के कागज़ (खसरा / खतौनी / 7/12 नकल)",
    icon: Building,
    purposeEn: "Legal proof of agricultural landholding and farmer ownership classification.",
    purposeHi: "खेती की ज़मीन का कानूनी प्रमाण और किसान श्रेणी (लघु/सीमांत) की पुष्टि।",
    whyNeededEn:
      "Proves you own or cultivate eligible farm land for schemes like PM-KISAN, PMKSY (Irrigation), and PMFBY (Crop Insurance).",
    whyNeededHi:
      "पीएम-किसान, सिंचाई योजना और फसल बीमा के लिए यह साबित करने हेतु कि ज़मीन आपके नाम पर है।",
    howToGetEn: [
      "Obtain certified digital copy (RoR) from state revenue portal (Bhulekh / Meebhoomi / AnyRoR).",
      "Can also be collected from local Tehsil office or Patwari/Lekhpal.",
      "Must show khasra number, survey number, and farmer share clearly.",
    ],
    howToGetHi: [
      "राज्य के भूलेख पोर्टल (Bhulekh) से ऑनलाइन प्रमाणित खतौनी नकल प्राप्त करें।",
      "तहसील कार्यालय या क्षेत्रीय लेखपाल/पटवारी से भी सत्यापित प्रति ली जा सकती है।",
      "खसरा संख्या, रकबा (क्षेत्रफल) और खातेदार का नाम स्पष्ट दिखना चाहिए।",
    ],
    sampleFileUrl: "/documents/land-ownership-document.webp",
  },
  {
    id: "bank_passbook",
    nameEn: "Bank Passbook / Cancelled Cheque",
    nameHi: "बैंक पासबुक / निरस्त चेक",
    icon: Landmark,
    purposeEn: "Proof of active bank account details for direct financial subsidy deposit.",
    purposeHi: "सीधे बैंक खाते में अनुदान/सब्सिडी प्राप्त करने के लिए खाते की जानकारी।",
    whyNeededEn:
      "The government deposits scheme financial assistance directly through Aadhaar-enabled bank accounts (PFMS/DBT).",
    whyNeededHi:
      "सरकार सीधे किसान के बैंक खाते में योजना का पैसा डीबीटी (DBT) के माध्यम से जमा करती है।",
    howToGetEn: [
      "First page of passbook showing clear Account Holder Name, Account Number, and IFSC Code.",
      "Ensure account is active, Aadhaar-seeded, and not a dormant/frozen account.",
      "Get passbook updated at your bank branch with clear bank seal.",
    ],
    howToGetHi: [
      "पासबुक का पहला पन्ना जिसमें खाताधारक का नाम, खाता संख्या और IFSC कोड साफ दिखता हो।",
      "खाता सक्रिय और आधार से लिंक (Aadhaar Seeding) होना चाहिए।",
      "बैंक शाखा से पासबुक पर मुहर और हस्ताक्षर सत्यापित कराएँ।",
    ],
    sampleFileUrl: "/documents/bank-passbook.png",
  },
  {
    id: "kisan_registration",
    nameEn: "Farmer Registration Certificate / KCC",
    nameHi: "किसान पंजीकरण प्रमाण पत्र / केसीसी",
    icon: FileText,
    purposeEn: "Official state agriculture department registration ID.",
    purposeHi: "राज्य कृषि विभाग में किसान के रूप में आधिकारिक पंजीकरण संख्या।",
    whyNeededEn:
      "Mandatory on state agriculture portals (e.g. DBT Agriculture, Krishi Vibhag) to track farmer subsidies and seed/fertilizer schemes.",
    whyNeededHi:
      "बीज, खाद, कृषि यंत्र और सरकारी योजनाओं में आवेदन के लिए राज्य के पोर्टल पर यह नंबर अनिवार्य है।",
    howToGetEn: [
      "Register on your state agriculture department website using Aadhaar.",
      "CSC center or Krishi Vigyan Kendra (KVK) can generate the registration slip.",
    ],
    howToGetHi: [
      "अपने राज्य के कृषि विभाग पोर्टल पर आधार कार्ड से किसान पंजीकरण कराएँ।",
      "नज़दीकी सीएससी केंद्र या कृषि विज्ञान केंद्र (KVK) से पंजीकरण पर्ची प्राप्त करें।",
    ],
    sampleFileUrl: "/documents/kisan-registration.png",
  },
  {
    id: "photograph",
    nameEn: "Passport-size Photographs",
    nameHi: "पासपोर्ट साइज रंगीन फोटो",
    icon: ImageIcon,
    purposeEn: "Recent physical and digital identification photo.",
    purposeHi: "पहचान के लिए किसान की हाल ही में ली गई रंगीन तस्वीर।",
    whyNeededEn:
      "Required for physical application forms, Kisan Credit Card applications, and physical bank records.",
    whyNeededHi:
      "ऑफ़लाइन फ़ॉर्म, किसान क्रेडिट कार्ड (KCC) आवेदन और बैंक सत्यापन के लिए आवश्यक।",
    howToGetEn: [
      "Recent passport-size photo with plain white or light background.",
      "Keep 4 to 6 printed copies ready along with a clear digital photo on phone.",
    ],
    howToGetHi: [
      "सफेद या हल्के रंग की पृष्ठभूमि पर हाल ही में खिंचवाई गई रंगीन तस्वीर।",
      "4 से 6 प्रतियां और मोबाइल में एक साफ़ डिजिटल फोटो तैयार रखें।",
    ],
  },
];

export const DocumentAssistanceGuide: React.FC = () => {
  const { t, language } = useLanguage();
  const [selectedDocId, setSelectedDocId] = useState<string>("aadhaar");
  const [uploadedFiles, setUploadedFiles] = useState<
    Record<string, { name: string; size: string; status: "valid" | "error"; errorMsg?: string }>
  >({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadDocId, setActiveUploadDocId] = useState<string | null>(null);

  const selectedDoc =
    COMMON_DOCUMENTS.find((d) => d.id === selectedDocId) || COMMON_DOCUMENTS[0];

  const handleTriggerUpload = (docId: string) => {
    setActiveUploadDocId(docId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetDocId = activeUploadDocId || selectedDocId;
    if (!targetDocId || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    // Validate type: JPG, PNG, WEBP, PDF
    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    const isTypeValid =
      validTypes.includes(file.type) ||
      /\.(jpg|jpeg|png|webp|pdf)$/i.test(file.name);

    if (!isTypeValid) {
      setUploadedFiles((prev) => ({
        ...prev,
        [targetDocId]: {
          name: file.name,
          size: `${Math.round(file.size / 1024)} KB`,
          status: "error",
          errorMsg: t("docAssist.fileInvalidType"),
        },
      }));
      e.target.value = "";
      return;
    }

    // Validate size: <= 5 MB (5 * 1024 * 1024 bytes)
    if (file.size > 5 * 1024 * 1024) {
      setUploadedFiles((prev) => ({
        ...prev,
        [targetDocId]: {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          status: "error",
          errorMsg: t("docAssist.fileTooLarge"),
        },
      }));
      e.target.value = "";
      return;
    }

    const sizeKb = Math.round(file.size / 1024);
    const displaySize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

    setUploadedFiles((prev) => ({
      ...prev,
      [targetDocId]: {
        name: file.name,
        size: displaySize,
        status: "valid",
      },
    }));

    e.target.value = "";
  };

  const handleRemoveFile = (docId: string) => {
    setUploadedFiles((prev) => {
      const next = { ...prev };
      delete next[docId];
      return next;
    });
  };

  const currentUpload = uploadedFiles[selectedDoc.id];
  const Icon = selectedDoc.icon;
  const docName = language === "hi" ? selectedDoc.nameHi : selectedDoc.nameEn;
  const docPurpose = language === "hi" ? selectedDoc.purposeHi : selectedDoc.purposeEn;
  const docWhy = language === "hi" ? selectedDoc.whyNeededHi : selectedDoc.whyNeededEn;
  const docHow = language === "hi" ? selectedDoc.howToGetHi : selectedDoc.howToGetEn;

  const speechText = `${docName}। ${docPurpose}। ${docWhy}। कहाँ से प्राप्त करें: ${docHow.join(". ")}`;

  return (
    <section
      role="region"
      aria-labelledby="doc-guide-heading"
      className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-sm space-y-6"
    >
      {/* Hidden File Input for local file validation */}
      <input
        ref={fileInputRef}
        type="file"
        data-testid="doc-file-input"
        accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/25 mb-1.5">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("docAssist.guideHeading")}</span>
          </span>
          <h2 id="doc-guide-heading" className="font-headline text-xl sm:text-2xl font-extrabold text-foreground">
            {t("docAssist.commonDocsTitle")}
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
            {t("docAssist.guideSubtitle")}
          </p>
        </div>

        {/* Section TTS: Listen to document guide */}
        <SectionTTSPlayer
          text={speechText}
          title={docName}
          compact={true}
        />
      </div>

      {/* Document Selector Pills (Large Touch Targets for Mobility) */}
      <div
        role="tablist"
        aria-label={t("docAssist.commonDocsTitle")}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
      >
        {COMMON_DOCUMENTS.map((doc) => {
          const isSelected = doc.id === selectedDocId;
          const DocIcon = doc.icon;
          const title = language === "hi" ? doc.nameHi : doc.nameEn;
          const hasUploaded = Boolean(uploadedFiles[doc.id]);

          return (
            <button
              key={doc.id}
              role="tab"
              type="button"
              id={`tab-doc-${doc.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-doc-${doc.id}`}
              onClick={() => setSelectedDocId(doc.id)}
              className={`min-h-[56px] p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                isSelected
                  ? "bg-amber-950/40 border-amber-500/60 shadow-sm ring-1 ring-amber-500/30"
                  : "bg-surface-high hover:bg-surface-highest border-outline-variant/15 text-on-surface-variant"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  isSelected
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-surface-container text-on-surface-variant border-outline-variant/20"
                }`}
                aria-hidden="true"
              >
                <DocIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-bold truncate ${
                    isSelected ? "text-amber-200" : "text-foreground"
                  }`}
                >
                  {title}
                </p>
                {hasUploaded && (
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    ✓ {language === "hi" ? "जाँच पूरी" : "Checked"}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Document Details Card */}
      <div
        id={`panel-doc-${selectedDoc.id}`}
        role="tabpanel"
        aria-labelledby={`tab-doc-${selectedDoc.id}`}
        className="rounded-3xl border-2 border-amber-500/30 bg-surface-high/60 p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/15 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-lg sm:text-xl font-bold text-foreground">
                {docName}
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">{docPurpose}</p>
            </div>
          </div>

          {/* Sample Image Preview if available */}
          {selectedDoc.sampleFileUrl && (
            <a
              href={selectedDoc.sampleFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 min-h-[44px] self-start sm:self-auto"
            >
              <span>{language === "hi" ? "नमूना देखें" : "View Sample"}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Why Needed */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>{t("docAssist.whyNeeded")}</span>
          </h4>
          <p className="text-xs sm:text-sm text-foreground/90 bg-surface-container/70 p-3.5 rounded-2xl border border-outline-variant/15 leading-relaxed">
            {docWhy}
          </p>
        </div>

        {/* How to Get / Obtain */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>{t("docAssist.howToGet")}</span>
          </h4>
          <ul className="space-y-1.5">
            {docHow.map((instruction, idx) => (
              <li
                key={idx}
                className="text-xs sm:text-sm text-foreground/90 bg-surface-container/70 px-3.5 py-2.5 rounded-2xl border border-outline-variant/15 flex items-start gap-2.5"
              >
                <span className="text-emerald-400 font-bold shrink-0">{idx + 1}.</span>
                <span className="leading-relaxed">{instruction}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Local Document File Check Section */}
        <div className="pt-4 border-t border-outline-variant/15 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                {t("docAssist.uploadFile")}
              </h4>
              <p className="text-[11px] text-on-surface-variant">
                {language === "hi"
                  ? "अपनी फ़ाइल का आकार और प्रारूप (JPG, PNG, PDF ≤ 5MB) स्थानीय रूप से जाँचें।"
                  : "Verify your document format and size (JPG, PNG, PDF ≤ 5MB) safely inside your browser."}
              </p>
            </div>

            {!currentUpload ? (
              <button
                type="button"
                onClick={() => handleTriggerUpload(selectedDoc.id)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30 inline-flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary self-start sm:self-auto"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{language === "hi" ? "फ़ाइल चुनें" : "Select File"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleRemoveFile(selectedDoc.id)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-xs text-rose-300 hover:bg-rose-950/30 border border-rose-500/25 inline-flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 self-start sm:self-auto"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t("docAssist.removeFile")}</span>
              </button>
            )}
          </div>

          {/* Upload Status Card */}
          {currentUpload && (
            <div
              role="status"
              className={`p-3.5 rounded-2xl border text-xs flex items-start gap-3 ${
                currentUpload.status === "valid"
                  ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-950/30 border-rose-500/30 text-rose-300"
              }`}
            >
              {currentUpload.status === "valid" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold truncate">{currentUpload.name}</span>
                  <span className="text-[10px] opacity-80">({currentUpload.size})</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  {currentUpload.status === "valid"
                    ? t("docAssist.fileValid")
                    : currentUpload.errorMsg}
                </p>
              </div>
            </div>
          )}

          {/* Privacy Guarantee Note */}
          <div
            role="note"
            className="flex items-center gap-2 text-[11px] text-on-surface-variant bg-surface-container/60 p-2.5 rounded-xl border border-outline-variant/10"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <p>{t("docAssist.localPrivacyNotice")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DocumentAssistanceGuide;
