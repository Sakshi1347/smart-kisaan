import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  FileText,
  Upload,
  AlertTriangle,
  ExternalLink,
  Download,
  HelpCircle,
  Check,
  Edit2,
  Trash2,
  Bookmark,
  Send,
  Loader2,
  Wand2,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import SectionTTSPlayer from "@/components/SectionTTSPlayer";
import {
  SchemeApplicationSchema,
  AssistedQuestion,
  ApplicationDraft,
  UploadedDocMetadata,
} from "@/lib/assistedFormTypes";
import {
  saveApplicationDraft,
  getApplicationDraft,
  exportFilledApplicationPdf,
} from "@/lib/assistedFormDrafts";
import { convertDocumentToRequiredFormat } from "@/lib/documentFormatConverter";
import {
  submitSchemeApplication,
  exportAcknowledgementReceiptPdf,
  SubmittedApplicationRecord,
  STATUS_LABELS,
  STATUS_ORDER,
} from "@/lib/submittedApplications";
import { generateQrDataUrl, buildVerificationQrTarget } from "@/lib/qrCode";
import { devanagariToLatin, speakSimpleVoice } from "@/lib/speechSynthesisHelper";
import { GovPortalAutofillModal } from "./GovPortalAutofillModal";
import { synthesizeFarmerFromDraftAndAccount } from "@/lib/farmerSynthesizer";
import { saveFarmerDocument } from "@/lib/farmerDocumentVault";
import { generatePortalAutofillScript } from "@/lib/govPortalAutofill";
import { getStoredFarmerAccount } from "@/lib/farmerAccount";
import { toast } from "sonner";
import {
  startSpeechSession,
  startAskAndListenSession,
  normalizeSpokenDigits,
  matchSpokenChoiceOption,
  SpeechSession,
  VoiceConversationPhase,
} from "@/lib/speechRecognitionHelper";

interface AssistedFormFillingProps {
  schema: SchemeApplicationSchema;
  onComplete?: (draft: ApplicationDraft) => void;
}

export const AssistedFormFilling = ({ schema, onComplete }: AssistedFormFillingProps) => {
  const { t, language } = useLanguage();
  const { farmerAccount, announce } = useAccessibility();
  const { profile } = useFarmerProfile(language);

  // Form Mode: "assisted" (1 question at a time) or "manual" (standard single-page form)
  const [formMode, setFormMode] = useState<"assisted" | "manual">("assisted");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocMetadata>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voicePhase, setVoicePhase] = useState<VoiceConversationPhase>("idle");
  const [autoVoiceQA, setAutoVoiceQA] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [interimSpeech, setInterimSpeech] = useState<string>("");
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);
  const [isReviewMode, setIsReviewMode] = useState<boolean>(false);
  const [isConvertingDoc, setIsConvertingDoc] = useState<boolean>(false);
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedApplicationRecord | null>(null);
  const [draftBannerMessage, setDraftBannerMessage] = useState<string | null>(null);
  const [showGovAutofillModal, setShowGovAutofillModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const speechSessionRef = useRef<SpeechSession | null>(null);
  const initialLoadedRef = useRef<string | null>(null);

  // Safely stop speech recognition on unmount
  useEffect(() => {
    return () => {
      speechSessionRef.current?.abort();
    };
  }, []);

  // Load existing draft or prefill from profile on mount
  useEffect(() => {
    const initKey = `${schema.schemeId}_${farmerAccount?.id || "guest"}`;
    if (initialLoadedRef.current === initKey) return;

    const existingDraft = getApplicationDraft(schema.schemeId, farmerAccount?.id);
    if (existingDraft) {
      setAnswers(existingDraft.answers || {});
      setUploadedDocs(existingDraft.uploadedDocuments || {});
      setCurrentIndex(existingDraft.currentQuestionIndex || 0);
      setIsReviewMode(existingDraft.isCompleted || false);
      initialLoadedRef.current = initKey;
    } else {
      // Prefill available fields from profile and account
      const prefilled: Record<string, string> = {};
      for (const q of schema.questions) {
        if (q.prefill) {
          const val = q.prefill(profile, farmerAccount);
          if (val) prefilled[q.id] = val;
        }
      }
      setAnswers(prefilled);
      initialLoadedRef.current = initKey;
    }
  }, [schema.schemeId, farmerAccount?.id, profile?.displayName, profile?.state, farmerAccount?.name]);

  const currentQuestion: AssistedQuestion | undefined = schema.questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] || "" : "";
  const currentDoc = currentQuestion && currentQuestion.type === "file" ? uploadedDocs[currentQuestion.id] : undefined;

  // Auto-save draft whenever answers or uploads change
  const persistDraft = (completed = false) => {
    const draft: ApplicationDraft = {
      id: `draft_${schema.schemeId}_${farmerAccount?.id || "guest"}`,
      schemeId: schema.schemeId,
      farmerId: farmerAccount?.id || "guest",
      farmerName: answers["q_name"] || answers["q_pmfby_name"] || answers["q_kcc_name"] || farmerAccount?.name || "Farmer",
      answers,
      uploadedDocuments: uploadedDocs,
      currentQuestionIndex: currentIndex,
      isCompleted: completed,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveApplicationDraft(draft);
    // Real-time synchronization to central farmer account & database
    synthesizeFarmerFromDraftAndAccount(draft, farmerAccount);
    return draft;
  };

  const handleManualSaveDraft = () => {
    persistDraft(false);
    setDraftBannerMessage(t("apply.draftSaved"));
    setTimeout(() => setDraftBannerMessage(null), 4000);
  };

  // Normalize & apply spoken reply (handles text, numbers, and choice cards)
  const applySpokenReply = (question: AssistedQuestion, rawText: string) => {
    const cleaned = rawText.trim();
    if (!cleaned) return;

    let valueToStore = cleaned;
    if (question.type === "number") {
      valueToStore = normalizeSpokenDigits(cleaned);
    } else if (question.type === "choice_cards" && question.options) {
      const matched = matchSpokenChoiceOption(cleaned, question.options);
      if (matched) {
        valueToStore = matched;
      } else {
        return; // keep interim display without corrupting choice card value
      }
    }

    setAnswers((prev) => ({
      ...prev,
      [question.id]: valueToStore,
    }));
  };

  // Conversational Ask -> Listen flow: Website speaks the question clearly, then listens for reply
  const startAskAndListenForCurrentQuestion = () => {
    if (!currentQuestion || currentQuestion.type === "file") return;

    speechSessionRef.current?.abort();
    setValidationError(null);
    setInterimSpeech("");
    setVoicePhase("asking");
    setIsListening(true);

    const optionsHintHi =
      currentQuestion.type === "choice_cards" && currentQuestion.options
        ? ` विकल्प हैं: ${currentQuestion.options.map((o) => o.labelHi).join(", ")}`
        : "";
    const optionsHintEn =
      currentQuestion.type === "choice_cards" && currentQuestion.options
        ? ` Options are: ${currentQuestion.options.map((o) => o.labelEn).join(", ")}`
        : "";

    const fullHiQuestion = `${currentQuestion.questionHi}${optionsHintHi}। कृपया अपना जवाब बोलिए।`;
    const fullEnQuestion = `${currentQuestion.questionEn}${optionsHintEn}. Please speak your answer now.`;

    const session = startAskAndListenSession({
      questionHi: fullHiQuestion,
      questionHiPhonetic: devanagariToLatin(fullHiQuestion),
      questionEn: fullEnQuestion,
      language,
      onPhaseChange: (phase) => {
        setVoicePhase(phase);
        if (phase === "idle" || phase === "error") {
          setIsListening(false);
          setMicVolume(0);
        } else {
          setIsListening(true);
        }
      },
      onVolumeChange: (vol) => {
        setMicVolume(vol);
      },
      onInterim: (text) => {
        setInterimSpeech(text);
        if (currentQuestion.type === "choice_cards" && currentQuestion.options) {
          const matched = matchSpokenChoiceOption(text, currentQuestion.options);
          if (matched) {
            applySpokenReply(currentQuestion, matched);
            setTimeout(() => {
              speechSessionRef.current?.stop();
              setVoicePhase("idle");
              setIsListening(false);
            }, 450);
          }
        } else {
          applySpokenReply(currentQuestion, text);
        }
      },
      onResult: (finalText) => {
        setInterimSpeech(finalText.trim());
        applySpokenReply(currentQuestion, finalText);
      },
      onError: (message) => {
        setVoicePhase("idle");
        setIsListening(false);
        setMicVolume(0);
        setValidationError(message);
      },
    });

    speechSessionRef.current = session;
  };

  // Direct Instant Voice Input: Opens microphone immediately without waiting for question speech
  const startDirectListeningForCurrentQuestion = () => {
    if (!currentQuestion || currentQuestion.type === "file") return;

    speechSessionRef.current?.abort();
    stopAllAudio();
    setValidationError(null);
    setInterimSpeech("");
    setVoicePhase("listening");
    setIsListening(true);

    const session = startSpeechSession({
      language,
      continuous: false,
      interimResults: true,
      onStart: () => {
        setVoicePhase("listening");
        setIsListening(true);
      },
      onVolumeChange: (vol) => {
        setMicVolume(vol);
      },
      onInterim: (text) => {
        setInterimSpeech(text);
        if (currentQuestion.type === "choice_cards" && currentQuestion.options) {
          const matched = matchSpokenChoiceOption(text, currentQuestion.options);
          if (matched) {
            applySpokenReply(currentQuestion, matched);
            setTimeout(() => {
              speechSessionRef.current?.stop();
              setVoicePhase("idle");
              setIsListening(false);
            }, 450);
          }
        } else {
          applySpokenReply(currentQuestion, text);
        }
      },
      onResult: (finalText) => {
        setInterimSpeech(finalText.trim());
        applySpokenReply(currentQuestion, finalText);
      },
      onError: (message) => {
        setVoicePhase("idle");
        setIsListening(false);
        setMicVolume(0);
        setValidationError(message);
      },
      onEnd: () => {
        setVoicePhase("idle");
        setIsListening(false);
        setMicVolume(0);
      },
    });

    speechSessionRef.current = session;
  };

  // Auto-ask & listen when advancing questions if user enabled Auto Voice Q&A Mode
  useEffect(() => {
    if (!autoVoiceQA || formMode !== "assisted" || isReviewMode || !currentQuestion) return;
    if (currentQuestion.type === "file") return;

    startAskAndListenForCurrentQuestion();
    return () => {
      speechSessionRef.current?.abort();
    };
  }, [autoVoiceQA, currentIndex, formMode, isReviewMode]);

  // Conversational Voice Input: Speaks the question clearly aloud, then listens for reply
  const handleToggleVoice = () => {
    if (isListening) {
      speechSessionRef.current?.stop();
      setVoicePhase("idle");
      setIsListening(false);
      setMicVolume(0);
      return;
    }

    startDirectListeningForCurrentQuestion();
  };

  // Document File Upload, Local Validation & Inline Scheme Format Auto-Conversion
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentQuestion) return;

    // Check type: JPG, JPEG, PNG, WEBP, BMP, PDF
    const validExts = /\.(jpg|jpeg|png|webp|bmp|pdf)$/i;
    if (!validExts.test(file.name)) {
      setValidationError(
        language === "hi"
          ? "अमान्य फ़ाइल प्रकार। कृपया JPG, PNG, WEBP या PDF फ़ाइल चुनें।"
          : "Invalid file type. Please upload a JPG, PNG, WEBP, or PDF document."
      );
      e.target.value = "";
      return;
    }

    // Check size <= 5MB
    if (file.size > 5 * 1024 * 1024) {
      setValidationError(
        language === "hi"
          ? "फ़ाइल का आकार 5 MB से अधिक है। कृपया छोटी फ़ाइल चुनें।"
          : "File size exceeds 5 MB. Please select a smaller document."
      );
      e.target.value = "";
      return;
    }

    const questionId = currentQuestion.id;
    const spec = currentQuestion.requiredFormatSpec;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const displaySize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    const isPdfFile = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    const extLower = isPdfFile ? "pdf" : file.name.split(".").pop()?.toLowerCase() || "";
    const normalizedExt = extLower === "jpeg" ? "jpg" : extLower;
    const alreadyCompliant =
      !spec || (normalizedExt === spec.targetFormat && file.size <= spec.maxSizeKb * 1024);

    // Fast synchronous attach when already matching scheme format & KB limit
    if (alreadyCompliant) {
      const metadata: UploadedDocMetadata = {
        fileName: file.name,
        fileSize: displaySize,
        fileType: file.type || "document",
        uploadedAt: new Date().toISOString(),
        originalFileName: file.name,
        originalFileSize: displaySize,
        converted: false,
        targetFormat: spec?.targetFormat,
        conversionNoteEn: spec
          ? `Already compliant (${spec.targetFormat.toUpperCase()}, ${displaySize})`
          : undefined,
        conversionNoteHi: spec
          ? `मानक के अनुरूप (${spec.targetFormat.toUpperCase()}, ${displaySize})`
          : undefined,
      };

      setUploadedDocs((prev) => ({
        ...prev,
        [questionId]: metadata,
      }));
      setAnswers((prev) => ({
        ...prev,
        [questionId]: `[Attached: ${file.name}]`,
      }));
      setValidationError(null);
      e.target.value = "";

      // Sync document to central farmer document vault
      saveFarmerDocument(
        {
          id: `doc_${currentQuestion.documentType || "doc"}_${Date.now()}`,
          documentType: (currentQuestion.documentType as any) || "other",
          fileName: file.name,
          fileSize: displaySize,
          fileType: file.type || "document",
          uploadedAt: new Date().toISOString(),
          verified: true,
        },
        farmerAccount?.id || "guest"
      );

      return;
    }

    // Inline auto-conversion to match the scheme's required format & KB cap
    setValidationError(null);
    setIsConvertingDoc(true);
    e.target.value = "";

    try {
      const convertedMeta = await convertDocumentToRequiredFormat(file, spec);
      setUploadedDocs((prev) => ({
        ...prev,
        [questionId]: convertedMeta,
      }));
      setAnswers((prev) => ({
        ...prev,
        [questionId]: `[Auto-Converted: ${convertedMeta.fileName}]`,
      }));

      // Sync converted document to central vault
      saveFarmerDocument(
        {
          id: `doc_${currentQuestion.documentType || "doc"}_${Date.now()}`,
          documentType: (currentQuestion.documentType as any) || "other",
          fileName: convertedMeta.fileName,
          fileSize: convertedMeta.fileSize,
          fileType: convertedMeta.fileType,
          uploadedAt: new Date().toISOString(),
          verified: true,
        },
        farmerAccount?.id || "guest"
      );
    } catch {
      setValidationError(
        language === "hi"
          ? "दस्तावेज़ रूपांतरण में समस्या आई। कृपया दूसरी फ़ाइल चुनें।"
          : "Could not convert this document automatically. Please try another JPG/PNG/PDF file."
      );
    } finally {
      setIsConvertingDoc(false);
    }
  };

  // Validate answer before moving to next question
  const validateCurrentAnswer = (): boolean => {
    if (!currentQuestion) return true;

    if (currentQuestion.type === "file") {
      if (currentQuestion.required && !uploadedDocs[currentQuestion.id]) {
        setValidationError(
          language === "hi"
            ? "यह दस्तावेज़ अनिवार्य है। कृपया फ़ाइल अपलोड करें।"
            : "This document is required. Please upload the file to proceed."
        );
        return false;
      }
      return true;
    }

    if (currentQuestion.required && !currentAnswer.trim()) {
      setValidationError(
        language === "hi"
          ? "यह जानकारी अनिवार्य है। कृपया उत्तर दें या बोलें।"
          : "This field is required. Please provide or speak your answer."
      );
      return false;
    }

    if (currentQuestion.validationRegex && currentAnswer) {
      if (!currentQuestion.validationRegex.test(currentAnswer.trim())) {
        setValidationError(
          language === "hi"
            ? currentQuestion.validationErrorHi || "कृपया सही प्रारूप में उत्तर दें।"
            : currentQuestion.validationErrorEn || "Please enter answer in valid format."
        );
        return false;
      }
    }

    setValidationError(null);
    return true;
  };

  // Next Question
  const handleNext = () => {
    if (!validateCurrentAnswer()) return;

    persistDraft(false);

    if (currentIndex < schema.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setValidationError(null);
      setInterimSpeech("");
    } else {
      // Reached end -> open review screen
      setIsReviewMode(true);
      persistDraft(false);
      announce(language === "hi" ? "सभी सवाल पूरे हुए। आवेदन समीक्षा देखें।" : "All questions answered. Reviewing application.");
    }
  };

  // Previous Question
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setValidationError(null);
      setInterimSpeech("");
    }
  };

  // Skip Optional Question
  const handleSkip = () => {
    if (currentQuestion?.required) return;
    setValidationError(null);
    if (currentIndex < schema.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsReviewMode(true);
    }
  };

  // Edit specific question from Review screen
  const handleEditFromReview = (idx: number) => {
    setIsReviewMode(false);
    setFormMode("assisted");
    setCurrentIndex(idx);
    setValidationError(null);
  };

  // Final Application Confirmation & PDF Export
  const handleFinalSubmit = () => {
    if (!isConfirmed) {
      setValidationError(
        language === "hi"
          ? "कृपया पुष्टि चेकबॉक्स को टिक करें।"
          : "Please check the confirmation box to verify your application."
      );
      return;
    }

    const completedDraft = persistDraft(true);
    exportFilledApplicationPdf(schema, completedDraft, language);

    if (onComplete) {
      onComplete(completedDraft);
    }
  };

  // Single-Click Government Portal Submission:
  // Saves application draft, submits inside Smart Kisaan tracking system, and immediately
  // redirects/opens the official government portal with pre-populated fields so the farmer
  // only needs to enter the OTP/CAPTCHA and click submit.
  const handleOneClickGovSubmit = () => {
    if (!isConfirmed) {
      setValidationError(
        language === "hi"
          ? "कृपया पुष्टि चेकबॉक्स को टिक करें।"
          : "Please check the confirmation box to verify your application."
      );
      speakSimpleVoice(
        language === "hi"
          ? "कृपया पहले पुष्टि चेकबॉक्स को टिक करें।"
          : "Please check the confirmation box first.",
        language
      );
      return;
    }

    const missingRequired = schema.questions.filter((q) => {
      if (!q.required) return false;
      if (q.type === "file") return !uploadedDocs[q.id];
      const val = answers[q.id] || (q.prefill ? q.prefill(profile, farmerAccount) : "");
      return !(val || "").trim();
    });
    if (missingRequired.length > 0) {
      setValidationError(
        language === "hi"
          ? `जमा करने से पहले ${missingRequired.length} अनिवार्य फ़ील्ड/दस्तावेज़ पूरे करें।`
          : `Please complete ${missingRequired.length} missing required field(s)/document(s) before submitting.`
      );
      return;
    }

    const completedDraft = persistDraft(true);
    const record = submitSchemeApplication(schema, completedDraft);
    setSubmittedRecord(record);
    setValidationError(null);

    // Synthesize 100% complete farmer record from draft & stored account
    const farmer = synthesizeFarmerFromDraftAndAccount(completedDraft, getStoredFarmerAccount());
    const autofill = generatePortalAutofillScript(schema.schemeId, farmer);

    speakSimpleVoice(
      language === "hi"
        ? "सरकारी पोर्टल खोला जा रहा है। आपके सभी विवरण स्वतः भर दिए गए हैं। कृपया पोर्टल पर कैप्चा और ओटीपी दर्ज करके सबमिट करें।"
        : "Opening official government portal. All your details have been auto-filled. Please enter captcha and OTP on the government portal to submit.",
      language
    );

    // Store in localStorage & dispatch custom DOM event for extension sync
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("smart_kisaan_latest_payload", JSON.stringify(farmer));
        window.dispatchEvent(new CustomEvent("SMART_KISAAN_DISPATCH_PAYLOAD", { detail: farmer }));
      } catch (e) {
        console.warn("Could not dispatch extension sync event", e);
      }
    }

    // Open official portal directly with hash parameters for instant pre-population
    if (typeof window !== "undefined") {
      try {
        window.open(autofill.enrichedPortalUrl, "_blank", "noopener,noreferrer");
      } catch (e) {
        console.warn("Could not open window", e);
      }
    }

    toast.success(
      language === "hi"
        ? "सरकारी पोर्टल खोला जा रहा है! विवरण स्वतः भर दिए गए हैं।"
        : "Opening government portal with auto-filled details!"
    );

    announce(
      language === "hi"
        ? `आवेदन सफलतापूर्वक जमा हो गया। ट्रैकिंग नंबर: ${record.trackingId}`
        : `Application submitted successfully. Tracking ID: ${record.trackingId}`
    );

    if (onComplete) {
      onComplete(completedDraft);
    }
  };

  const handleDirectInAppSubmit = handleOneClickGovSubmit;

  // Spoken text for SectionTTSPlayer
  const questionPromptSpeech = currentQuestion
    ? `${language === "hi" ? currentQuestion.questionHi : currentQuestion.questionEn}. ${
        language === "hi" ? currentQuestion.explanationHi : currentQuestion.explanationEn
      }. ${currentQuestion.exampleHi || currentQuestion.exampleEn ? (language === "hi" ? currentQuestion.exampleHi : currentQuestion.exampleEn) : ""}`
    : "";

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Draft Saved Floating Notification */}
      {draftBannerMessage && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-semibold flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{draftBannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setDraftBannerMessage(null)}
            className="text-xs opacity-75 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}



      {/* Mode Switcher Banner: Assisted vs Manual */}
      {!isReviewMode && (
        <div className="p-4 rounded-3xl bg-surface-container border border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">
              {t("apply.modeChoiceTitle")}
            </span>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {t("apply.modeChoiceSubtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFormMode("assisted")}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                formMode === "assisted"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface-highest text-on-surface-variant hover:text-foreground"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 inline mr-1.5" />
              <span>{t("apply.assistedModeTitle")}</span>
            </button>
            <button
              type="button"
              onClick={() => setFormMode("manual")}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                formMode === "manual"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-surface-highest text-on-surface-variant hover:text-foreground"
              }`}
            >
              <FileText className="w-3.5 h-3.5 inline mr-1.5" />
              <span>{t("apply.manualModeTitle")}</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. ASSISTED CONVERSATIONAL MODE (1 Question at a time)                    */}
      {/* ========================================================================= */}
      {formMode === "assisted" && !isReviewMode && currentQuestion && (
        <section
          aria-labelledby="assisted-question-heading"
          className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-md space-y-6"
        >
          {/* Progress Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {t("apply.questionProgress")
                    .replace("{current}", String(currentIndex + 1))
                    .replace("{total}", String(schema.questions.length))}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentQuestion.type !== "file" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (isListening) {
                        speechSessionRef.current?.stop();
                        setVoicePhase("idle");
                        setIsListening(false);
                        setMicVolume(0);
                      } else {
                        startAskAndListenForCurrentQuestion();
                      }
                    }}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all ${
                      isListening
                        ? "bg-rose-600 text-white border-rose-500 animate-pulse"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <Mic className="w-3.5 h-3.5" />
                    <span>
                      {isListening
                        ? voicePhase === "asking"
                          ? (language === "hi" ? "सवाल पूछ रहे हैं..." : "Asking...")
                          : (language === "hi" ? "सुन रहे हैं... (रोकें)" : "Listening... (Stop)")
                        : (language === "hi" ? "सवाल सुनें और बोलें" : "Ask & Speak")}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={autoVoiceQA}
                    onClick={() => {
                      if (autoVoiceQA) {
                        setAutoVoiceQA(false);
                        speechSessionRef.current?.abort();
                        setIsListening(false);
                        setVoicePhase("idle");
                      } else {
                        setAutoVoiceQA(true);
                      }
                    }}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-all ${
                      autoVoiceQA
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-surface-highest hover:bg-surface-high border-border/40 text-on-surface-variant"
                    }`}
                  >
                    <span>
                      {autoVoiceQA
                        ? (language === "hi" ? "ऑटो आवाज़: चालू" : "Auto Voice: ON")
                        : (language === "hi" ? "ऑटो आवाज़ मोड" : "Auto Voice Mode")}
                    </span>
                  </button>
                </>
              )}
              <SectionTTSPlayer
                text={questionPromptSpeech}
                title={language === "hi" ? currentQuestion.questionHi : currentQuestion.questionEn}
                compact={true}
              />
              <button
                type="button"
                onClick={handleManualSaveDraft}
                className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground inline-flex items-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{t("apply.saveDraft")}</span>
              </button>
            </div>
          </div>

          {/* Question Text & Simple Explanation */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="assisted-question-heading"
                className="font-headline text-xl sm:text-2xl font-bold text-foreground leading-snug flex-1"
              >
                {language === "hi" ? currentQuestion.questionHi : currentQuestion.questionEn}
                {currentQuestion.required && <span className="text-destructive ml-1">*</span>}
              </h2>
              <button
                type="button"
                onClick={() => {
                  const speech =
                    language === "hi"
                      ? `${currentQuestion.questionHi}। ${currentQuestion.explanationHi || ""}`
                      : `${currentQuestion.questionEn}. ${currentQuestion.explanationEn || ""}`;
                  speakSimpleVoice(speech, language);
                }}
                className="p-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 shrink-0 transition-all active:scale-95 shadow-sm inline-flex items-center gap-1.5"
                title={language === "hi" ? "आवाज़ में सुनें" : "Listen in voice"}
                aria-label="Listen to question"
              >
                <Volume2 className="w-5 h-5" />
                <span className="text-xs font-bold hidden sm:inline">
                  {language === "hi" ? "सुनें" : "Listen"}
                </span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-highest/60 border border-border/30 space-y-1.5">
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                <strong>{t("apply.whyNeeded")}</strong>{" "}
                {language === "hi" ? currentQuestion.explanationHi : currentQuestion.explanationEn}
              </p>
              {(currentQuestion.exampleHi || currentQuestion.exampleEn) && (
                <p className="text-xs text-amber-300 font-medium">
                  {t("apply.example")}{" "}
                  {language === "hi" ? currentQuestion.exampleHi : currentQuestion.exampleEn}
                </p>
              )}
            </div>
          </div>

          {/* Live Voice Conversation Banner (visible for BOTH choice_cards and text/number questions) */}
          {isListening && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs sm:text-sm font-semibold space-y-2 animate-fade-in">
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block" />
                  <span>
                    {voicePhase === "asking"
                      ? (language === "hi" ? "🔊 वेबसाइट सवाल पूछ रही है — सुनने के बाद बोलें..." : "🔊 Asking question — speak after prompt...")
                      : micVolume >= 50
                      ? (language === "hi" ? "🔊 आपकी आवाज़ मिल रही है — बोलते रहें..." : "🔊 Hearing your voice...")
                      : (language === "hi" ? "🎙️ माइक चालू है — अभी साफ़ आवाज़ में बोलें..." : "🎙️ Mic active — speak clearly now...")}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600/80 dark:text-emerald-400/80">
                  {voicePhase === "asking" ? "Asking" : micVolume >= 50 ? "Hearing Speech" : "Ready"}
                </span>
              </div>

              <div className="w-full bg-emerald-950/40 rounded-full h-2 overflow-hidden border border-emerald-500/20">
                <div
                  className="bg-emerald-500 h-full transition-all duration-100 rounded-full"
                  style={{ width: `${voicePhase === "asking" ? 25 : Math.max(12, Math.min(100, micVolume))}%` }}
                />
              </div>

              {(interimSpeech || currentAnswer) && (
                <p className="text-xs text-foreground bg-surface-highest/80 p-2 rounded-xl border border-border/30">
                  <strong>{language === "hi" ? "पहचाना गया उत्तर: " : "Captured answer: "}</strong>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    "{interimSpeech || currentAnswer}"
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Validation Warning / Voice Assistant Note */}
          {validationError && (
            <div
              role="alert"
              className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${
                validationError.includes("💡")
                  ? "bg-primary/10 border-primary/25 text-primary"
                  : "bg-destructive/15 border-destructive/30 text-destructive"
              }`}
            >
              <div className="flex items-center gap-2">
                {validationError.includes("💡") ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-primary" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{validationError}</span>
              </div>
              <button
                type="button"
                onClick={() => setValidationError(null)}
                className="px-2 py-1 text-xs hover:bg-surface-highest rounded-lg transition-colors shrink-0"
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </div>
          )}

          {/* Answer Input Area: Choice Cards, Text, Number, or Document Upload */}
          <div className="space-y-4 pt-2">
            {/* A. Selectable Visual Cards */}
            {currentQuestion.type === "choice_cards" && currentQuestion.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
                {currentQuestion.options.map((opt) => {
                  const isSelected = currentAnswer === opt.value;
                  const label = language === "hi" ? opt.labelHi : opt.labelEn;
                  const desc = language === "hi" ? opt.descHi : opt.descEn;

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.value }));
                        setValidationError(null);
                      }}
                      className={`min-h-[64px] p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                        isSelected
                          ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary/40"
                          : "bg-surface-highest hover:bg-surface-high border-border/30 text-on-surface-variant hover:text-foreground"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold text-sm ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {label}
                        </p>
                        {desc && <p className="text-xs text-on-surface-variant mt-0.5">{desc}</p>}
                      </div>
                      {isSelected && <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* B. Text or Number Input with Microphone Voice Button */}
            {(currentQuestion.type === "text" || currentQuestion.type === "number") && (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type={currentQuestion.type === "number" ? "tel" : "text"}
                    value={currentAnswer}
                    onChange={(e) => {
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: e.target.value,
                      }));
                      setValidationError(null);
                    }}
                    placeholder={
                      language === "hi"
                        ? currentQuestion.placeholderHi || "यहाँ लिखें या बोलकर बताएं"
                        : currentQuestion.placeholderEn || "Type or speak your answer"
                    }
                    className="flex-1 min-h-[56px] px-4 rounded-2xl bg-surface-highest border border-border/40 text-foreground text-sm sm:text-base focus:outline-none focus:ring-4 focus:ring-primary/40 font-medium"
                  />

                  {/* Prominent Microphone Voice Button */}
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    aria-label={isListening ? (language === "hi" ? "आवाज़ सुनना बंद करें" : "Stop listening") : t("apply.speakAnswer")}
                    className={`min-h-[56px] px-5 rounded-2xl border flex items-center justify-center gap-2 font-bold text-sm transition-all shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary shrink-0 ${
                      isListening
                        ? "bg-rose-600 hover:bg-rose-700 text-white border-rose-500 animate-pulse"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-5 h-5 shrink-0" />
                        <span>
                          {voicePhase === "asking"
                            ? (language === "hi" ? "पूछ रहे हैं..." : "Asking...")
                            : (language === "hi" ? "अब बोलिए... (रोकें)" : "Speak Now... (Stop)")}
                        </span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-5 h-5 shrink-0" />
                        <span>{language === "hi" ? "बोलकर बताएं" : "Speak Answer"}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Simulated Voice Input Samples for Testing / Demonstration */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    {language === "hi" ? "बोलने के नमूने (क्लिक करें):" : "Quick speak samples:"}
                  </span>
                  {(currentQuestion.exampleHi || currentQuestion.exampleEn ? [
                    language === "hi" ? currentQuestion.exampleHi! : currentQuestion.exampleEn!,
                  ] : []).concat(
                    currentQuestion.id === "q_name" || currentQuestion.id === "q_pmfby_name"
                      ? [language === "hi" ? "रामेश्वर दयाल पटेल" : "Rameshwar Dayal Patel", language === "hi" ? "हरिश चंद्र यादव" : "Harish Chandra Yadav"]
                      : currentQuestion.id === "q_mobile"
                      ? ["9876543210", "9812345678"]
                      : currentQuestion.id === "q_state_district"
                      ? [language === "hi" ? "उत्तर प्रदेश, वाराणसी" : "Uttar Pradesh, Varanasi", language === "hi" ? "मध्य प्रदेश, भोपाल" : "Madhya Pradesh, Bhopal"]
                      : currentQuestion.id === "q_tehsil_village"
                      ? [language === "hi" ? "पिंडरा तहसील, करोमा गाँव" : "Pindra Tehsil, Karoma Village"]
                      : currentQuestion.id === "q_land_khata_khasra"
                      ? [language === "hi" ? "खाता 84, खसरा 12" : "Khata 84, Khasra 12"]
                      : currentQuestion.id === "q_bank_account"
                      ? ["102938475612", "501002345678"]
                      : currentQuestion.id === "q_ifsc_code"
                      ? ["SBIN0001234", "PUNB0123400"]
                      : currentQuestion.id === "q_crop_name"
                      ? [language === "hi" ? "गेहूं (Wheat)" : "Wheat", language === "hi" ? "धान (Paddy)" : "Paddy", language === "hi" ? "सरसों (Mustard)" : "Mustard"]
                      : currentQuestion.id === "q_sown_area"
                      ? ["1.5 एकड़", "2.5 एकड़", "4.0 एकड़"]
                      : currentQuestion.id === "q_insurance_sum"
                      ? ["₹50,000", "₹1,00,000", "₹1,50,000"]
                      : currentQuestion.id === "q_loan_amount"
                      ? ["₹1,00,000", "₹1,60,000", "₹3,00,000"]
                      : []
                  ).map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const clean = sample.replace(/^उदा\.\s*|^e\.g\.\s*/i, "");
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: clean,
                        }));
                        setValidationError(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-surface-highest hover:bg-primary/20 text-on-surface-variant hover:text-foreground text-[11px] border border-border/30 transition-colors"
                    >
                      🗣️ {sample}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* C. Document Upload Question with Inline Auto-Converter */}
            {currentQuestion.type === "file" && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.bmp,.pdf,image/jpeg,image/png,image/webp,image/bmp,application/pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {currentQuestion.requiredFormatSpec && (
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/25 text-xs flex items-center gap-2 text-primary font-semibold">
                    <Wand2 className="w-4 h-4 shrink-0" />
                    <span>
                      {language === "hi"
                        ? `${currentQuestion.requiredFormatSpec.specLabelHi} — कोई भी फोटो/PDF अपलोड करें, वेबसाइट अपने-आप बदल देगी।`
                        : `${currentQuestion.requiredFormatSpec.specLabelEn} — Upload any photo or PDF; we convert it automatically.`}
                    </span>
                  </div>
                )}

                {isConvertingDoc ? (
                  <div className="p-6 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 flex flex-col items-center justify-center text-center gap-2">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-sm font-bold text-foreground">
                      {language === "hi"
                        ? "दस्तावेज़ को योजना के आवश्यक प्रारूप में बदला जा रहा है..."
                        : "Converting & compressing document to scheme format..."}
                    </p>
                  </div>
                ) : !currentDoc ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="p-6 rounded-2xl border-2 border-dashed border-primary/30 bg-surface-highest/50 hover:bg-surface-highest cursor-pointer flex flex-col items-center justify-center text-center gap-2 transition-all"
                  >
                    <Upload className="w-8 h-8 text-primary" />
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {language === "hi" ? "दस्तावेज़ फ़ाइल चुनें (JPG, PNG, WEBP, PDF)" : "Choose Document File (JPG, PNG, WEBP, PDF)"}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {language === "hi"
                          ? "अधिकतम आकार: 5 MB (आवश्यक प्रारूप में स्वतः रूपांतरण)"
                          : "Maximum size: 5 MB (Auto-converted locally to scheme spec)"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-emerald-200 truncate">{currentDoc.fileName}</p>
                          <p className="text-[11px] text-emerald-400/80">
                            {currentDoc.fileSize} • {t("apply.docUploaded")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {currentDoc.convertedDataUrl && (
                          <a
                            href={currentDoc.convertedDataUrl}
                            download={currentDoc.fileName}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{language === "hi" ? "देखें" : "Save"}</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedDocs((prev) => {
                              const next = { ...prev };
                              delete next[currentQuestion.id];
                              return next;
                            });
                            setAnswers((prev) => ({ ...prev, [currentQuestion.id]: "" }));
                          }}
                          className="text-xs text-rose-300 hover:text-rose-200 p-2"
                          aria-label={language === "hi" ? "दस्तावेज़ हटाएँ" : "Remove document"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {currentDoc.converted && (
                      <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                        <Wand2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {language === "hi"
                            ? currentDoc.conversionNoteHi
                            : currentDoc.conversionNoteEn}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Controls: Back, Skip, Next */}
          <div className="pt-4 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrevious}
              className="w-full sm:w-auto min-h-[50px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t("apply.prevBtn")}</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {!currentQuestion.required && (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="flex-1 sm:flex-none min-h-[50px] px-5 rounded-2xl bg-surface-highest hover:bg-surface-high text-on-surface-variant font-bold text-xs inline-flex items-center justify-center"
                >
                  <span>{t("apply.skipBtn")}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 sm:flex-none min-h-[50px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-sm"
              >
                <span>{currentIndex === schema.questions.length - 1 ? t("apply.reviewTitle") : t("apply.nextBtn")}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 2. MANUAL STANDARD FORM MODE (All fields on one page)                     */}
      {/* ========================================================================= */}
      {formMode === "manual" && !isReviewMode && (
        <section
          aria-labelledby="manual-form-heading"
          className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-md space-y-6"
        >
          <div className="flex items-center justify-between border-b border-border/40 pb-4">
            <div>
              <h2 id="manual-form-heading" className="font-headline text-lg sm:text-xl font-bold text-foreground">
                {t("apply.manualModeTitle")}: {language === "hi" ? schema.schemeTitleHi : schema.schemeTitleEn}
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {t("apply.manualModeDesc")}
              </p>
            </div>
            <button
              type="button"
              onClick={handleManualSaveDraft}
              className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground inline-flex items-center gap-1.5"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{t("apply.saveDraft")}</span>
            </button>
          </div>

          <div className="space-y-5">
            {schema.questions.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-2xl bg-surface-highest/40 border border-border/30 space-y-2">
                <label className="block text-xs font-bold text-foreground flex items-center justify-between">
                  <span>
                    {idx + 1}. {language === "hi" ? q.govFieldLabelHi : q.govFieldLabelEn}
                    {q.required && <span className="text-destructive ml-1">*</span>}
                  </span>
                  <span className="text-[10px] text-on-surface-variant font-mono">
                    {q.govFieldKey}
                  </span>
                </label>

                {q.type === "choice_cards" && q.options ? (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left ${
                          answers[q.id] === opt.value
                            ? "bg-primary/20 border-primary text-foreground"
                            : "bg-surface-highest border-border/30 text-on-surface-variant"
                        }`}
                      >
                        {language === "hi" ? opt.labelHi : opt.labelEn}
                      </button>
                    ))}
                  </div>
                ) : q.type === "file" ? (
                  <div className="pt-1">
                    {uploadedDocs[q.id] ? (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        ✓ {uploadedDocs[q.id].fileName} ({uploadedDocs[q.id].fileSize})
                      </span>
                    ) : (
                      <p className="text-xs text-amber-300">
                        {language === "hi" ? "दस्तावेज़ अभी अपलोड नहीं है (सहायक मोड में अपलोड करें)" : "Document pending (Switch to assisted mode to upload)"}
                      </p>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder={language === "hi" ? q.placeholderHi : q.placeholderEn}
                    className="w-full min-h-[48px] px-3.5 rounded-xl bg-surface-highest border border-border/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-border/40 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setIsReviewMode(true);
                persistDraft(false);
              }}
              className="min-h-[50px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-sm inline-flex items-center gap-2 hover:opacity-90"
            >
              <span>{t("apply.reviewTitle")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 3. APPLICATION REVIEW & CONFIRMATION SCREEN                               */}
      {/* ========================================================================= */}
      {!submittedRecord && isReviewMode && (
        <section
          aria-labelledby="review-screen-heading"
          className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-lg space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t("apply.reviewTitle")}</span>
              </div>
              <h2 id="review-screen-heading" className="font-headline text-xl sm:text-2xl font-bold text-foreground">
                {language === "hi" ? schema.schemeTitleHi : schema.schemeTitleEn}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {t("apply.reviewSubtitle")}
              </p>
            </div>

            <SectionTTSPlayer
              text={`${language === "hi" ? schema.schemeTitleHi : schema.schemeTitleEn} आवेदन सारांश। ${schema.questions
                .filter((q) => q.type !== "file")
                .map((q) => `${language === "hi" ? q.govFieldLabelHi : q.govFieldLabelEn}: ${answers[q.id] || "लागू नहीं"}`)
                .join(". ")}`}
              title={t("apply.reviewTitle")}
              compact={true}
            />
          </div>

          {/* Validation Error Banner */}
          {validationError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Populated Government Form Fields Summary */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              1. Auto-Filled Official Form Fields
            </h3>

            <div className="border border-border/40 rounded-2xl divide-y divide-border/30 overflow-hidden bg-surface-highest/40">
              {schema.questions.map((q, idx) => {
                const answer = answers[q.id];
                const isMissingMandatory = q.required && !answer;

                let displayAnswer = answer;
                if (q.options && answer) {
                  const matched = q.options.find((o) => o.value === answer);
                  if (matched) displayAnswer = language === "hi" ? matched.labelHi : matched.labelEn;
                }

                return (
                  <div
                    key={q.id}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm ${
                      isMissingMandatory ? "bg-destructive/10" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          {language === "hi" ? q.govFieldLabelHi : q.govFieldLabelEn}
                        </span>
                        {q.required && <span className="text-destructive">*</span>}
                      </div>
                      <p className="text-[11px] text-on-surface-variant font-mono mt-0.5">
                        {q.govFieldKey}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-semibold ${
                          displayAnswer ? "text-foreground" : "text-destructive font-bold"
                        }`}
                      >
                        {displayAnswer || t("apply.missingRequired")}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEditFromReview(idx)}
                        className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                        aria-label={`Edit ${q.govFieldLabelEn}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attached Supporting Documents */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              2. {t("apply.attachedDocs")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {schema.questions
                .filter((q) => q.type === "file")
                .map((fq) => {
                  const docMeta = uploadedDocs[fq.id];
                  return (
                    <div
                      key={fq.id}
                      className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                        docMeta
                          ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                          : "bg-surface-highest border-border/40 text-on-surface-variant"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-foreground">
                          {language === "hi" ? fq.govFieldLabelHi : fq.govFieldLabelEn}
                        </p>
                        <p className="text-[11px] mt-0.5">
                          {docMeta ? `✓ ${docMeta.fileName} (${docMeta.fileSize})` : t("apply.docMissing")}
                        </p>
                        {docMeta?.converted && (
                          <p className="text-[10px] text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
                            <Wand2 className="w-3 h-3 shrink-0" />
                            <span>
                              {language === "hi"
                                ? `स्वतः रूपांतरित (${docMeta.originalFileName})`
                                : `Auto-converted from ${docMeta.originalFileName}`}
                            </span>
                          </p>
                        )}
                      </div>
                      {docMeta ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEditFromReview(schema.questions.indexOf(fq))}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-primary/15 text-primary border border-primary/25"
                        >
                          {t("apply.uploadDoc")}
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Honest Government Notice & Portal Integration */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
            <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{t("apply.submissionNotice")}</span>
            </p>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Official Helpline: <strong>{schema.helplinePhone}</strong>
            </p>
          </div>

          {/* Farmer Confirmation Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface-highest/60 hover:bg-surface-highest cursor-pointer border border-border/40 min-h-[52px]">
              <input
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => {
                  setIsConfirmed(e.target.checked);
                  setValidationError(null);
                }}
                className="w-5 h-5 mt-0.5 rounded-lg border-primary text-primary focus:ring-primary/40 shrink-0"
              />
              <span className="text-xs sm:text-sm font-semibold text-foreground leading-snug">
                {t("apply.confirmationCheckbox")}
              </span>
            </label>
          </div>

          {/* Action Buttons: Single Clear Submit Button */}
          <div className="pt-4 border-t border-border/40 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsReviewMode(false)}
                className="w-full sm:w-auto min-h-[56px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t("reg.btnBack")}</span>
              </button>

              {/* THE ONE AND ONLY PRIMARY SUBMISSION BUTTON */}
              <button
                type="button"
                onClick={handleOneClickGovSubmit}
                className="w-full sm:flex-1 min-h-[64px] px-8 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-headline font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-3 shadow-xl transition-all active:scale-98"
                title="Submit Application Now to Government Portal"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>
                  {language === "hi"
                    ? "🚀 सरकारी पोर्टल पर आवेदन जमा करें (Submit Application Now)"
                    : "🚀 Submit Application Now to Government Portal"}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Subtle secondary utilities */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1 opacity-70 hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="text-xs text-on-surface-variant hover:text-foreground inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-surface-highest transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t("apply.downloadFilledPdf")}</span>
              </button>

              <a
                href={schema.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-on-surface-variant hover:text-foreground inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-surface-highest transition-colors"
              >
                <span>{t("apply.openOfficialPortal")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 4. IN-APP SUBMISSION RECEIPT & LIVE STATUS TRACKING                       */}
      {/* ========================================================================= */}
      {submittedRecord && (
        <section
          aria-labelledby="submitted-receipt-heading"
          className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-lg space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {language === "hi" ? "आवेदन सफलतापूर्वक जमा हो गया" : "Application Submitted"}
                </span>
              </div>
              <h2
                id="submitted-receipt-heading"
                className="font-headline text-xl sm:text-2xl font-extrabold text-foreground"
              >
                {language === "hi" ? submittedRecord.schemeTitleHi : submittedRecord.schemeTitleEn}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant">
                {language === "hi"
                  ? "आपका आवेदन सफलतापूर्वक दर्ज कर लिया गया है।"
                  : "Your application has been registered successfully."}
              </p>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-surface-highest border border-primary/30 shrink-0">
              <div className="group relative">
                <img
                  src={generateQrDataUrl(
                    buildVerificationQrTarget(submittedRecord.trackingId),
                    120
                  )}
                  alt="Verification QR Code"
                  className="w-18 h-18 rounded-xl bg-white p-1.5 border border-border/40 shadow-sm"
                />
              </div>
              <div className="text-left sm:text-right space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                  {language === "hi" ? "आधिकारिक ट्रैकिंग कोड" : "Official Tracking ID"}
                </span>
                <span className="font-mono text-sm sm:text-base font-extrabold text-primary block">
                  {submittedRecord.trackingId}
                </span>
                <span className="text-[11px] text-emerald-400 font-semibold block">
                  {language === "hi" ? "डैशबोर्ड पर सुरक्षित" : "Saved in Dashboard"}
                </span>
              </div>
            </div>
          </div>

          {/* 4-Step Live Status Pipeline */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              {language === "hi" ? "आवेदन की वर्तमान स्थिति" : "Live Application Status"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {STATUS_ORDER.map((stepKey, idx) => {
                const currentIdx = STATUS_ORDER.indexOf(submittedRecord.status);
                const isDone = idx <= currentIdx;
                const label = language === "hi" ? STATUS_LABELS[stepKey].hi : STATUS_LABELS[stepKey].en;
                return (
                  <div
                    key={stepKey}
                    className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2.5 ${
                      isDone
                        ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                        : "bg-surface-highest/60 border-border/30 text-on-surface-variant"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] shrink-0 ${
                        isDone ? "bg-emerald-500 text-white" : "bg-surface-high text-on-surface-variant"
                      }`}
                    >
                      {isDone ? "✓" : idx + 1}
                    </span>
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submitted & Auto-Converted Documents Summary */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              {language === "hi" ? "जमा किए गए दस्तावेज़ (प्रारूप रूपांतरण सहित)" : "Submitted & Converted Documents"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {submittedRecord.documents.map((docItem) => (
                <div
                  key={docItem.questionId}
                  className="p-3.5 rounded-2xl bg-surface-highest/60 border border-border/30 text-xs space-y-1"
                >
                  <p className="font-bold text-foreground">
                    {language === "hi" ? docItem.labelHi : docItem.labelEn}
                  </p>
                  <p className="text-emerald-400 font-semibold">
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
          </div>

          {/* Action Links: Receipt PDF, Dashboard Tracker, Officer Gateway */}
          <div className="pt-4 border-t border-border/40 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => exportAcknowledgementReceiptPdf(submittedRecord, language)}
              className="min-h-[50px] px-5 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>
                {language === "hi" ? "पावती रसीद डाउनलोड करें (PDF)" : "Download Acknowledgement Receipt (PDF)"}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={schema.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-headline font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-md transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>
                  {language === "hi"
                    ? "⚡ सरकारी पोर्टल फिर से खोलें"
                    : "⚡ Open Official Government Portal"}
                </span>
              </a>

              <Link
                to="/dashboard"
                className="min-h-[50px] px-5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm"
              >
                <span>{language === "hi" ? "डैशबोर्ड पर स्थिति देखें" : "Track on Dashboard"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Government Portal Auto-Fill & Online e-KYC Simulation Modal */}
      {showGovAutofillModal && (
        <GovPortalAutofillModal
          isOpen={showGovAutofillModal}
          onClose={() => setShowGovAutofillModal(false)}
          schema={schema}
          draft={persistDraft(false)}
          language={language}
          trackingId={submittedRecord?.trackingId}
        />
      )}
    </div>
  );
};

export default AssistedFormFilling;
