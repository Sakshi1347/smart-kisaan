/**
 * Universal Multi-Scheme Eligibility Evaluation Engine
 *
 * Allows a farmer to answer simple intuitive questions or select the documents
 * they possess, and immediately evaluates eligibility across ALL verified government
 * agriculture schemes simultaneously.
 */

export type UniversalLandOwnership = "owner" | "tenant" | "landless";
export type UniversalLandSize = "marginal_small" | "large";
export type UniversalFarmingActivity = "crops" | "horticulture" | "dairy_allied";
export type UniversalWaterSource = "yes" | "no";
export type UniversalExclusion = "none" | "has_exclusion";

export interface UniversalDocOption {
  id: string;
  nameEn: string;
  nameHi: string;
  namePa: string;
  nameMr: string;
  icon: string;
  descriptionEn: string;
  descriptionHi: string;
  descriptionPa: string;
  descriptionMr: string;
}

export const UNIVERSAL_DOCS: UniversalDocOption[] = [
  {
    id: "aadhaar",
    nameEn: "Aadhaar Card",
    nameHi: "आधार कार्ड",
    namePa: "ਆਧਾਰ ਕਾਰਡ",
    nameMr: "आधार कार्ड",
    icon: "🪪",
    descriptionEn: "Linked with active mobile number & bank account",
    descriptionHi: "सक्रिय मोबाइल नंबर और बैंक खाते से लिंक",
    descriptionPa: "ਮੋਬਾਈਲ ਨੰਬਰ ਅਤੇ ਬੈਂਕ ਖਾਤੇ ਨਾਲ ਲਿੰਕ",
    descriptionMr: "सक्रिय मोबाईल क्रमांक आणि बँक खात्याशी लिंक केलेले",
  },
  {
    id: "land_record",
    nameEn: "Land Ownership Record (7/12, Khasra, Khatauni)",
    nameHi: "ज़मीन के कागज़ (7/12, खसरा, खतौनी, जमाबंदी)",
    namePa: "ਜ਼ਮੀਨ ਦਾ ਰਿਕਾਰਡ (ਜਮ੍ਹਾਂਬੰਦੀ, ਖਸਰਾ, ਫ਼ਰਦ)",
    nameMr: "जमिनीचे कागदपत्र (७/१२ उतारा, ८-अ, फेरफार)",
    icon: "📜",
    descriptionEn: "Official revenue record showing land in your name",
    descriptionHi: "राजस्व रिकॉर्ड जिसमें आपके नाम पर ज़मीन दर्ज हो",
    descriptionPa: "ਸਰਕਾਰੀ ਰਿਕਾਰਡ ਜਿਸ ਵਿੱਚ ਤੁਹਾਡੇ ਨਾਮ 'ਤੇ ਜ਼ਮੀਨ ਦਰਜ ਹੋਵੇ",
    descriptionMr: "शासकीय महसूल दस्तऐवज ज्यावर तुमच्या नावावर जमीन नोंदणीकृत आहे",
  },
  {
    id: "bank_passbook",
    nameEn: "Bank Passbook (DBT / Aadhaar Seeded)",
    nameHi: "बैंक पासबुक (आधार से लिंक / DBT सक्रिय)",
    namePa: "ਬੈਂਕ ਪਾਸਬੁੱਕ (ਆਧਾਰ ਲਿੰਕ / DBT)",
    nameMr: "बँक पासबुक (आधार लिंक / डीबीटी सक्षम)",
    icon: "🏦",
    descriptionEn: "Bank account mapped to receive government cash transfers",
    descriptionHi: "सरकारी सहायता सीधे खाते में प्राप्त करने हेतु बैंक खाता",
    descriptionPa: "ਸਰਕਾਰੀ ਮਦਦ ਸਿੱਧੀ ਖਾਤੇ ਵਿੱਚ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਬੈਂਕ ਖਾਤਾ",
    descriptionMr: "शासकीय लाभ थेट खात्यात मिळण्यासाठी आधार जोडलेले बँक खाते",
  },
  {
    id: "sowing_cert",
    nameEn: "Crop Sowing Certificate / Girdawari",
    nameHi: "फसल बुवाई प्रमाण पत्र / गिरदावरी / स्व-घोषणा",
    namePa: "ਫ਼ਸਲ ਬਿਜਾਈ ਸਰਟੀਫਿਕੇਟ / ਗਿਰਦਾਵਰੀ",
    nameMr: "पीक पेरणी प्रमाणपत्र / ई-पीक पाहणी नोंद",
    icon: "🌾",
    descriptionEn: "Proof of crops cultivated in the current crop season",
    descriptionHi: "वर्तमान मौसम में बोई गई फसलों का प्रमाण या घोषणा पत्र",
    descriptionPa: "ਮੌਜੂਦਾ ਮੌਸਮ ਵਿੱਚ ਬੀਜੀਆਂ ਗਈਆਂ ਫ਼ਸਲਾਂ ਦਾ ਸਬੂਤ",
    descriptionMr: "चालू हंगामात पेरलेल्या पिकाचा पुरावा किंवा स्वयंघोषणा",
  },
  {
    id: "water_proof",
    nameEn: "Water Source Proof / Pump Electricity Bill",
    nameHi: "सिंचाई स्रोत प्रमाण / ट्यूबवेल बिजली बिल",
    namePa: "ਪਾਣੀ ਦੇ ਸਰੋਤ ਦਾ ਸਬੂਤ / ਪੰਪ ਬਿਜਲੀ ਬਿੱਲ",
    nameMr: "पाण्याचा खात्रीशीर स्रोत / कृषी पंप वीज बिल",
    icon: "💧",
    descriptionEn: "Proof of borewell, canal, farm pond, or electric pump",
    descriptionHi: "बोरवेल, कुआँ, नहर या कृषि पंप का प्रमाण",
    descriptionPa: "ਟਿਊਬਵੈੱਲ, ਨਹਿਰ ਜਾਂ ਖੇਤੀ ਪੰਪ ਦਾ ਸਬੂਤ",
    descriptionMr: "विहीर, बोअरवेल, कालवा किंवा शेततळ्याचा पुरावा",
  },
  {
    id: "tenancy_agreement",
    nameEn: "Tenancy / Sharecropping Agreement",
    nameHi: "बटाईनामा / काश्तकार अनुबंध पत्र",
    namePa: "ਕਾਸ਼ਤਕਾਰ ਇਕਰਾਰਨਾਮਾ / ਬਟਾਈਨਾਮਾ",
    nameMr: "भाडेकरार / बटाईदार संमतीपत्र",
    icon: "📝",
    descriptionEn: "Written agreement with landowner for tenant farming",
    descriptionHi: "भू-स्वामी के साथ खेती करने का बटाई या लीज समझौता",
    descriptionPa: "ਜ਼ਮੀਨ ਮਾਲਕ ਨਾਲ ਬਟਾਈ 'ਤੇ ਖੇਤੀ ਕਰਨ ਦਾ ਇਕਰਾਰਨਾਮਾ",
    descriptionMr: "जमीन मालकासोबत शेती करण्याचा भाडेपट्टा किंवा करार",
  },
  {
    id: "soil_sample",
    nameEn: "Soil Sample from Field Plot",
    nameHi: "खेत से मिट्टी का नमूना",
    namePa: "ਖੇਤ ਵਿੱਚੋਂ ਮਿੱਟੀ ਦਾ ਨਮੂਨਾ",
    nameMr: "शेतातील मातीचा नमुना",
    icon: "🧪",
    descriptionEn: "Soil sample collected for official laboratory fertility testing",
    descriptionHi: "प्रयोगशाला में पोषक तत्व जांच के लिए लिया गया मिट्टी का नमूना",
    descriptionPa: "ਮਿੱਟੀ ਦੀ ਪਰਖ ਲਈ ਖੇਤ ਵਿੱਚੋਂ ਲਿਆ ਗਿਆ ਨਮੂਨਾ",
    descriptionMr: "प्रयोगशाळेत तपासणीसाठी शेतातून काढलेला मातीचा नमुना",
  },
];

export interface UniversalFarmerInput {
  landOwnership?: UniversalLandOwnership;
  landSize?: UniversalLandSize;
  farmingActivity?: UniversalFarmingActivity;
  waterSource?: UniversalWaterSource;
  exclusion?: UniversalExclusion;
  documentsOwned: Record<string, boolean>;
}

export type SchemeMatchStatus = "fully_eligible" | "unlockable" | "not_eligible";

export interface UniversalSchemeResult {
  schemeId: string;
  schemeNameEn: string;
  schemeNameHi: string;
  schemeNamePa: string;
  schemeNameMr: string;
  shortCode: string;
  category: string;
  benefitHeadlineEn: string;
  benefitHeadlineHi: string;
  benefitHeadlinePa: string;
  benefitHeadlineMr: string;
  maxBenefit: string;
  officialPortalUrl: string;
  status: SchemeMatchStatus;
  matchScore: number;
  matchedCriteria: { en: string; hi: string; pa: string; mr: string }[];
  missingDocs: UniversalDocOption[];
  unmetCriteria: { en: string; hi: string; pa: string; mr: string }[];
  nextAction: { en: string; hi: string; pa: string; mr: string };
  applyUrl: string;
}

export interface UniversalEvaluationSummary {
  eligibleSchemes: UniversalSchemeResult[];
  unlockableSchemes: UniversalSchemeResult[];
  ineligibleSchemes: UniversalSchemeResult[];
  totalEvaluated: number;
}

export function evaluateUniversalSchemes(input: UniversalFarmerInput): UniversalEvaluationSummary {
  const {
    landOwnership,
    landSize = "marginal_small",
    farmingActivity = "crops",
    waterSource,
    exclusion = "none",
    documentsOwned = {},
  } = input;

  const hasAadhaar = Boolean(documentsOwned.aadhaar);
  const hasLandDoc = Boolean(documentsOwned.land_record);
  const hasBankPassbook = Boolean(documentsOwned.bank_passbook);
  const hasSowingCert = Boolean(documentsOwned.sowing_cert);
  const hasWaterProof = Boolean(documentsOwned.water_proof);
  const hasTenancyDoc = Boolean(documentsOwned.tenancy_agreement);
  const hasSoilSample = Boolean(documentsOwned.soil_sample);

  // Derived farmer situation
  const isLandOwner = landOwnership === "owner" || (hasLandDoc && landOwnership !== "tenant" && landOwnership !== "landless");
  const isTenant = landOwnership === "tenant" || hasTenancyDoc;
  const isLandless = landOwnership === "landless" && !hasLandDoc;
  const hasTaxOrGovtExclusion = exclusion === "has_exclusion";
  const hasWater = waterSource === "yes" || hasWaterProof;
  const isDairyOrAllied = farmingActivity === "dairy_allied";

  const getDoc = (id: string): UniversalDocOption => {
    return UNIVERSAL_DOCS.find((d) => d.id === id) || {
      id,
      nameEn: id,
      nameHi: id,
      namePa: id,
      nameMr: id,
      icon: "📄",
      descriptionEn: "",
      descriptionHi: "",
      descriptionPa: "",
      descriptionMr: "",
    };
  };

  const results: UniversalSchemeResult[] = [];

  // ==========================================
  // 1. PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)
  // ==========================================
  {
    const missingDocs: UniversalDocOption[] = [];
    if (!hasAadhaar) missingDocs.push(getDoc("aadhaar"));
    if (!hasLandDoc) missingDocs.push(getDoc("land_record"));
    if (!hasBankPassbook) missingDocs.push(getDoc("bank_passbook"));

    let status: SchemeMatchStatus = "fully_eligible";
    let matchScore = 100;
    const matchedCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];
    const unmetCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];

    if (hasTaxOrGovtExclusion) {
      status = "not_eligible";
      matchScore = 10;
      unmetCriteria.push({
        en: "Households with income tax payees or government employees are excluded under official guidelines.",
        hi: "आयकर भरने वाले या सरकारी नौकरी वाले परिवार नियमों के अनुसार अपात्र हैं।",
        pa: "ਇਨਕਮ ਟੈਕਸ ਭਰਨ ਵਾਲੇ ਜਾਂ ਸਰਕਾਰੀ ਮੁਲਾਜ਼ਮਾਂ ਵਾਲੇ ਪਰਿਵਾਰ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਅਯੋਗ ਹਨ।",
        mr: "आयकर भरणारे किंवा शासकीय नोकरी असलेले कुटुंबीय नियमांनुसार अपात्र आहेत.",
      });
    } else if (landOwnership === "tenant" || landOwnership === "landless") {
      status = "not_eligible";
      matchScore = 20;
      unmetCriteria.push({
        en: "PM-KISAN requires cultivable land registered in your own or family name.",
        hi: "पीएम-किसान के लिए आवेदक या परिवार के नाम पर दर्ज खेती योग्य भूमि अनिवार्य है।",
        pa: "ਪੀਐਮ-ਕਿਸਾਨ ਲਈ ਬਿਨੈਕਾਰ ਜਾਂ ਪਰਿਵਾਰ ਦੇ ਨਾਮ 'ਤੇ ਖੇਤੀਬਾੜੀ ਵਾਲੀ ਜ਼ਮੀਨ ਲਾਜ਼ਮੀ ਹੈ।",
        mr: "पीएम-किसानसाठी अर्जदाराच्या किंवा कुटुंबाच्या नावावर नोंदणीकृत शेतजमीन असणे अनिवार्य आहे.",
      });
    } else {
      matchedCriteria.push({
        en: "Cultivable agricultural landholder family",
        hi: "खेती योग्य भूमि का मालिक किसान परिवार",
        pa: "ਖੇਤੀਬਾੜੀ ਵਾਲੀ ਜ਼ਮੀਨ ਦਾ ਮਾਲਕ ਕਿਸਾਨ ਪਰਿਵਾਰ",
        mr: "शेतजमीन धारक शेतकरी कुटुंब",
      });
      matchedCriteria.push({
        en: "Free from institutional and tax exclusion categories",
        hi: "आयकर व सरकारी सेवा के अपवाद से मुक्त",
        pa: "ਇਨਕਮ ਟੈਕਸ ਅਤੇ ਸਰਕਾਰੀ ਨੌਕਰੀ ਦੇ ਅਪਵਾਦ ਤੋਂ ਮੁਕਤ",
        mr: "आयकर आणि शासकीय सेवेच्या वगळलेल्या श्रेणीतून मुक्त",
      });

      if (missingDocs.length > 0) {
        status = "unlockable";
        matchScore = 75;
      }
    }

    results.push({
      schemeId: "pm-kisan",
      schemeNameEn: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
      schemeNameHi: "पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)",
      schemeNamePa: "ਪੀਐਮ-ਕਿਸਾਨ (ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਕਿਸਾਨ ਸਨਮਾਨ ਨਿਧੀ)",
      schemeNameMr: "पीएम-किसान (प्रधानमंत्री किसान सन्मान निधी)",
      shortCode: "PM-KISAN",
      category: "Income Support",
      benefitHeadlineEn: "₹6,000 / year direct cash in 3 equal installments of ₹2,000 via DBT",
      benefitHeadlineHi: "प्रति वर्ष ₹6,000 की सीधी आर्थिक मदद (₹2,000 की 3 समान किस्तों में)",
      benefitHeadlinePa: "ਹਰ ਸਾਲ ₹6,000 ਦੀ ਸਿੱਧੀ ਵਿੱਤੀ ਸਹਾਇਤਾ (₹2,000 ਦੀਆਂ 3 ਕਿਸ਼ਤਾਂ)",
      benefitHeadlineMr: "दरवर्षी ₹६,००० थेट बँक खात्यात (₹२,००० च्या ३ हप्त्यांमध्ये)",
      maxBenefit: "₹6,000 / year",
      officialPortalUrl: "https://pmkisan.gov.in/",
      status,
      matchScore,
      matchedCriteria,
      missingDocs,
      unmetCriteria,
      nextAction: {
        en: status === "fully_eligible" ? "Ready for assisted portal registration!" : "Provide your land record or bank passbook to claim ₹6,000.",
        hi: status === "fully_eligible" ? "सहायक आवेदन के लिए पूरी तरह तैयार!" : "₹6,000 प्राप्त करने के लिए ज़मीन के कागज़ या बैंक पासबुक जोड़ें।",
        pa: status === "fully_eligible" ? "ਸਹਾਇਕ ਅਰਜ਼ੀ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਤਿਆਰ!" : "₹6,000 ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਜ਼ਮੀਨ ਦੇ ਕਾਗਜ਼ ਜਾਂ ਬੈਂਕ ਪਾਸਬੁੱਕ ਜੋੜੋ।",
        mr: status === "fully_eligible" ? "सहाय्यक अर्जासाठी पूर्णपणे तयार!" : "₹६,००० मिळवण्यासाठी जमिनीचा दाखला किंवा बँक पासबुक जोडा.",
      },
      applyUrl: "/apply/pm-kisan",
    });
  }

  // ==========================================
  // 2. PMFBY (Pradhan Mantri Fasal Bima Yojana)
  // ==========================================
  {
    const missingDocs: UniversalDocOption[] = [];
    if (!hasAadhaar) missingDocs.push(getDoc("aadhaar"));
    if (!hasBankPassbook) missingDocs.push(getDoc("bank_passbook"));
    if (isTenant) {
      if (!hasTenancyDoc) missingDocs.push(getDoc("tenancy_agreement"));
    } else {
      if (!hasLandDoc) missingDocs.push(getDoc("land_record"));
    }
    if (!hasSowingCert) missingDocs.push(getDoc("sowing_cert"));

    let status: SchemeMatchStatus = "fully_eligible";
    let matchScore = 100;
    const matchedCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];
    const unmetCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];

    if (isDairyOrAllied) {
      status = "not_eligible";
      matchScore = 25;
      unmetCriteria.push({
        en: "PMFBY covers cultivated food crops, oilseeds, and horticultural crops (not standalone dairy/animal husbandry).",
        hi: "पीएमएफबीवाई केवल बोई गई फसलों (अनाज, दलहन, तिलहन व बागवानी) के लिए है (केवल पशुपालन के लिए नहीं)।",
        pa: "ਪੀਐਮਐਫਬੀਵਾਈ ਸਿਰਫ਼ ਬੀਜੀਆਂ ਗਈਆਂ ਫ਼ਸਲਾਂ ਲਈ ਹੈ (ਸਿਰਫ਼ ਡੇਅਰੀ/ਪਸ਼ੂ ਪਾਲਣ ਲਈ ਨਹੀਂ)।",
        mr: "पीएमएफबीवाय केवळ पेरलेल्या पिकांसाठी (धान्य, डाळी, गळीत धान्ये आणि फळबागा) लागू आहे.",
      });
    } else if (isLandless && !isTenant) {
      status = "not_eligible";
      matchScore = 20;
      unmetCriteria.push({
        en: "Requires active crop cultivation as an owner cultivator or tenant/sharecropper.",
        hi: "फसल बीमा के लिए भू-स्वामी या बटाईदार के रूप में खेती करना अनिवार्य है।",
        pa: "ਫ਼ਸਲ ਬੀਮੇ ਲਈ ਜ਼ਮੀਨ ਮਾਲਕ ਜਾਂ ਕਾਸ਼ਤਕਾਰ ਵਜੋਂ ਖੇਤੀ ਕਰਨੀ ਜ਼ਰੂਰੀ ਹੈ।",
        mr: "पीक विम्यासाठी जमीन मालक किंवा बटाईदार म्हणून प्रत्यक्ष शेती करणे आवश्यक आहे.",
      });
    } else {
      matchedCriteria.push({
        en: "Active cultivator of seasonal notified crops (owner or tenant)",
        hi: "मौसमी अधिसूचित फसलों का काश्तकार किसान (मालिक या बटाईदार)",
        pa: "ਮੌਸਮੀ ਫ਼ਸਲਾਂ ਦਾ ਕਾਸ਼ਤਕਾਰ ਕਿਸਾਨ (ਮਾਲਕ ਜਾਂ ਬਟਾਈਦਾਰ)",
        mr: "हंगामी अधिसूचित पिकांचे प्रत्यक्ष शेतकरी (मालक किंवा बटाईदार)",
      });
      matchedCriteria.push({
        en: "Protected against natural drought, flood, unseasonal weather & pests",
        hi: "सूखा, बाढ़, ओलावृष्टि और कीटों से व्यापक फसल सुरक्षा",
        pa: "ਸੋਕਾ, ਹੜ੍ਹ, ਗੜੇਮਾਰੀ ਅਤੇ ਕੀੜਿਆਂ ਤੋਂ ਪੂਰੀ ਫ਼ਸਲ ਸੁਰੱਖਿਆ",
        mr: "दुष्काळ, पूर, गारपीट आणि कीडरोगांपासून संपूर्ण पीक संरक्षण",
      });

      if (missingDocs.length > 0) {
        status = "unlockable";
        matchScore = 70;
      }
    }

    results.push({
      schemeId: "pmfby",
      schemeNameEn: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
      schemeNameHi: "प्रधानमंत्री फसल बीमा योजना (पीएमएफबीवाई)",
      schemeNamePa: "ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਫ਼ਸਲ ਬੀਮਾ ਯੋਜਨਾ (ਪੀਐਮਐਫਬੀਵਾਈ)",
      schemeNameMr: "प्रधानमंत्री पीक विमा योजना (पीएमएफबीवाय)",
      shortCode: "PMFBY",
      category: "Crop Insurance",
      benefitHeadlineEn: "Comprehensive crop loss protection with only 1.5%–2% farmer premium",
      benefitHeadlineHi: "न्यूनतम 1.5%-2% प्रीमियम पर संपूर्ण प्राकृतिक आपदा फसल सुरक्षा",
      benefitHeadlinePa: "ਸਿਰਫ਼ 1.5%-2% ਪ੍ਰੀਮੀਅਮ 'ਤੇ ਕੁਦਰਤੀ ਆਫ਼ਤਾਂ ਤੋਂ ਪੂਰੀ ਫ਼ਸਲ ਸੁਰੱਖਿਆ",
      benefitHeadlineMr: "केवळ १.५% ते २% नाममात्र प्रीमियमवर नैसर्गिक आपत्तींपासून संपूर्ण पीक संरक्षण",
      maxBenefit: "Full Sum Insured per Scale of Finance",
      officialPortalUrl: "https://pmfby.gov.in/",
      status,
      matchScore,
      matchedCriteria,
      missingDocs,
      unmetCriteria,
      nextAction: {
        en: status === "fully_eligible" ? "Ready to enroll for current crop season!" : "Submit crop sowing certificate / girdawari before the seasonal cutoff.",
        hi: status === "fully_eligible" ? "वर्तमान फसल मौसम के लिए बीमा कराने को तैयार!" : "अंतिम तारीख से पहले फसल बुवाई प्रमाण पत्र / गिरदावरी जमा करें।",
        pa: status === "fully_eligible" ? "ਮੌਜੂਦਾ ਫ਼ਸਲੀ ਮੌਸਮ ਲਈ ਬੀਮਾ ਕਰਵਾਉਣ ਲਈ ਤਿਆਰ!" : "ਆਖਰੀ ਮਿਤੀ ਤੋਂ ਪਹਿਲਾਂ ਫ਼ਸਲ ਬਿਜਾਈ ਸਰਟੀਫਿਕੇਟ ਜਮ੍ਹਾਂ ਕਰੋ।",
        mr: status === "fully_eligible" ? "चालू हंगामासाठी पीक विमा काढण्यासाठी तयार!" : "अंतिम मुदतीपूर्वी पीक पेरणी दाखला किंवा ई-पीक नोंद जोडा.",
      },
      applyUrl: "/apply/pmfby",
    });
  }

  // ==========================================
  // 3. KCC (Kisan Credit Card Scheme)
  // ==========================================
  {
    const missingDocs: UniversalDocOption[] = [];
    if (!hasAadhaar) missingDocs.push(getDoc("aadhaar"));
    if (!hasBankPassbook) missingDocs.push(getDoc("bank_passbook"));
    if (!isDairyOrAllied) {
      if (isTenant && !hasTenancyDoc) missingDocs.push(getDoc("tenancy_agreement"));
      if (isLandOwner && !hasLandDoc) missingDocs.push(getDoc("land_record"));
    }

    let status: SchemeMatchStatus = "fully_eligible";
    let matchScore = 100;
    const matchedCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];
    const unmetCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];

    matchedCriteria.push({
      en: "Eligible across all farmer categories: owner, tenant, or dairy/allied farmer",
      hi: "सभी श्रेणियों के लिए सुलभ: भू-स्वामी, बटाईदार या पशुपालक/डेयरी किसान",
      pa: "ਸਾਰੇ ਕਿਸਾਨਾਂ ਲਈ ਖੁੱਲ੍ਹੀ: ਜ਼ਮੀਨ ਮਾਲਕ, ਬਟਾਈਦਾਰ ਜਾਂ ਡੇਅਰੀ/ਪਸ਼ੂ ਪਾਲਕ",
      mr: "सर्व शेतकऱ्यांसाठी खुली: जमीन मालक, भाडेतत्त्वावरील किंवा दुग्ध व्यावसायिक",
    });
    matchedCriteria.push({
      en: "Collateral-free loan up to ₹1.60 Lakh and 4% effective interest with subvention",
      hi: "₹1.60 लाख तक बिना गारंटी ऋण और समय पर भुगतान पर केवल 4% ब्याज",
      pa: "₹1.60 ਲੱਖ ਤੱਕ ਬਿਨਾਂ ਗਾਰੰਟੀ ਕਰਜ਼ਾ ਅਤੇ ਸਮੇਂ ਸਿਰ ਭੁਗਤਾਨ 'ਤੇ ਸਿਰਫ਼ 4% ਵਿਆਜ",
      mr: "₹१.६० लाखांपर्यंत विनातारण कर्ज आणि वेळेवर परतफेडीवर केवळ ४% सवलतीचे व्याज",
    });

    if (missingDocs.length > 0) {
      status = "unlockable";
      matchScore = 80;
    }

    results.push({
      schemeId: "kcc",
      schemeNameEn: "Kisan Credit Card (KCC) Scheme",
      schemeNameHi: "किसान क्रेडिट कार्ड (केसीसी) योजना",
      schemeNamePa: "ਕਿਸਾਨ ਕ੍ਰੈਡਿਟ ਕਾਰਡ (ਕੇਸੀਸੀ) ਸਕੀਮ",
      schemeNameMr: "किसान क्रेडिट कार्ड (केसीसी) योजना",
      shortCode: "KCC",
      category: "Credit & Loan",
      benefitHeadlineEn: "Concessional farm loan up to ₹3 Lakh at 4% effective interest rate",
      benefitHeadlineHi: "₹3 लाख तक का कृषि व पशुपालन ऋण केवल 4% रियायती ब्याज दर पर",
      benefitHeadlinePa: "₹3 ਲੱਖ ਤੱਕ ਦਾ ਖੇਤੀ ਅਤੇ ਡੇਅਰੀ ਕਰਜ਼ਾ ਸਿਰਫ਼ 4% ਰਿਆਇਤੀ ਵਿਆਜ 'ਤੇ",
      benefitHeadlineMr: "₹३ लाखांपर्यंत कृषी व पशुपालन कर्ज केवळ ४% सवलतीच्या व्याजदराने",
      maxBenefit: "Up to ₹3 Lakh at 4% Interest",
      officialPortalUrl: "https://myscheme.gov.in/schemes/kcc",
      status,
      matchScore,
      matchedCriteria,
      missingDocs,
      unmetCriteria,
      nextAction: {
        en: status === "fully_eligible" ? "Ready to apply for instant bank credit line!" : "Keep Aadhaar and Bank Passbook ready for instant KCC processing.",
        hi: status === "fully_eligible" ? "आसान बैंक ऋण सीमा के लिए आवेदन करने को तैयार!" : "केसीसी के लिए आधार कार्ड और बैंक पासबुक तैयार रखें।",
        pa: status === "fully_eligible" ? "ਆਸਾਨ ਬੈਂਕ ਕਰਜ਼ਾ ਲਿਮਿਟ ਲਈ ਅਰਜ਼ੀ ਦੇਣ ਲਈ ਤਿਆਰ!" : "ਕੇਸੀਸੀ ਲਈ ਆਧਾਰ ਕਾਰਡ ਅਤੇ ਬੈਂਕ ਪਾਸਬੁੱਕ ਤਿਆਰ ਰੱਖੋ।",
        mr: status === "fully_eligible" ? "सुलभ बँक कर्ज मर्यादेसाठी अर्ज करण्यास सज्ज!" : "केसीसीसाठी आधार कार्ड आणि बँक पासबुक तयार ठेवा.",
      },
      applyUrl: "/apply/kcc",
    });
  }

  // ==========================================
  // 4. Soil Health Card (SHC)
  // ==========================================
  {
    const missingDocs: UniversalDocOption[] = [];
    if (!hasAadhaar) missingDocs.push(getDoc("aadhaar"));
    if (!hasLandDoc && !hasTenancyDoc) missingDocs.push(getDoc("land_record"));
    if (!hasSoilSample) missingDocs.push(getDoc("soil_sample"));

    let status: SchemeMatchStatus = "fully_eligible";
    let matchScore = 100;
    const matchedCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];
    const unmetCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];

    if (isLandless && !isTenant) {
      status = "not_eligible";
      matchScore = 20;
      unmetCriteria.push({
        en: "Requires an agricultural farm plot to collect soil samples and provide fertilizer advisory.",
        hi: "मिट्टी परीक्षण और खाद परामर्श के लिए कृषि भूमि का होना आवश्यक है।",
        pa: "ਮਿੱਟੀ ਪਰਖ ਅਤੇ ਖਾਦ ਸਲਾਹ ਲਈ ਖੇਤੀਬਾੜੀ ਵਾਲੀ ਜ਼ਮੀਨ ਹੋਣੀ ਲਾਜ਼ਮੀ ਹੈ।",
        mr: "माती परीक्षण आणि खत शिफारसींसाठी शेतजमीन उपलब्ध असणे आवश्यक आहे.",
      });
    } else {
      matchedCriteria.push({
        en: "Cultivator of agricultural land across all states",
        hi: "कृषि भूमि का काश्तकार / किसान",
        pa: "ਖੇਤੀ ਵਾਲੀ ਜ਼ਮੀਨ ਦਾ ਕਾਸ਼ਤਕਾਰ / ਕਿਸਾਨ",
        mr: "शेतजमीन प्रत्यक्ष कसणारा शेतकरी",
      });
      matchedCriteria.push({
        en: "Free 12-parameter soil testing & customized dosage advisory",
        hi: "निःशुल्क 12-पोषक तत्व मिट्टी जांच और संतुलित खाद सिफारिश",
        pa: "ਮੁਫ਼ਤ 12 ਪੌਸ਼ਟਿਕ ਤੱਤਾਂ ਦੀ ਮਿੱਟੀ ਪਰਖ ਅਤੇ ਸੰਤੁਲਿਤ ਖਾਦ ਸਲਾਹ",
        mr: "मोफत १२ पोषक घटकांची माती तपासणी आणि संतुलित खत मात्रा",
      });

      if (missingDocs.length > 0) {
        status = "unlockable";
        matchScore = 85;
      }
    }

    results.push({
      schemeId: "soil-health-card",
      schemeNameEn: "Soil Health Card (SHC) Scheme",
      schemeNameHi: "मृदा स्वास्थ्य कार्ड योजना (सॉइल हेल्थ कार्ड)",
      schemeNamePa: "ਮਿੱਟੀ ਸਿਹਤ ਕਾਰਡ ਸਕੀਮ (ਸੋਇਲ ਹੈਲਥ ਕਾਰਡ)",
      schemeNameMr: "मृदा आरोग्य पत्रिका योजना (सॉईल हेल्थ कार्ड)",
      shortCode: "SHC",
      category: "Soil & Inputs",
      benefitHeadlineEn: "Free 12-parameter soil test and customized fertilizer dosage advisory",
      benefitHeadlineHi: "खेत की मिट्टी की मुफ़्त 12-पैरामीटर जांच और संतुलित खाद सिफारिश",
      benefitHeadlinePa: "ਖੇਤ ਦੀ ਮਿੱਟੀ ਦੀ ਮੁਫ਼ਤ 12-ਪੈਰਾਮੀਟਰ ਪਰਖ ਅਤੇ ਸੰਤੁਲਿਤ ਖਾਦ ਸਲਾਹ",
      benefitHeadlineMr: "शेतातील मातीची मोफत १२ घटकांची तपासणी आणि योग्य खतांचा सल्ला",
      maxBenefit: "Free 12-Nutrient Diagnostic Test",
      officialPortalUrl: "https://soilhealth.dac.gov.in/",
      status,
      matchScore,
      matchedCriteria,
      missingDocs,
      unmetCriteria,
      nextAction: {
        en: status === "fully_eligible" ? "Ready for soil sample submission at local KVK or Agriculture Dept!" : "Collect a field soil sample from your farm plot to get your card.",
        hi: status === "fully_eligible" ? "कृषि विज्ञान केंद्र या कृषि विभाग में मिट्टी का नमूना जमा करने को तैयार!" : "कार्ड प्राप्त करने के लिए अपने खेत से मिट्टी का एक नमूना लें।",
        pa: status === "fully_eligible" ? "ਖੇਤੀਬਾੜੀ ਵਿਭਾਗ ਜਾਂ ਕੇਵੀਕੇ ਵਿਖੇ ਮਿੱਟੀ ਦਾ ਨਮੂਨਾ ਜਮ੍ਹਾਂ ਕਰਨ ਲਈ ਤਿਆਰ!" : "ਕਾਰਡ ਲੈਣ ਲਈ ਆਪਣੇ ਖੇਤ ਵਿੱਚੋਂ ਮਿੱਟੀ ਦਾ ਨਮੂਨਾ ਲਵੋ।",
        mr: status === "fully_eligible" ? "कृषी विज्ञान केंद्र किंवा कृषी कार्यालयात मातीचा नमुना देण्यासाठी सज्ज!" : "आरोग्य पत्रिका मिळवण्यासाठी शेतातून मातीचा एक नमुना गोळा करा.",
      },
      applyUrl: "/apply/soil-health-card",
    });
  }

  // ==========================================
  // 5. PMKSY-PDMC (Per Drop More Crop - Micro Irrigation)
  // ==========================================
  {
    const missingDocs: UniversalDocOption[] = [];
    if (!hasAadhaar) missingDocs.push(getDoc("aadhaar"));
    if (!hasLandDoc) missingDocs.push(getDoc("land_record"));
    if (!hasBankPassbook) missingDocs.push(getDoc("bank_passbook"));
    if (!hasWaterProof) missingDocs.push(getDoc("water_proof"));

    let status: SchemeMatchStatus = "fully_eligible";
    let matchScore = 100;
    const matchedCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];
    const unmetCriteria: { en: string; hi: string; pa: string; mr: string }[] = [];

    if (waterSource === "no") {
      status = "not_eligible";
      matchScore = 20;
      unmetCriteria.push({
        en: "Micro-irrigation subsidy requires an assured water source (borewell, tubewell, canal, or pond).",
        hi: "ड्रिप/स्प्रिंकलर सिंचाई सब्सिडी के लिए पानी का सुनिश्चित स्रोत (बोरवेल, कुआँ, नहर) होना अनिवार्य है।",
        pa: "ਡ੍ਰਿਪ/ਸਪ੍ਰਿੰਕਲਰ ਸਬਸਿਡੀ ਲਈ ਪਾਣੀ ਦਾ ਪੱਕਾ ਸਰੋਤ (ਟਿਊਬਵੈੱਲ, ਨਹਿਰ) ਹੋਣਾ ਲਾਜ਼ਮੀ ਹੈ।",
        mr: "ठिबक किंवा तुषार सिंचन अनुदानासाठी पाण्याचा खात्रीशीर स्रोत (विहीर, बोअरवेल, कालवा) असणे आवश्यक आहे.",
      });
    } else if (landOwnership === "tenant" || landOwnership === "landless") {
      status = "not_eligible";
      matchScore = 30;
      unmetCriteria.push({
        en: "Permanent micro-irrigation installations require ownership title of agricultural land.",
        hi: "ड्रिप/स्प्रिंकलर स्थापना के लिए कृषि भूमि का स्वामित्व होना आवश्यक है।",
        pa: "ਡ੍ਰਿਪ/ਸਪ੍ਰਿੰਕਲਰ ਲਗਾਉਣ ਲਈ ਜ਼ਮੀਨ ਦੀ ਮਾਲਕੀ ਹੋਣੀ ਲਾਜ਼ਮੀ ਹੈ।",
        mr: "कायमस्वरूपी सूक्ष्म सिंचन संच बसवण्यासाठी शेतजमिनीची मालकी आवश्यक आहे.",
      });
    } else {
      matchedCriteria.push({
        en: "Agricultural landowner with an assured water source",
        hi: "सिंचाई के पक्के साधन से युक्त भूमिधारक किसान",
        pa: "ਪੱਕੇ ਸਿੰਚਾਈ ਸਾਧਨ ਵਾਲਾ ਜ਼ਮੀਨ ਮਾਲਕ ਕਿਸਾਨ",
        mr: "खात्रीशीर पाणी पुरवठा असलेला जमीनधारक शेतकरी",
      });
      matchedCriteria.push({
        en: landSize === "marginal_small"
          ? "Qualifies for highest subsidy category (up to 55% for small & marginal farmers)"
          : "Qualifies for subsidy (up to 45% for general category farmers)",
        hi: landSize === "marginal_small"
          ? "छोटे व सीमांत किसानों को अधिकतम 55% तक सरकारी सब्सिडी"
          : "सामान्य श्रेणी किसानों को 45% तक सरकारी अनुदान",
        pa: landSize === "marginal_small"
          ? "ਛੋਟੇ ਅਤੇ ਸੀਮਾਂਤ ਕਿਸਾਨਾਂ ਨੂੰ ਵੱਧ ਤੋਂ ਵੱਧ 55% ਤੱਕ ਸਰਕਾਰੀ ਸਬਸਿਡੀ"
          : "ਆਮ ਸ਼੍ਰੇਣੀ ਦੇ ਕਿਸਾਨਾਂ ਨੂੰ 45% ਤੱਕ ਸਰਕਾਰੀ ਸਬਸਿਡੀ",
        mr: landSize === "marginal_small"
          ? "अल्प व अत्यल्प भूधारक शेतकऱ्यांना कमाल ५५% पर्यंत शासकीय अनुदान"
          : "सर्वसाधारण शेतकऱ्यांना ४५% पर्यंत शासकीय अनुदान",
      });

      if (missingDocs.length > 0) {
        status = "unlockable";
        matchScore = 75;
      }
    }

    results.push({
      schemeId: "pmksy-pdmc",
      schemeNameEn: "PM Krishi Sinchayee Yojana — Per Drop More Crop (PMKSY-PDMC)",
      schemeNameHi: "प्रधानमंत्री कृषि सिंचाई योजना — प्रति बूंद अधिक फसल (पीएमकेएसवाई)",
      schemeNamePa: "ਪ੍ਰਧਾਨ ਮੰਤਰੀ ਕ੍ਰਿਸ਼ੀ ਸਿੰਚਾਈ ਯੋਜਨਾ — ਪ੍ਰਤੀ ਬੂੰਦ ਵੱਧ ਫ਼ਸਲ (ਪੀਐਮਕੇਐਸਵਾਈ)",
      schemeNameMr: "प्रधानमंत्री कृषी सिंचन योजना — प्रति थेंब अधिक पीक (पीएमकेएसवाय)",
      shortCode: "PMKSY (PDMC)",
      category: "Irrigation",
      benefitHeadlineEn: "Up to 55% government subsidy on drip and sprinkler micro-irrigation systems",
      benefitHeadlineHi: "ड्रिप और स्प्रिंकलर सूक्ष्म सिंचाई प्रणाली पर 55% तक सरकारी सब्सिडी",
      benefitHeadlinePa: "ਡ੍ਰਿਪ ਅਤੇ ਸਪ੍ਰਿੰਕਲਰ ਸਿੰਚਾਈ ਸਿਸਟਮ 'ਤੇ 55% ਤੱਕ ਸਰਕਾਰੀ ਸਬਸਿਡੀ",
      benefitHeadlineMr: "ठिबक आणि तुषार सूक्ष्म सिंचन संचावर ५५% पर्यंत शासकीय अनुदान",
      maxBenefit: "Up to 55% Subsidy",
      officialPortalUrl: "https://pmksy.gov.in/",
      status,
      matchScore,
      matchedCriteria,
      missingDocs,
      unmetCriteria,
      nextAction: {
        en: status === "fully_eligible" ? "Ready to apply for irrigation equipment subsidy!" : "Attach tubewell/water proof or electricity bill to unlock 55% subsidy.",
        hi: status === "fully_eligible" ? "सिंचाई उपकरण सब्सिडी के लिए आवेदन करने को तैयार!" : "55% सब्सिडी पाने के लिए पानी का प्रमाण या बिजली बिल जोड़ें।",
        pa: status === "fully_eligible" ? "ਸਿੰਚਾਈ ਉਪਕਰਨ ਸਬਸਿਡੀ ਲਈ ਅਰਜ਼ੀ ਦੇਣ ਲਈ ਤਿਆਰ!" : "55% ਸਬਸਿਡੀ ਲੈਣ ਲਈ ਪਾਣੀ ਦਾ ਸਬੂਤ ਜਾਂ ਬਿਜਲੀ ਬਿੱਲ ਜੋੜੋ।",
        mr: status === "fully_eligible" ? "सिंचन साहित्य अनुदानासाठी अर्ज करण्यास सज्ज!" : "५५% अनुदान मिळवण्यासाठी पाण्याचा पुरावा किंवा वीज बिल जोडा.",
      },
      applyUrl: "/apply/pmksy-pdmc",
    });
  }

  const eligibleSchemes = results.filter((r) => r.status === "fully_eligible");
  const unlockableSchemes = results.filter((r) => r.status === "unlockable");
  const ineligibleSchemes = results.filter((r) => r.status === "not_eligible");

  return {
    eligibleSchemes,
    unlockableSchemes,
    ineligibleSchemes,
    totalEvaluated: results.length,
  };
}

export function generateSpeechSummary(
  summary: UniversalEvaluationSummary,
  language: "en" | "hi" | "pa" | "mr" = "hi"
): string {
  const eligibleCount = summary.eligibleSchemes.length;
  const unlockCount = summary.unlockableSchemes.length;

  if (language === "hi") {
    if (eligibleCount > 0 && unlockCount > 0) {
      return `बधाई हो! आप ${eligibleCount} सरकारी योजनाओं के लिए पूरी तरह पात्र हैं, और ${unlockCount} अन्य योजनाएँ केवल एक दस्तावेज़ जोड़कर प्राप्त कर सकते हैं।`;
    }
    if (eligibleCount > 0) {
      return `बधाई हो! आप ${eligibleCount} सरकारी योजनाओं के लिए पूरी तरह पात्र हैं। अभी आवेदन करें!`;
    }
    if (unlockCount > 0) {
      return `आप ${unlockCount} सरकारी योजनाओं के काफी करीब हैं। आवश्यक दस्तावेज़ जोड़कर तुरंत लाभ प्राप्त करें।`;
    }
    return `कृपया ऊपर अपनी खेती के आसान सवालों के उत्तर दें या अपने दस्तावेज़ चुनें ताकि आपकी पात्र योजनाएँ दिखाई जा सकें।`;
  }

  if (language === "pa") {
    if (eligibleCount > 0 && unlockCount > 0) {
      return `ਵਧਾਈ ਹੋਵੇ! ਤੁਸੀਂ ${eligibleCount} ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਯੋਗ ਹੋ, ਅਤੇ ${unlockCount} ਹੋਰ ਸਕੀਮਾਂ ਸਿਰਫ਼ ਇੱਕ ਕਾਗਜ਼ ਜੋੜ ਕੇ ਪ੍ਰਾਪਤ ਕਰ ਸਕਦੇ ਹੋ।`;
    }
    if (eligibleCount > 0) {
      return `ਵਧਾਈ ਹੋਵੇ! ਤੁਸੀਂ ${eligibleCount} ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਯੋਗ ਹੋ। ਹੁਣੇ ਅਰਜ਼ੀ ਦਿਓ!`;
    }
    return `ਕਿਰਪਾ ਕਰਕੇ ਉੱਪਰ ਆਪਣੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿਓ ਜਾਂ ਦਸਤਾਵੇਜ਼ ਚੁਣੋ ਤਾਂ ਜੋ ਯੋਗ ਸਕੀਮਾਂ ਦਿਖਾਈਆਂ ਜਾ ਸਕਣ।`;
  }

  if (language === "mr") {
    if (eligibleCount > 0 && unlockCount > 0) {
      return `अभिनंदन! तुम्ही ${eligibleCount} शासकीय योजनांसाठी पूर्णपणे पात्र आहात, आणि ${unlockCount} इतर योजना फक्त एक कागदपत्र जोडून मिळवू शकता.`;
    }
    if (eligibleCount > 0) {
      return `अभिनंदन! तुम्ही ${eligibleCount} शासकीय योजनांसाठी पूर्णपणे पात्र आहात. आत्ताच अर्ज करा!`;
    }
    return `कृपया वर आपल्या शेतीचे सोपे प्रश्न निवडा किंवा कागदपत्रे निवडा जेणेकरून पात्र योजना दिसतील.`;
  }

  // English fallback
  if (eligibleCount > 0 && unlockCount > 0) {
    return `Great news! You are fully eligible for ${eligibleCount} government schemes, and can unlock ${unlockCount} more by attaching simple documents.`;
  }
  if (eligibleCount > 0) {
    return `Great news! You are fully eligible for ${eligibleCount} government schemes. Apply now!`;
  }
  return `Please answer the simple farming questions or check your documents above to view all matching schemes.`;
}
