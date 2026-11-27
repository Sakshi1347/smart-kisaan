import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Phone,
  MapPin,
  HeartHandshake,
  Headphones,
  Mic,
  Image as ImageIcon,
  BookOpen,
  MousePointerClick,
  Keyboard,
  Ear,
  Eye,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Check,
  Volume2,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import SectionTTSPlayer from "@/components/SectionTTSPlayer";
import {
  AccessibilityRequirementId,
  PreferredInteractionMethod,
  deriveAccessibilitySettings,
  getStoredFarmerAccount,
  maskAadhaar,
} from "@/lib/farmerAccount";
import {
  startAskAndListenSession,
  normalizeSpokenDigits,
  SpeechSession,
  VoiceConversationPhase,
} from "@/lib/speechRecognitionHelper";

export type RegistrationVoiceField =
  | "name"
  | "mobile"
  | "state"
  | "district"
  | "subDistrict"
  | "village"
  | "aadhaar"
  | "khataNo"
  | "khasraNo"
  | "areaHectares"
  | "bankName"
  | "accountNumber"
  | "ifscCode"
  | "assistantName"
  | "assistantRole";

interface CategoryOption {
  id: AccessibilityRequirementId;
  labelEn: string;
  labelHi: string;
}

interface AssistanceCategory {
  titleEn: string;
  titleHi: string;
  icon: any;
  options: CategoryOption[];
}

const CATEGORIES: AssistanceCategory[] = [
  {
    titleEn: "A. Hearing Assistance",
    titleHi: "क. श्रवण (सुनने) की सहायता",
    icon: Ear,
    options: [
      { id: "hearing_none", labelEn: "I cannot hear audio", labelHi: "मुझे आवाज़ बिल्कुल सुनाई नहीं देती" },
      { id: "hearing_difficulty", labelEn: "I have difficulty hearing", labelHi: "मुझे सुनने में कठिनाई होती है" },
      {
        id: "hearing_visual_cues",
        labelEn: "I need text instructions and visual notifications",
        labelHi: "मुझे लिखित निर्देश और दृश्य सूचनाएँ (Visual Alerts) चाहिए",
      },
    ],
  },
  {
    titleEn: "B. Visual Assistance",
    titleHi: "ख. दृष्टि (देखने) की सहायता",
    icon: Eye,
    options: [
      { id: "visual_blind", labelEn: "I cannot see the screen", labelHi: "मैं स्क्रीन नहीं देख सकता/सकती" },
      {
        id: "visual_low_vision",
        labelEn: "I have difficulty seeing small text",
        labelHi: "मुझे छोटे अक्षर देखने में परेशानी होती है",
      },
      { id: "visual_tts", labelEn: "I need audio guidance", labelHi: "मुझे बोलकर समझाने वाली आवाज़ चाहिए" },
      {
        id: "visual_contrast",
        labelEn: "I need larger text and better contrast",
        labelHi: "मुझे बड़े अक्षर और गहरा कंट्रास्ट चाहिए",
      },
    ],
  },
  {
    titleEn: "C. Reading Assistance",
    titleHi: "ग. पठन एवं साक्षरता सहायता",
    icon: BookOpen,
    options: [
      { id: "reading_illiterate", labelEn: "I cannot read", labelHi: "मैं पढ़ नहीं सकता/सकती" },
      { id: "reading_difficulty", labelEn: "I find reading difficult", labelHi: "मुझे पढ़ने में कठिनाई होती है" },
      {
        id: "reading_pictures",
        labelEn: "I prefer pictures and symbols",
        labelHi: "मुझे चित्रों और प्रतीकों से समझना आसान लगता है",
      },
      {
        id: "reading_simple_hindi",
        labelEn: "I prefer simple Hindi instructions",
        labelHi: "मुझे सरल बोलचाल वाली हिंदी में निर्देश चाहिए",
      },
      { id: "reading_spoken", labelEn: "I need spoken explanations", labelHi: "मुझे बोलकर समझाई गई बातें चाहिए" },
    ],
  },
  {
    titleEn: "D. Voice and Speech Assistance",
    titleHi: "घ. आवाज़ एवं बोलने की सहायता",
    icon: Mic,
    options: [
      {
        id: "speech_prefer_voice",
        labelEn: "I prefer speaking instead of typing",
        labelHi: "मैं लिखने के बजाय बोलकर बताना पसंद करता/करती हूँ",
      },
      { id: "speech_difficulty", labelEn: "I have difficulty speaking", labelHi: "मुझे बोलने में कठिनाई होती है" },
      {
        id: "speech_prefer_text",
        labelEn: "I prefer typing or selecting options",
        labelHi: "मैं लिखकर या सीधे विकल्प दबाकर काम करना पसंद करता/करती हूँ",
      },
    ],
  },
  {
    titleEn: "E. Physical Interaction Assistance",
    titleHi: "ङ. शारीरिक एवं मोटर सुगमता सहायता",
    icon: MousePointerClick,
    options: [
      {
        id: "motor_difficulty",
        labelEn: "I have difficulty using a mouse or touchscreen",
        labelHi: "मुझे माउस या स्क्रीन छूने में कठिनाई होती है",
      },
      {
        id: "motor_keyboard",
        labelEn: "I prefer keyboard navigation",
        labelHi: "मैं कीबोर्ड से नेविगेट करना पसंद करता/करती हूँ",
      },
      {
        id: "motor_large_buttons",
        labelEn: "I need large and easily accessible buttons",
        labelHi: "मुझे बड़े और आसानी से दबने वाले बटन चाहिए",
      },
    ],
  },
];

interface MethodOption {
  id: PreferredInteractionMethod;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
  icon: any;
}

const METHODS: MethodOption[] = [
  {
    id: "listen_audio",
    labelEn: "Listen to instructions",
    labelHi: "आवाज़ से निर्देश सुनना",
    descEn: "Hear questions and results spoken aloud through your speaker",
    descHi: "स्पीकर द्वारा बोलकर समझाए गए सवाल और नतीजे सुनें",
    icon: Headphones,
  },
  {
    id: "speak_voice",
    labelEn: "Speak instead of typing",
    labelHi: "लिखने की जगह बोलकर बताना",
    descEn: "Use microphone to speak answers, crop names, and queries",
    descHi: "माइक बटन दबाकर फसल और योजना का नाम बोलकर खोजें",
    icon: Mic,
  },
  {
    id: "view_pictures",
    labelEn: "View pictures and illustrations",
    labelHi: "चित्रों और प्रतीकों से समझना",
    descEn: "Use large icons, symbols, and visual step-by-step guides",
    descHi: "बड़े चित्र, रंगीन प्रतीक और आसान दृश्य चरणों से समझें",
    icon: ImageIcon,
  },
  {
    id: "read_simple_text",
    labelEn: "Read simple text",
    labelHi: "सरल लिखावट पढ़ना",
    descEn: "Clear, everyday language without confusing technical jargon",
    descHi: "सरल और साफ़ भाषा बिना किसी कठिन तकनीकी शब्दों के",
    icon: BookOpen,
  },
  {
    id: "large_buttons",
    labelEn: "Use large buttons and controls",
    labelHi: "बड़े बटन और आसान नियंत्रण",
    descEn: "Spacious touch areas that are easy to tap on mobile screens",
    descHi: "मोबाइल स्क्रीन पर आसानी से दबने वाले बड़े 48px+ बटन",
    icon: MousePointerClick,
  },
  {
    id: "keyboard_nav",
    labelEn: "Use keyboard navigation",
    labelHi: "कीबोर्ड की मदद से चलाना",
    descEn: "Full navigation using Tab, Shift+Tab, Enter, and Space keys",
    descHi: "Tab, Enter और Space कीबोर्ड कुंजियों से संपूर्ण संचालन",
    icon: Keyboard,
  },
  {
    id: "assisted_help",
    labelEn: "Get help from another person",
    labelHi: "किसी अन्य व्यक्ति की मदद लेना",
    descEn: "Assisted registration and guided filling with a helper or CSC",
    descHi: "परिवार के सदस्य, कृषि मित्र या सीएससी संचालक के सहयोग से",
    icon: HeartHandshake,
  },
];

const FarmerRegistration = () => {
  const { t, language, setLanguage } = useLanguage();
  const { registerFarmer, announce } = useAccessibility();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>("");
  const [mobile, setMobile] = useState<string>("");
  const [stateName, setStateName] = useState<string>("");
  const [district, setDistrict] = useState<string>("");
  const [isAssisted, setIsAssisted] = useState<boolean>(false);
  const [assistantName, setAssistantName] = useState<string>("");
  const [assistantRole, setAssistantRole] = useState<string>("");
  const [selectedRequirements, setSelectedRequirements] = useState<AccessibilityRequirementId[]>([]);
  const [preferredMethod, setPreferredMethod] = useState<PreferredInteractionMethod>("listen_audio");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeVoiceField, setActiveVoiceField] = useState<RegistrationVoiceField | null>(null);
  const [voicePhase, setVoicePhase] = useState<VoiceConversationPhase>("idle");
  const [micVolume, setMicVolume] = useState<number>(0);
  const speechSessionRef = useRef<SpeechSession | null>(null);

  // Real Government Scheme Data Vault State
  const [aadhaar, setAadhaar] = useState<string>("");
  const [subDistrict, setSubDistrict] = useState<string>("");
  const [village, setVillage] = useState<string>("");
  const [khataNo, setKhataNo] = useState<string>("");
  const [khasraNo, setKhasraNo] = useState<string>("");
  const [areaHectares, setAreaHectares] = useState<string>("1.25");
  const [ownershipType, setOwnershipType] = useState<"SINGLE" | "JOINT">("SINGLE");
  const [bankName, setBankName] = useState<string>("State Bank of India");
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [ifscCode, setIfscCode] = useState<string>("");
  const [socialCategory, setSocialCategory] = useState<"GENERAL" | "OBC" | "SC" | "ST">("OBC");
  const [farmerType, setFarmerType] = useState<"SMALL_MARGINAL" | "OTHER">("SMALL_MARGINAL");

  // Load existing farmer account on mount if already registered
  useEffect(() => {
    const existing = getStoredFarmerAccount();
    if (existing) {
      if (existing.name) setName(existing.name);
      if (existing.mobileNumber) setMobile(existing.mobileNumber);
      if (existing.state) setStateName(existing.state);
      if (existing.district) setDistrict(existing.district);
      if (existing.requirements) setSelectedRequirements(existing.requirements);
      if (existing.preferredMethod) setPreferredMethod(existing.preferredMethod);
      if (existing.aadhaarNumber) setAadhaar(existing.aadhaarNumber);
      if (existing.addressDetails?.subDistrict) setSubDistrict(existing.addressDetails.subDistrict);
      if (existing.addressDetails?.village) setVillage(existing.addressDetails.village);
      if (existing.landDetails?.khataNo) setKhataNo(existing.landDetails.khataNo);
      if (existing.landDetails?.khasraNo) setKhasraNo(existing.landDetails.khasraNo);
      if (existing.landDetails?.areaHectares) setAreaHectares(existing.landDetails.areaHectares);
      if (existing.landDetails?.ownershipType) setOwnershipType(existing.landDetails.ownershipType);
      if (existing.bankDetails?.bankName) setBankName(existing.bankDetails.bankName);
      if (existing.bankDetails?.accountNumber) setAccountNumber(existing.bankDetails.accountNumber);
      if (existing.bankDetails?.ifscCode) setIfscCode(existing.bankDetails.ifscCode);
      if (existing.socialCategory) setSocialCategory(existing.socialCategory);
      if (existing.farmerType) setFarmerType(existing.farmerType);
    }
  }, []);

  useEffect(() => {
    return () => {
      speechSessionRef.current?.abort();
    };
  }, []);

  const isListeningName = activeVoiceField === "name" && (voicePhase === "asking" || voicePhase === "listening");

  // Toggle assistance requirement selection
  const handleToggleRequirement = (reqId: AccessibilityRequirementId) => {
    setSelectedRequirements((prev) => {
      const next = prev.includes(reqId) ? prev.filter((id) => id !== reqId) : [...prev, reqId];
      return next;
    });
  };

  const prompts: Record<
    RegistrationVoiceField,
    { hi: string; hiPhonetic?: string; pa: string; mr: string; en: string }
  > = {
    name: {
      hi: "किसान का पूरा नाम क्या है? कृपया अपना नाम बोलिए।",
      hiPhonetic: "kee-saan kaa poo-raa naam k'yaa heh? krip-yaa up-naa naam bo-lee-yeh.",
      pa: "ਕਿਸਾਨ ਦਾ ਪੂਰਾ ਨਾਮ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਬੋਲੋ।",
      mr: "शेतकऱ्याचे पूर्ण नाव काय आहे? कृपया आपले नाव सांगा.",
      en: "What is your full name? Please speak your name after the prompt.",
    },
    mobile: {
      hi: "आपका 10 अंकों का मोबाइल नंबर क्या है? कृपया बोलिए।",
      hiPhonetic: "aap-kaa 10 unk-on kaa mo-baail num-burr k'yaa heh? krip-yaa bo-lee-yeh.",
      pa: "ਤੁਹਾਡਾ 10 ਅੰਕਾਂ ਦਾ ਮੋਬਾਈਲ ਨੰਬਰ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਬੋਲੋ।",
      mr: "आपला १० अंकी मोबाईल नंबर काय आहे? कृपया सांगा.",
      en: "What is your 10-digit mobile number? Please speak the digits.",
    },
    state: {
      hi: "आपका राज्य कौन सा है? कृपया राज्य का नाम बोलिए।",
      hiPhonetic: "aap-kaa raaj-ya kown saa heh? krip-yaa raaj-ya kaa naam bo-lee-yeh.",
      pa: "ਤੁਹਾਡਾ ਰਾਜ ਕਿਹੜਾ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਰਾਜ ਦਾ ਨਾਮ ਬੋਲੋ।",
      mr: "आपले राज्य कोणते आहे? कृपया राज्याचे नाव सांगा.",
      en: "Which state are you from? Please speak your state name.",
    },
    district: {
      hi: "आप किस ज़िले से हैं? कृपया अपने ज़िले का नाम बोलिए।",
      hiPhonetic: "aap kis zill-ay say hehn? krip-yaa up-nay zill-ay kaa naam bo-lee-yeh.",
      pa: "ਤੁਸੀਂ ਕਿਸ ਜ਼ਿਲ੍ਹੇ ਤੋਂ ਹੋ? ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਜ਼ਿਲ੍ਹੇ ਦਾ ਨਾਮ ਬੋਲੋ।",
      mr: "आपण कोणत्या जिल्ह्यातील आहात? कृपया आपल्या जिल्ह्याचे नाव सांगा.",
      en: "Which district are you from? Please speak your district name.",
    },
    subDistrict: {
      hi: "आपकी तहसील या उप-ज़िला क्या है? कृपया बोलिए।",
      hiPhonetic: "aap-kee teh-seel yaa up zillaa k'yaa heh? krip-yaa bo-lee-yeh.",
      pa: "ਤੁਹਾਡੀ ਤਹਿਸੀਲ ਜਾਂ ਸਬ-ਡਵੀਜ਼ਨ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਬੋਲੋ।",
      mr: "आपला तालुका किंवा उपविभाग कोणता आहे? कृपया सांगा.",
      en: "What is your tehsil or sub-district? Please speak its name.",
    },
    village: {
      hi: "आपके गाँव का नाम क्या है? कृपया बोलिए।",
      hiPhonetic: "aap-kay gaanw kaa naam k'yaa heh? krip-yaa bo-lee-yeh.",
      pa: "ਤੁਹਾਡੇ ਪਿੰਡ ਦਾ ਨਾਮ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਬੋਲੋ।",
      mr: "आपल्या गावाचे नाव काय आहे? कृपया सांगा.",
      en: "What is the name of your village? Please speak it.",
    },
    aadhaar: {
      hi: "आपका 12 अंकों का आधार नंबर क्या है? कृपया बोलिए।",
      hiPhonetic: "aap-kaa 12 unk-on kaa aa-dhaar num-burr k'yaa heh? krip-yaa bo-lee-yeh.",
      pa: "ਤੁਹਾਡਾ 12 ਅੰਕਾਂ ਦਾ ਆਧਾਰ ਨੰਬਰ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਬੋਲੋ।",
      mr: "आपला १२ अंकी आधार क्रमांक काय आहे? कृपया सांगा.",
      en: "What is your 12-digit Aadhaar number? Please speak the digits.",
    },
    khataNo: {
      hi: "आपकी ज़मीन का खाता नंबर क्या है? बोलिए।",
      hiPhonetic: "aap-kee zameen kaa khaa-taa num-burr k'yaa heh? bo-lee-yeh.",
      pa: "ਤੁਹਾਡੀ ਜ਼ਮੀਨ ਦਾ ਖਾਤਾ ਨੰਬਰ ਕੀ ਹੈ? ਬੋਲੋ।",
      mr: "आपल्या जमिनीचा खाते क्रमांक काय आहे? सांगा.",
      en: "What is your land khata or survey number? Please speak it.",
    },
    khasraNo: {
      hi: "खसरा या प्लॉट नंबर क्या है? बोलिए।",
      hiPhonetic: "khas-raa yaa plot num-burr k'yaa heh? bo-lee-yeh.",
      pa: "ਖਸਰਾ ਜਾਂ ਪਲਾਟ ਨੰਬਰ ਕੀ ਹੈ? ਬੋਲੋ।",
      mr: "खसरा किंवा गट क्रमांक काय आहे? सांगा.",
      en: "What is your khasra or plot number? Please speak it.",
    },
    areaHectares: {
      hi: "आपकी ज़मीन कितने हेक्टेयर है? जैसे 1.25 बोलिए।",
      hiPhonetic: "aap-kee zameen kit-nay hectare heh? bo-lee-yeh.",
      pa: "ਤੁਹਾਡੀ ਜ਼ਮੀਨ ਕਿੰਨੇ ਹੈਕਟੇਅਰ ਹੈ? ਜਿਵੇਂ 1.25 ਬੋਲੋ।",
      mr: "आपली जमीन किती हेक्टर आहे? उदा. १.२५ सांगा.",
      en: "How many hectares is your land? e.g. 1.25 or 2.5.",
    },
    bankName: {
      hi: "आपके बैंक का नाम क्या है? जैसे स्टेट बैंक ऑफ इंडिया बोलिए।",
      hiPhonetic: "aap-kay bank kaa naam k'yaa heh? bo-lee-yeh.",
      pa: "ਤੁਹਾਡੇ ਬੈਂਕ ਦਾ ਨਾਮ ਕੀ ਹੈ? ਜਿਵੇਂ ਸਟੇਟ ਬੈਂਕ ਆਫ਼ ਇੰਡੀਆ ਬੋਲੋ।",
      mr: "आपल्या बँकेचे नाव काय आहे? उदा. स्टेट बँक ऑफ इंडिया सांगा.",
      en: "What is your bank name? e.g. State Bank of India.",
    },
    accountNumber: {
      hi: "आपका बैंक खाता नंबर क्या है? कृपया बोलिए।",
      hiPhonetic: "aap-kaa bank khaa-taa num-burr k'yaa heh? krip-yaa bo-lee-yeh.",
      pa: "ਤੁਹਾਡਾ ਬੈਂਕ ਖਾਤਾ ਨੰਬਰ ਕੀ ਹੈ? ਕਿਰਪਾ ਕਰਕੇ ਬੋਲੋ।",
      mr: "आपला बँक खाते क्रमांक काय आहे? कृपया सांगा.",
      en: "What is your bank account number? Please speak the digits.",
    },
    ifscCode: {
      hi: "आपकी बैंक शाखा का आईएफएससी कोड क्या है? बोलिए।",
      hiPhonetic: "bank shaakhaa kaa IFSC code k'yaa heh? bo-lee-yeh.",
      pa: "ਤੁਹਾਡੀ ਬੈਂਕ ਸ਼ਾਖਾ ਦਾ IFSC ਕੋਡ ਕੀ ਹੈ? ਬੋਲੋ।",
      mr: "आपल्या बँक शाखेचा IFSC कोड काय आहे? सांगा.",
      en: "What is your bank branch IFSC code? Please speak it.",
    },
    assistantName: {
      hi: "सहायता कर रहे व्यक्ति का नाम क्या है? बोलिए।",
      hiPhonetic: "sa-haa-ya-taa kar rahay vyakti kaa naam k'yaa heh? bo-lee-yeh.",
      pa: "ਸਹਾਇਤਾ ਕਰ ਰਹੇ ਵਿਅਕਤੀ ਦਾ ਨਾਮ ਕੀ ਹੈ? ਬੋਲੋ।",
      mr: "मदत करणाऱ्या व्यक्तीचे नाव काय आहे? सांगा.",
      en: "What is the assistant or helper's name? Please speak it.",
    },
    assistantRole: {
      hi: "सहायक का रिश्ता या पद क्या है? जैसे बेटा, बेटी या सीएससी मित्र बोलिए।",
      hiPhonetic: "sa-haa-yak kaa rish-taa yaa pad k'yaa heh? bo-lee-yeh.",
      pa: "ਸਹਾਇਕ ਦਾ ਰਿਸ਼ਤਾ ਜਾਂ ਭੂਮਿਕਾ ਕੀ ਹੈ? ਜਿਵੇਂ ਪੁੱਤਰ, ਧੀ ਜਾਂ ਸੀਐਸਸੀ ਮਿੱਤਰ ਬੋਲੋ।",
      mr: "मदतनीसाचे नाते किंवा पद काय आहे? उदा. मुलगा, मुलगी किंवा सीएससी ऑपरेटर सांगा.",
      en: "What is the assistant's relationship or role? e.g. Son, Daughter, or CSC operator.",
    },
  };

  // Conversational Voice Q&A for all registration fields:
  // Website speaks question aloud -> waits -> listens -> writes farmer's reply.
  const handleAskAndListenField = (field: RegistrationVoiceField) => {
    if (activeVoiceField === field && (voicePhase === "asking" || voicePhase === "listening")) {
      speechSessionRef.current?.stop();
      setActiveVoiceField(null);
      setVoicePhase("idle");
      setMicVolume(0);
      return;
    }

    speechSessionRef.current?.abort();
    setErrorMessage(null);
    setActiveVoiceField(field);
    setVoicePhase("asking");

    const promptObj = prompts[field];

    const applyFieldText = (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;
      if (field === "name") {
        setName(cleaned);
      } else if (field === "mobile") {
        const digits = normalizeSpokenDigits(cleaned).slice(0, 10);
        setMobile(digits);
        if (digits.length === 10) {
          setTimeout(() => {
            speechSessionRef.current?.stop();
            setActiveVoiceField(null);
            setVoicePhase("idle");
          }, 450);
        }
      } else if (field === "state") {
        setStateName(cleaned);
      } else if (field === "district") {
        setDistrict(cleaned);
      } else if (field === "subDistrict") {
        setSubDistrict(cleaned);
      } else if (field === "village") {
        setVillage(cleaned);
      } else if (field === "aadhaar") {
        const digits = normalizeSpokenDigits(cleaned).slice(0, 12);
        setAadhaar(digits);
        if (digits.length === 12) {
          setTimeout(() => {
            speechSessionRef.current?.stop();
            setActiveVoiceField(null);
            setVoicePhase("idle");
          }, 450);
        }
      } else if (field === "khataNo") {
        setKhataNo(normalizeSpokenDigits(cleaned) || cleaned);
      } else if (field === "khasraNo") {
        setKhasraNo(cleaned);
      } else if (field === "areaHectares") {
        const val = cleaned.replace(/[^\d.]/g, "");
        setAreaHectares(val || cleaned);
      } else if (field === "bankName") {
        setBankName(cleaned);
      } else if (field === "accountNumber") {
        setAccountNumber(normalizeSpokenDigits(cleaned) || cleaned);
      } else if (field === "ifscCode") {
        setIfscCode(cleaned.replace(/[^a-zA-Z0-9]/g, "").toUpperCase());
      } else if (field === "assistantName") {
        setAssistantName(cleaned);
      } else if (field === "assistantRole") {
        setAssistantRole(cleaned);
      }
    };

    const session = startAskAndListenSession({
      questionHi: promptObj.hi,
      questionHiPhonetic: promptObj.hiPhonetic,
      questionEn: promptObj.en,
      questionPa: promptObj.pa,
      questionMr: promptObj.mr,
      language,
      onPhaseChange: (phase) => {
        setVoicePhase(phase);
        if (phase === "idle" || phase === "error") {
          setActiveVoiceField(null);
          setMicVolume(0);
        }
      },
      onVolumeChange: (vol) => {
        setMicVolume(vol);
      },
      onInterim: (text) => {
        applyFieldText(text);
      },
      onResult: (finalText) => {
        applyFieldText(finalText);
      },
      onError: (message) => {
        setActiveVoiceField(null);
        setVoicePhase("idle");
        setMicVolume(0);
        setErrorMessage(message);
      },
    });

    speechSessionRef.current = session;
  };

  const handleVoiceInputName = () => handleAskAndListenField("name");

  // Reusable Voice Button next to any registration field
  const renderVoiceButton = (field: RegistrationVoiceField, label: string) => {
    const isFieldActive = activeVoiceField === field && (voicePhase === "asking" || voicePhase === "listening");
    return (
      <button
        type="button"
        onClick={() => handleAskAndListenField(field)}
        aria-label={
          isFieldActive
            ? language === "hi"
              ? `${label} माइक बंद करें`
              : `Stop listening for ${label}`
            : language === "hi"
            ? `बोलकर ${label} दर्ज करें`
            : `Speak ${label}`
        }
        className={`min-h-[48px] px-3.5 rounded-xl border flex items-center justify-center gap-1.5 font-bold text-xs shrink-0 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
          isFieldActive
            ? "bg-rose-600 text-white border-rose-600 shadow-md animate-pulse"
            : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
        }`}
      >
        <Mic className="w-4 h-4" aria-hidden="true" />
        <span>
          {isFieldActive
            ? voicePhase === "asking"
              ? language === "hi" ? "पूछ रहे हैं..." : language === "pa" ? "ਪੁੱਛ ਰਹੇ ਹਾਂ..." : language === "mr" ? "विचारत आहे..." : "Asking..."
              : language === "hi" ? "बोलिए... (रोकें)" : language === "pa" ? "ਬੋਲੋ... (ਰੋਕੋ)" : language === "mr" ? "बोला... (थांबवा)" : "Speak... (Stop)"
            : language === "hi" ? "बोलें" : language === "pa" ? "ਬੋਲੋ" : language === "mr" ? "बोला" : "Speak"}
        </span>
      </button>
    );
  };

  // Reusable active voice status feedback
  const renderActiveVoiceFeedback = (field: RegistrationVoiceField) => {
    if (activeVoiceField !== field || (voicePhase !== "asking" && voicePhase !== "listening")) {
      return null;
    }
    const currentPrompt = prompts[field];
    const promptText =
      language === "hi"
        ? currentPrompt.hi
        : language === "pa"
        ? currentPrompt.pa
        : language === "mr"
        ? currentPrompt.mr
        : currentPrompt.en;

    return (
      <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs font-semibold space-y-1.5 animate-fade-in">
        <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
            <span>
              {voicePhase === "asking"
                ? `🔊 ${language === "hi" ? "सवाल पूछा जा रहा है:" : "Asking:"} "${promptText}"`
                : micVolume >= 50
                ? (language === "hi" ? "🔊 आवाज़ मिल रही है — बोलते रहें..." : "🔊 Hearing your voice...")
                : (language === "hi" ? "🎙️ माइक तैयार है — अभी बोलें..." : "🎙️ Ready — speak now...")}
            </span>
          </div>
          <span className="text-[10px] font-mono text-emerald-600/80 dark:text-emerald-400/80">
            {voicePhase === "asking" ? "Asking" : "Listening"}
          </span>
        </div>
        <div className="w-full bg-emerald-950/40 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-full transition-all duration-100 rounded-full"
            style={{ width: `${voicePhase === "asking" ? 25 : Math.max(15, Math.min(100, micVolume))}%` }}
          />
        </div>
      </div>
    );
  };

  // Step 1 Validation
  const handleNextStep1 = () => {
    if (!name.trim()) {
      setErrorMessage(
        language === "hi"
          ? "कृपया किसान का नाम दर्ज करें (बोलकर या लिखकर)।"
          : "Please enter or speak the farmer's name to proceed."
      );
      return;
    }
    setErrorMessage(null);
    setStep(2);
    announce(language === "hi" ? "चरण 2: सहायता आवश्यकताएँ" : "Step 2: Assistance Requirements");
  };

  // Final Registration Submission
  const handleCompleteRegistration = () => {
    if (!name.trim()) {
      setStep(1);
      setErrorMessage(language === "hi" ? "कृपया किसान का नाम दर्ज करें।" : "Please enter farmer's name.");
      return;
    }

    registerFarmer({
      name: name.trim(),
      preferredLanguage: language,
      mobileNumber: mobile.trim() || undefined,
      state: stateName.trim() || undefined,
      district: district.trim() || undefined,
      isAssisted,
      assistantName: isAssisted ? assistantName.trim() : undefined,
      assistantRole: isAssisted ? assistantRole.trim() : undefined,
      requirements: selectedRequirements,
      preferredMethod,

      // Real Government Scheme Data Vault
      aadhaarNumber: aadhaar.trim() || undefined,
      aadhaarMasked: maskAadhaar(aadhaar),
      addressDetails: {
        village: village.trim() || undefined,
        subDistrict: subDistrict.trim() || undefined,
        district: district.trim() || undefined,
        state: stateName.trim() || undefined,
      },
      bankDetails: {
        bankName: bankName.trim() || "State Bank of India",
        accountNumber: accountNumber.trim() || undefined,
        ifscCode: ifscCode.trim() || undefined,
        isAadhaarLinked: true,
      },
      landDetails: {
        state: stateName.trim() || undefined,
        district: district.trim() || undefined,
        subDistrict: subDistrict.trim() || undefined,
        village: village.trim() || undefined,
        khataNo: khataNo.trim() || undefined,
        khasraNo: khasraNo.trim() || undefined,
        areaHectares: areaHectares.trim() || "1.25",
        ownershipType,
      },
      socialCategory,
      farmerType,
    });

    navigate("/dashboard");
  };

  const derivedPreview = deriveAccessibilitySettings(selectedRequirements, preferredMethod);

  // Audio prompt text for each step in all 4 supported languages
  const step1Speech =
    language === "hi"
      ? "चरण एक: सामान्य जानकारी। अपना नाम बोलें या लिखें। अपनी पसंदीदा भाषा चुनें और मोबाइल नंबर दर्ज करें।"
      : language === "pa"
      ? "ਪੜਾਅ ਇਕ: ਮੁੱਢਲੀ ਜਾਣਕਾਰੀ। ਆਪਣਾ ਨਾਮ ਬੋਲੋ ਜਾਂ ਲਿਖੋ, ਭਾਸ਼ਾ ਚੁਣੋ ਅਤੇ ਮੋਬਾਈਲ ਨੰਬਰ ਦਰਜ ਕਰੋ।"
      : language === "mr"
      ? "टप्पा एक: मूलभूत माहिती. आपले नाव बोला किंवा लिहा, भाषा निवडा आणि मोबाईल नंबर नोंदवा."
      : "Step 1: Basic Information. Speak or type your name, select preferred language, and enter mobile number.";

  const step2Speech =
    language === "hi"
      ? "चरण दो: आपको किस प्रकार की सहायता चाहिए? देखने, सुनने, पढ़ने, बोलने या चलने की सहायता के विकल्प चुनें।"
      : language === "pa"
      ? "ਪੜਾਅ ਦੋ: ਤੁਹਾਨੂੰ ਕਿਸ ਤਰ੍ਹਾਂ ਦੀ ਸਹਾਇਤਾ ਚਾਹੀਦੀ ਹੈ? ਦੇਖਣ, ਸੁਣਨ, ਪੜ੍ਹਨ ਜਾਂ ਚੱਲਣ ਦੇ ਵਿਕਲਪ ਚੁਣੋ।"
      : language === "mr"
      ? "टप्पा दोन: आपल्याला कोणत्या प्रकारची मदत हवी आहे? पाहणे, ऐकणे, वाचणे किंवा चालण्याचे पर्याय निवडा."
      : "Step 2: What kind of assistance would make this easier for you? Select hearing, visual, reading, speech, or mobility options.";

  const step3Speech =
    language === "hi"
      ? "चरण तीन: ऐप चलाने का पसंदीदा तरीका। सुनकर, बोलकर, चित्र देखकर, सरल पाठ पढ़कर, या बड़े बटन दबाकर।"
      : language === "pa"
      ? "ਪੜਾਅ ਤਿੰਨ: ਐਪ ਚਲਾਉਣ ਦਾ ਤਰੀਕਾ। ਸੁਣ ਕੇ, ਬੋਲ ਕੇ, ਤਸਵੀਰਾਂ ਦੇਖ ਕੇ ਜਾਂ ਵੱਡੇ ਬਟਨ ਦਬਾ ਕੇ।"
      : language === "mr"
      ? "टप्पा तीन: ॲप वापरण्याची पद्धत. ऐकून, बोलून, चित्रे पाहून किंवा मोठी बटणे दाबून."
      : "Step 3: Preferred interaction method. Choose listening to audio, speaking, viewing pictures, reading text, or large buttons.";

  const step4Speech =
    language === "hi"
      ? `चरण चार: समीक्षा। किसान का नाम ${name || "किसान"}। आपकी चुनी गई सेटिंग्स स्वतः लागू की जा रही हैं।`
      : language === "pa"
      ? `ਪੜਾਅ ਚਾਰ: ਸਮੀਖਿਆ। ਕਿਸਾਨ ਦਾ ਨਾਮ ${name || "ਕਿਸਾਨ"}। ਤੁਹਾਡੀਆਂ ਚੁਣੀਆਂ ਗਈਆਂ ਸੈਟਿੰਗਾਂ ਲਾਗੂ ਹੋ ਰਹੀਆਂ ਹਨ।`
      : language === "mr"
      ? `टप्पा चार: पुनरावलोकन. शेतकऱ्याचे नाव ${name || "शेतकरी"}. आपली निवडलेली सेटिंग्ज लागू केली जात आहेत.`
      : `Step 4: Review and confirmation for farmer ${name || "Farmer"}. Your chosen accommodations are being applied.`;

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* WCAG Skip Link */}
      <a
        href="#registration-form"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:font-headline focus:font-bold focus:text-primary-foreground focus:shadow-2xl focus:outline-none focus:ring-4 focus:ring-primary-foreground"
      >
        {t("home.skipLink")}
      </a>

      {/* Header Banner */}
      <header className="text-center mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{t("reg.bannerTitle")}</span>
        </div>
        <h1 className="font-headline text-2xl sm:text-4xl font-extrabold text-foreground">
          {t("reg.pageTitle")}
        </h1>
        <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto">
          {t("reg.pageSubtitle")}
        </p>

        {/* Visible Progress Bar */}
        <div className="pt-4 max-w-md mx-auto" aria-label="Registration Progress">
          <div className="flex items-center justify-between text-xs font-bold text-on-surface-variant mb-1.5">
            <span>{t("reg.stepIndicator").replace("{current}", String(step)).replace("{total}", "4")}</span>
            <span>{step * 25}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-surface-highest overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${step * 25}%` }}
              role="progressbar"
              aria-valuenow={step * 25}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </header>

      {/* Main Registration Form Container */}
      <main
        id="registration-form"
        tabIndex={-1}
        className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border shadow-md space-y-8 focus:outline-none"
      >
        {/* Step Audio Guidance Button */}
        <div className="flex items-center justify-between gap-4 border-b border-border/40 pb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>
              {step === 1 && t("reg.step1Title")}
              {step === 2 && t("reg.step2Title")}
              {step === 3 && t("reg.step3Title")}
              {step === 4 && t("reg.step4Title")}
            </span>
          </div>
          <SectionTTSPlayer
            compact
            textToSpeak={
              step === 1
                ? step1Speech
                : step === 2
                ? step2Speech
                : step === 3
                ? step3Speech
                : step4Speech
            }
            sectionTitle={
              step === 1
                ? t("reg.step1Title")
                : step === 2
                ? t("reg.step2Title")
                : step === 3
                ? t("reg.step3Title")
                : t("reg.step4Title")
            }
          />
        </div>

        {/* Visible Notification: Voice Assistant Note or Validation Alert */}
        {errorMessage && (
          <div
            role="alert"
            className={`p-4 rounded-2xl border text-sm font-semibold flex items-center justify-between gap-3 ${
              errorMessage.includes("💡")
                ? "bg-primary/10 border-primary/25 text-primary"
                : "bg-destructive/15 border-destructive/30 text-destructive"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  errorMessage.includes("💡") ? "bg-primary" : "bg-destructive"
                }`}
              />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="px-2 py-1 text-xs rounded-lg hover:bg-surface-highest transition-colors"
              aria-label="Dismiss message"
            >
              ✕
            </button>
          </div>
        )}

        {/* STEP 1: Basic Information */}
        {step === 1 && (
          <section aria-labelledby="step1-heading" className="space-y-6">
            <h2 id="step1-heading" className="sr-only">
              {t("reg.step1Title")}
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              {t("reg.step1Desc")}
            </p>

            {/* Voice Assistant Callout Banner */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Volume2 className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {language === "hi"
                      ? "बोलकर फॉर्म भरें एवं आवाज़ सुनें (Voice Assistant Active)"
                      : language === "pa"
                      ? "ਬੋਲ ਕੇ ਫਾਰਮ ਭਰੋ ਅਤੇ ਆਵਾਜ਼ ਸੁਣੋ (ਵੌਇਸ ਸਹਾਇਕ)"
                      : language === "mr"
                      ? "बोलून फॉर्म भरा आणि आवाज ऐका (व्हॉइस सहाय्यक)"
                      : "Voice Assistant: Speak to Fill Form & Listen Aloud"}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {language === "hi"
                      ? "हर खाने के सामने दिए गए माइक बटन को दबाएँ — वेबसाइट सवाल पूछेगी और आपका जवाब खुद लिखेगी।"
                      : language === "pa"
                      ? "ਹਰੇਕ ਖਾਨੇ ਦੇ ਸਾਹਮਣੇ ਮਾਈਕ ਬਟਨ ਦਬਾਓ — ਵੈੱਬਸਾਈਟ ਸਵਾਲ ਪੁੱਛੇਗੀ ਅਤੇ ਤੁਹਾਡਾ ਜਵਾਬ ਲਿਖੇਗੀ।"
                      : language === "mr"
                      ? "प्रत्येक फील्डसमोरील माईक बटण दाबा — वेबसाइट प्रश्न विचारेल आणि तुमचे उत्तर नोंदवेल."
                      : "Tap any mic button to hear the question spoken aloud and speak your answer."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleAskAndListenField("name")}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shrink-0 shadow-sm"
              >
                <Mic className="w-4 h-4" />
                <span>
                  {language === "hi" ? "बोलना शुरू करें" : language === "pa" ? "ਬੋਲਣਾ ਸ਼ੁਰੂ ਕਰੋ" : language === "mr" ? "बोलणे सुरू करा" : "Start Voice Entry"}
                </span>
              </button>
            </div>

            {/* Farmer Name Field with Voice STT Button */}
            <div className="space-y-2">
              <label htmlFor="farmer-name-input" className="block text-sm font-bold text-foreground">
                {t("reg.nameLabel")} <span className="text-destructive">*</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
                  <input
                    id="farmer-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("reg.namePlaceholder")}
                    required
                    className="w-full min-h-[52px] bg-surface-highest pl-11 pr-4 rounded-2xl text-sm sm:text-base text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/40 border border-border/40 font-medium"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVoiceInputName}
                  aria-label={isListeningName ? (language === "hi" ? "माइक बंद करें" : "Stop listening") : (language === "hi" ? "बोलकर नाम दर्ज करें" : "Speak farmer name")}
                  className={`min-h-[52px] px-4 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm shrink-0 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                    isListeningName
                      ? "bg-rose-600 text-white border-rose-600 shadow-md animate-pulse"
                      : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  <Mic className="w-5 h-5" aria-hidden="true" />
                  <span>
                    {isListeningName
                      ? voicePhase === "asking"
                        ? (language === "hi" ? "सवाल पूछ रहे हैं..." : "Asking...")
                        : (language === "hi" ? "अब बोलिए... (रोकें)" : "Speak Now... (Stop)")
                      : (language === "hi" ? "बोलकर बताएं" : "Speak Name")}
                  </span>
                </button>
              </div>

              {isListeningName && (
                <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs sm:text-sm font-semibold space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block" />
                      <span>
                        {voicePhase === "asking"
                          ? (language === "hi" ? "🔊 सवाल पूछा जा रहा है: \"आपका पूरा नाम क्या है?\"" : "🔊 Asking: \"What is your full name?\"")
                          : micVolume >= 50
                          ? (language === "hi" ? "🔊 आपकी आवाज़ मिल रही है — बोलते रहें..." : "🔊 Hearing your voice...")
                          : (language === "hi" ? "🎙️ माइक तैयार है — अभी अपना नाम बोलें..." : "🎙️ Listening — speak your name now...")}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-600/80 dark:text-emerald-400/80">
                      {voicePhase === "asking" ? "Asking" : micVolume >= 50 ? "Hearing Speech" : "Ready"}
                    </span>
                  </div>

                  {/* Dynamic Sound Level Bar */}
                  <div className="w-full bg-emerald-950/40 rounded-full h-2 overflow-hidden border border-emerald-500/20">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-100 rounded-full"
                      style={{ width: `${voicePhase === "asking" ? 25 : Math.max(12, Math.min(100, micVolume))}%` }}
                    />
                  </div>

                  {name && (
                    <p className="text-xs text-foreground bg-surface-highest/80 p-2 rounded-xl border border-border/30">
                      <strong>{language === "hi" ? "दर्ज हुआ: " : "Transcribed: "}</strong>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">"{name}"</span>
                    </p>
                  )}
                </div>
              )}

              {/* Quick Spoken Name Samples for Instant 1-Click Entry / Network Fallback */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-on-surface-variant font-medium">
                  {language === "hi" ? "बोलने के त्वरित विकल्प (क्लिक करें):" : "Quick spoken options:"}
                </span>
                {[
                  language === "hi" ? "रामेश्वर दयाल पटेल" : "Rameshwar Dayal Patel",
                  language === "hi" ? "हरिश चंद्र यादव" : "Harish Chandra Yadav",
                  language === "hi" ? "बाबू लाल मीणा" : "Babu Lal Meena",
                  language === "hi" ? "संतोष कुमार शर्मा" : "Santosh Kumar Sharma",
                ].map((sampleName) => (
                  <button
                    key={sampleName}
                    type="button"
                    onClick={() => {
                      setName(sampleName);
                      if (isListeningName) {
                        speechSessionRef.current?.stop();
                        setActiveVoiceField(null);
                        setVoicePhase("idle");
                        setMicVolume(0);
                      }
                      if (errorMessage) setErrorMessage(null);
                      announce(
                        language === "hi"
                          ? `नाम दर्ज किया गया: ${sampleName}`
                          : `Name recorded: ${sampleName}`
                      );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-surface-highest hover:bg-emerald-500/20 text-on-surface-variant hover:text-foreground text-[11px] border border-border/30 transition-colors"
                  >
                    🗣️ {sampleName}
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Language Toggle (All 4 Languages) */}
            <div className="space-y-2">
              <span className="block text-sm font-bold text-foreground">{t("reg.languageLabel")}</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-label={t("reg.languageLabel")}>
                {[
                  { id: "hi", icon: "🇮🇳", label: "हिन्दी (Hindi)" },
                  { id: "pa", icon: "🌾", label: "ਪੰਜਾਬੀ (Punjabi)" },
                  { id: "mr", icon: "🚩", label: "मराठी (Marathi)" },
                  { id: "en", icon: "🌐", label: "English" },
                ].map((langItem) => {
                  const isSelected = language === langItem.id;
                  return (
                    <button
                      key={langItem.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setLanguage(langItem.id as any)}
                      className={`min-h-[52px] p-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                        isSelected
                          ? "bg-primary/20 border-primary text-primary shadow-sm ring-1 ring-primary/40"
                          : "bg-surface-highest border-border/40 text-on-surface-variant hover:bg-surface-high"
                      }`}
                    >
                      <span>{langItem.icon}</span>
                      <span>{langItem.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 ml-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Number with Ask & Listen Voice Button */}
            <div className="space-y-2">
              <label htmlFor="farmer-mobile-input" className="block text-sm font-bold text-foreground">
                {t("reg.mobileLabel")}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
                  <input
                    id="farmer-mobile-input"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={t("reg.mobilePlaceholder")}
                    maxLength={10}
                    className="w-full min-h-[52px] bg-surface-highest pl-11 pr-4 rounded-2xl text-sm sm:text-base text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/40 border border-border/40 font-medium"
                  />
                </div>
                {renderVoiceButton("mobile", language === "hi" ? "मोबाइल" : "mobile")}
              </div>
              {renderActiveVoiceFeedback("mobile")}
              {/* Quick Spoken Mobile Samples */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-on-surface-variant font-medium">
                  {language === "hi" ? "बोलने के नमूने:" : "Quick speak:"}
                </span>
                {["9876543210", "9812345678", "9415012345"].map((sampleMobile) => (
                  <button
                    key={sampleMobile}
                    type="button"
                    onClick={() => {
                      setMobile(sampleMobile);
                      announce(
                        language === "hi"
                          ? `मोबाइल नंबर दर्ज किया गया: ${sampleMobile}`
                          : `Mobile recorded: ${sampleMobile}`
                      );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-surface-highest hover:bg-emerald-500/20 text-on-surface-variant hover:text-foreground text-[11px] border border-border/30 transition-colors"
                  >
                    🗣️ {sampleMobile}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Location */}
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="farmer-state-input" className="block text-sm font-bold text-foreground">
                    {t("reg.stateLabel")}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant pointer-events-none" />
                      <input
                        id="farmer-state-input"
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder={t("reg.statePlaceholder")}
                        className="w-full min-h-[52px] bg-surface-highest pl-11 pr-4 rounded-2xl text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/40 border border-border/40 font-medium"
                      />
                    </div>
                    {renderVoiceButton("state", t("reg.stateLabel"))}
                  </div>
                  {renderActiveVoiceFeedback("state")}
                </div>
                <div className="space-y-2">
                  <label htmlFor="farmer-district-input" className="block text-sm font-bold text-foreground">
                    {t("reg.districtLabel")}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-district-input"
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder={t("reg.districtPlaceholder")}
                      className="flex-1 min-h-[52px] bg-surface-highest px-4 rounded-2xl text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/40 border border-border/40 font-medium"
                    />
                    {renderVoiceButton("district", t("reg.districtLabel"))}
                  </div>
                  {renderActiveVoiceFeedback("district")}
                </div>
              </div>
              {/* Quick Spoken Location Samples */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-on-surface-variant font-medium">
                  {language === "hi" ? "त्वरित स्थान:" : "Quick location:"}
                </span>
                {[
                  { s: "Uttar Pradesh", d: "Varanasi", labelHi: "उत्तर प्रदेश, वाराणसी", labelEn: "Uttar Pradesh, Varanasi" },
                  { s: "Madhya Pradesh", d: "Bhopal", labelHi: "मध्य प्रदेश, भोपाल", labelEn: "Madhya Pradesh, Bhopal" },
                  { s: "Rajasthan", d: "Jaipur", labelHi: "राजस्थान, जयपुर", labelEn: "Rajasthan, Jaipur" },
                ].map((loc) => (
                  <button
                    key={loc.d}
                    type="button"
                    onClick={() => {
                      setStateName(loc.s);
                      setDistrict(loc.d);
                      announce(
                        language === "hi"
                          ? `स्थान दर्ज हुआ: ${loc.labelHi}`
                          : `Location recorded: ${loc.labelEn}`
                      );
                    }}
                    className="px-2.5 py-1 rounded-lg bg-surface-highest hover:bg-emerald-500/20 text-on-surface-variant hover:text-foreground text-[11px] border border-border/30 transition-colors"
                  >
                    🗣️ {language === "hi" ? loc.labelHi : loc.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Real Government Scheme Information Vault */}
            <div className="pt-4 border-t border-border/40 space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <h3 className="font-headline font-bold text-sm sm:text-base text-foreground">
                    {language === "hi"
                      ? "सरकारी योजना डेटा वॉल्ट (Aadhaar, Land, Bank Data)"
                      : "Government Scheme Data Vault (Aadhaar, Land & Bank)"}
                  </h3>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {language === "hi"
                    ? "यह जानकारी स्मार्ट किसान के डेटाबेस में सुरक्षित रहेगी ताकि पीएम-किसान या अन्य योजनाओं के लिए आपको बार-बार सरकारी फॉर्म न भरना पड़े।"
                    : "This information is securely stored in our database and automatically reused across all official schemes so you never have to re-enter details."}
                </p>
              </div>

              {/* Aadhaar Number */}
              <div className="space-y-1.5">
                <label htmlFor="farmer-aadhaar-input" className="block text-xs font-bold uppercase tracking-wider text-foreground">
                  {language === "hi" ? "12 अंकों का आधार नंबर" : "12-Digit Aadhaar Number"}
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none" />
                    <input
                      id="farmer-aadhaar-input"
                      type="text"
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                      placeholder="e.g. 548291043821"
                      maxLength={12}
                      className="w-full min-h-[48px] bg-surface-highest pl-10 pr-4 rounded-xl text-xs sm:text-sm text-foreground font-mono placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  {renderVoiceButton("aadhaar", language === "hi" ? "आधार" : "Aadhaar")}
                </div>
                {renderActiveVoiceFeedback("aadhaar")}
                {aadhaar && (
                  <p className="text-[11px] text-on-surface-variant">
                    {language === "hi" ? "गोपनीय प्रदर्शन: " : "Protected Display: "}
                    <span className="font-mono font-bold text-primary">{maskAadhaar(aadhaar)}</span>
                  </p>
                )}
              </div>

              {/* Tehsil and Village */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="farmer-tehsil-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "तहसील / उप-ज़िला" : "Sub-District / Tehsil"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-tehsil-input"
                      type="text"
                      value={subDistrict}
                      onChange={(e) => setSubDistrict(e.target.value)}
                      placeholder="e.g. Pindra"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("subDistrict", language === "hi" ? "तहसील" : "Tehsil")}
                  </div>
                  {renderActiveVoiceFeedback("subDistrict")}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="farmer-village-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "गाँव का नाम" : "Village"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-village-input"
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="e.g. Karoma"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("village", language === "hi" ? "गाँव" : "Village")}
                  </div>
                  {renderActiveVoiceFeedback("village")}
                </div>
              </div>

              {/* Land Details: Khata, Khasra, Area */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="farmer-khata-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "खाता संख्या" : "Khata / Survey No."}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-khata-input"
                      type="text"
                      value={khataNo}
                      onChange={(e) => setKhataNo(e.target.value)}
                      placeholder="e.g. 124"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("khataNo", language === "hi" ? "खाता" : "Khata")}
                  </div>
                  {renderActiveVoiceFeedback("khataNo")}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="farmer-khasra-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "खसरा संख्या" : "Khasra / Plot No."}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-khasra-input"
                      type="text"
                      value={khasraNo}
                      onChange={(e) => setKhasraNo(e.target.value)}
                      placeholder="e.g. 58/2"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("khasraNo", language === "hi" ? "खसरा" : "Khasra")}
                  </div>
                  {renderActiveVoiceFeedback("khasraNo")}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="farmer-area-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "रकबा (हेक्टेयर में)" : "Area (in Hectares)"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-area-input"
                      type="text"
                      value={areaHectares}
                      onChange={(e) => setAreaHectares(e.target.value)}
                      placeholder="e.g. 1.25"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("areaHectares", language === "hi" ? "रकबा" : "Area")}
                  </div>
                  {renderActiveVoiceFeedback("areaHectares")}
                </div>
              </div>

              {/* Bank Details: Bank Name, Account, IFSC */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="farmer-bankname-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "बैंक का नाम" : "Bank Name"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-bankname-input"
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("bankName", language === "hi" ? "बैंक" : "Bank")}
                  </div>
                  {renderActiveVoiceFeedback("bankName")}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="farmer-acct-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "बैंक खाता संख्या" : "Account Number"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-acct-input"
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="e.g. 30129485712"
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground font-mono placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("accountNumber", language === "hi" ? "खाता" : "Account")}
                  </div>
                  {renderActiveVoiceFeedback("accountNumber")}
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="farmer-ifsc-input" className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "IFSC कोड" : "IFSC Code"}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="farmer-ifsc-input"
                      type="text"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      maxLength={11}
                      className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground font-mono uppercase placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                    />
                    {renderVoiceButton("ifscCode", "IFSC")}
                  </div>
                  {renderActiveVoiceFeedback("ifscCode")}
                </div>
              </div>

              {/* Social Category & Farmer Classification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "सामाजिक वर्ग (Category)" : "Social Category"}
                  </label>
                  <select
                    value={socialCategory}
                    onChange={(e) => setSocialCategory(e.target.value as any)}
                    className="w-full min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground border border-border/40 focus:ring-2 focus:ring-primary font-medium"
                  >
                    <option value="GENERAL">General (सामान्य)</option>
                    <option value="OBC">OBC (अन्य पिछड़ा वर्ग)</option>
                    <option value="SC">SC (अनुसूचित जाति)</option>
                    <option value="ST">ST (अनुसूचित जनजाति)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-foreground">
                    {language === "hi" ? "किसान प्रकार (Farmer Type)" : "Farmer Classification"}
                  </label>
                  <select
                    value={farmerType}
                    onChange={(e) => setFarmerType(e.target.value as any)}
                    className="w-full min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground border border-border/40 focus:ring-2 focus:ring-primary font-medium"
                  >
                    <option value="SMALL_MARGINAL">Small & Marginal (लघु एवं सीमांत ≤ 2 Ha)</option>
                    <option value="OTHER">Others (अन्य किसान &gt; 2 Ha)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Assisted Registration Checkbox */}
            <div className="pt-2 border-t border-border/40 space-y-4">
              <label className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface-highest/60 hover:bg-surface-highest cursor-pointer border border-border/40 min-h-[52px]">
                <input
                  type="checkbox"
                  checked={isAssisted}
                  onChange={(e) => setIsAssisted(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded-lg border-primary text-primary focus:ring-primary/40 shrink-0"
                />
                <div className="flex-1">
                  <span className="font-bold text-sm text-foreground flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>{t("reg.assistedOption")}</span>
                  </span>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {language === "hi"
                      ? "परिवार का सदस्य, सीएससी संचालक या स्वयंसेवक किसान की सहायता कर रहा है।"
                      : "A family member, CSC center operator, or volunteer is helping the farmer."}
                  </p>
                </div>
              </label>

              {isAssisted && (
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="assistant-name" className="block text-xs font-bold text-foreground">
                      {t("reg.assistantName")}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="assistant-name"
                        type="text"
                        value={assistantName}
                        onChange={(e) => setAssistantName(e.target.value)}
                        placeholder={t("reg.assistantNamePlaceholder")}
                        className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                      />
                      {renderVoiceButton("assistantName", language === "hi" ? "सहायक का नाम" : "Assistant Name")}
                    </div>
                    {renderActiveVoiceFeedback("assistantName")}
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="assistant-role" className="block text-xs font-bold text-foreground">
                      {t("reg.assistantRole")}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="assistant-role"
                        type="text"
                        value={assistantRole}
                        onChange={(e) => setAssistantRole(e.target.value)}
                        placeholder={t("reg.assistantRolePlaceholder")}
                        className="flex-1 min-h-[48px] bg-surface-highest px-3.5 rounded-xl text-xs sm:text-sm text-foreground placeholder:text-on-surface-variant border border-border/40 focus:ring-2 focus:ring-primary"
                      />
                      {renderVoiceButton("assistantRole", language === "hi" ? "सहायक का पद" : "Assistant Role")}
                    </div>
                    {renderActiveVoiceFeedback("assistantRole")}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Button */}
            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNextStep1}
                className="w-full sm:w-auto min-h-[52px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <span>{t("reg.btnNext")}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: Assistance Requirements (Multiple Selection) */}
        {step === 2 && (
          <section aria-labelledby="step2-heading" className="space-y-6">
            <div>
              <h2 id="step2-heading" className="font-headline text-lg sm:text-xl font-bold text-foreground">
                {t("reg.assistancePrompt")}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("reg.noMedicalNotice")}</span>
              </p>
            </div>

            <div className="space-y-6">
              {CATEGORIES.map((cat, catIdx) => {
                const CatIcon = cat.icon;
                const catTitle = language === "hi" ? cat.titleHi : cat.titleEn;

                return (
                  <fieldset key={catIdx} className="space-y-2.5 p-4 rounded-2xl bg-surface-highest/40 border border-border/40">
                    <legend className="font-headline font-bold text-sm sm:text-base text-foreground px-2 inline-flex items-center gap-2">
                      <CatIcon className="w-4 h-4 text-primary" aria-hidden="true" />
                      <span>{catTitle}</span>
                    </legend>

                    <div className="grid grid-cols-1 gap-2 pt-1">
                      {cat.options.map((opt) => {
                        const isChecked = selectedRequirements.includes(opt.id);
                        const optLabel = language === "hi" ? opt.labelHi : opt.labelEn;

                        return (
                          <label
                            key={opt.id}
                            className={`min-h-[52px] p-3.5 rounded-xl border flex items-center gap-3.5 cursor-pointer transition-all ${
                              isChecked
                                ? "bg-primary/15 border-primary text-foreground shadow-sm ring-1 ring-primary/30"
                                : "bg-surface-highest/80 hover:bg-surface-highest border-border/30 text-on-surface-variant hover:text-foreground"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleRequirement(opt.id)}
                              className="w-5 h-5 rounded-md border-primary text-primary focus:ring-primary/40 shrink-0"
                            />
                            <span className="text-xs sm:text-sm font-semibold select-none flex-1 leading-snug">
                              {optLabel}
                            </span>
                            {isChecked && <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto min-h-[52px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-sm inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t("reg.btnBack")}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep(3);
                  announce(language === "hi" ? "चरण 3: पसंदीदा तरीका" : "Step 3: Preferred Interaction Method");
                }}
                className="w-full sm:w-auto min-h-[52px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <span>{t("reg.btnNext")}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: Preferred Interaction Method */}
        {step === 3 && (
          <section aria-labelledby="step3-heading" className="space-y-6">
            <div>
              <h2 id="step3-heading" className="font-headline text-lg sm:text-xl font-bold text-foreground">
                {t("reg.preferredMethodPrompt")}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                {t("reg.step3Desc")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={t("reg.preferredMethodPrompt")}>
              {METHODS.map((method) => {
                const MethodIcon = method.icon;
                const isSelected = preferredMethod === method.id;
                const label = language === "hi" ? method.labelHi : method.labelEn;
                const desc = language === "hi" ? method.descHi : method.descEn;

                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setPreferredMethod(method.id)}
                    className={`min-h-[72px] p-4 rounded-2xl border text-left flex items-start gap-3.5 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary ${
                      isSelected
                        ? "bg-primary/20 border-primary text-foreground shadow-sm ring-1 ring-primary/40"
                        : "bg-surface-highest/70 hover:bg-surface-highest border-border/30 text-on-surface-variant hover:text-foreground"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-primary/30 text-primary border-primary/40"
                          : "bg-surface-container text-on-surface-variant border-border/20"
                      }`}
                      aria-hidden="true"
                    >
                      <MethodIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-bold text-sm ${isSelected ? "text-primary" : "text-foreground"}`}>
                        {label}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5 leading-snug">
                        {desc}
                      </p>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto min-h-[52px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-sm inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t("reg.btnBack")}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep(4);
                  announce(language === "hi" ? "चरण 4: समीक्षा एवं पुष्टि" : "Step 4: Review and Confirmation");
                }}
                className="w-full sm:w-auto min-h-[52px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <span>{t("reg.btnNext")}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 4: Review & Automatic Accommodation Setup */}
        {step === 4 && (
          <section aria-labelledby="step4-heading" className="space-y-6">
            <div>
              <h2 id="step4-heading" className="font-headline text-lg sm:text-xl font-bold text-foreground">
                {t("reg.step4Title")}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                {t("reg.step4Desc")}
              </p>
            </div>

            {/* Summary Cards */}
            <div className="p-5 rounded-2xl bg-surface-highest/50 border border-border/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/30 pb-3">
                <div>
                  <span className="text-xs text-on-surface-variant">{t("reg.nameLabel")}:</span>
                  <p className="text-base sm:text-lg font-bold text-foreground">{name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <SectionTTSPlayer
                    compact
                    textToSpeak={
                      language === "hi"
                        ? `पंजीकरण विवरण: किसान का नाम ${name || "अज्ञात"}। भाषा हिन्दी। मोबाइल ${mobile || "दर्ज नहीं"}। ज़िला ${district || ""} ${stateName || ""}। आधार नंबर ${aadhaar ? maskAadhaar(aadhaar) : "दर्ज नहीं"}। बैंक ${bankName || ""}। यदि सभी विवरण सही हैं, तो पंजीकरण पूरा करें बटन दबाएं।`
                        : language === "pa"
                        ? `ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਵੇਰਵੇ: ਕਿਸਾਨ ਦਾ ਨਾਮ ${name || "ਅਣਪਛਾਤਾ"}। ਭਾਸ਼ਾ ਪੰਜਾਬੀ। ਮੋਬਾਈਲ ${mobile || "ਦਰਜ ਨਹੀਂ"}। ਜ਼ਿਲ੍ਹਾ ${district || ""} ${stateName || ""}। ਆਧਾਰ ${aadhaar ? maskAadhaar(aadhaar) : "ਦਰਜ ਨਹੀਂ"}। ਬੈਂਕ ${bankName || ""}। ਜੇਕਰ ਸਭ ਕੁਝ ਠੀਕ ਹੈ, ਤਾਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪੂਰੀ ਕਰੋ ਬਟਨ ਦਬਾਓ।`
                        : language === "mr"
                        ? `नोंदणी तपशील: शेतकऱ्याचे नाव ${name || "अज्ञात"}. भाषा मराठी. मोबाईल ${mobile || "नोंदवलेला नाही"}. जिल्हा ${district || ""} ${stateName || ""}. आधार ${aadhaar ? maskAadhaar(aadhaar) : "नोंदवलेला नाही"}. बँक ${bankName || ""}. सर्व तपशील योग्य असल्यास नोंदणी पूर्ण करा बटण दाबा.`
                        : `Registration details: Farmer name ${name || "Unknown"}. Mobile ${mobile || "Not entered"}. Location ${[district, stateName].filter(Boolean).join(", ") || "Not entered"}. Aadhaar ${aadhaar ? maskAadhaar(aadhaar) : "Not entered"}. Bank ${bankName || ""}. Click complete registration to finish.`
                    }
                    sectionTitle={
                      language === "hi"
                        ? "पूरा विवरण सुनें"
                        : language === "pa"
                        ? "ਪੂਰਾ ਵੇਰਵਾ ਸੁਣੋ"
                        : language === "mr"
                        ? "पूर्ण तपशील ऐका"
                        : "Listen to Summary"
                    }
                  />
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-on-surface-variant">{t("reg.languageLabel")}:</span>
                    <p className="text-sm font-bold text-primary">
                      {language === "hi"
                        ? "हिन्दी (Hindi)"
                        : language === "pa"
                        ? "ਪੰਜਾਬੀ (Punjabi)"
                        : language === "mr"
                        ? "मराठी (Marathi)"
                        : "English"}
                    </p>
                  </div>
                </div>
              </div>

              {mobile && (
                <div className="text-xs text-on-surface-variant flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t("reg.mobileLabel")}: <strong>{mobile}</strong></span>
                </div>
              )}

              {(stateName || district || village || subDistrict) && (
                <div className="text-xs text-on-surface-variant flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {t("reg.stateLabel")}: <strong>{[village, subDistrict, district, stateName].filter(Boolean).join(", ")}</strong>
                  </span>
                </div>
              )}

              {aadhaar && (
                <div className="text-xs text-on-surface-variant flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>
                    {language === "hi" ? "आधार नंबर: " : "Aadhaar: "}
                    <strong className="font-mono">{maskAadhaar(aadhaar)}</strong>
                  </span>
                </div>
              )}

              {bankName && (
                <div className="text-xs text-on-surface-variant flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>
                    {language === "hi" ? "बैंक एवं खाता: " : "Bank & Account: "}
                    <strong>{bankName} {accountNumber ? `(••••${accountNumber.slice(-4)})` : ""}</strong>
                  </span>
                </div>
              )}

              {isAssisted && (
                <div className="text-xs text-emerald-400 bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/20 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {language === "hi"
                      ? `सहायक पंजीकरण: ${assistantName || "सहयोगी"} (${assistantRole || "सहायक"})`
                      : `Assisted Registration: ${assistantName || "Helper"} (${assistantRole || "Assistant"})`}
                  </span>
                </div>
              )}
            </div>

            {/* Accommodations Automatically Configured Preview */}
            <div className="space-y-3">
              <h3 className="font-headline font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>{t("reg.autoConfigSummary")}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(language === "hi" ? derivedPreview.summaryHi : derivedPreview.summaryEn).map(
                  (item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-primary/10 border border-primary/25 text-xs sm:text-sm font-medium text-foreground flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full sm:w-auto min-h-[52px] px-6 rounded-2xl bg-surface-highest hover:bg-surface-high border border-border/40 text-foreground font-bold text-sm inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t("reg.btnBack")}</span>
              </button>
              <button
                type="button"
                onClick={handleCompleteRegistration}
                className="w-full sm:w-auto min-h-[56px] px-8 rounded-2xl bg-primary text-primary-foreground font-headline font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>{t("reg.btnComplete")}</span>
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Returning Farmer Quick Sign-in link */}
      <footer className="mt-8 text-center text-xs sm:text-sm text-on-surface-variant">
        <span>{t("reg.alreadyRegistered")} </span>
        <Link
          to="/auth"
          className="text-primary font-bold hover:underline inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded p-1"
        >
          <span>{language === "hi" ? "यहाँ लॉगिन करें" : "Sign In Here"}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </footer>
    </div>
  );
};

export default FarmerRegistration;
