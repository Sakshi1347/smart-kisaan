export type AppLanguage = "en" | "hi" | "pa" | "mr";

type LangMap = { hi: string; pa: string; mr: string };

const CATEGORY_TRANSLATIONS: Record<string, LangMap> = {
  agriculture: { hi: "कृषि", pa: "ਖੇਤੀਬਾੜੀ", mr: "शेती" },
  "income support": { hi: "आय सहायता", pa: "ਆਮਦਨ ਸਹਾਇਤਾ", mr: "उत्पन्न सहाय्य" },
  "crop insurance": { hi: "फसल बीमा", pa: "ਫ਼ਸਲ ਬੀਮਾ", mr: "पीक विमा" },
  "credit & loan": { hi: "ऋण और क्रेडिट", pa: "ਕਰਜ਼ਾ ਅਤੇ ਕ੍ਰੈਡਿਟ", mr: "कर्ज आणि पतपुरवठा" },
  "credit loan": { hi: "ऋण और क्रेडिट", pa: "ਕਰਜ਼ਾ ਅਤੇ ਕ੍ਰੈਡਿਟ", mr: "कर्ज आणि पतपुरवठा" },
  credit: { hi: "ऋण", pa: "ਕਰਜ਼ਾ", mr: "कर्ज" },
  "soil & inputs": { hi: "मृदा और खाद", pa: "ਮਿੱਟੀ ਅਤੇ ਖਾਦ", mr: "मृदा आणि खते" },
  "soil inputs": { hi: "मृदा और खाद", pa: "ਮਿੱਟੀ ਅਤੇ ਖਾਦ", mr: "मृदा आणि खते" },
  irrigation: { hi: "सिंचाई", pa: "ਸਿੰਚਾਈ", mr: "सिंचन" },
  insurance: { hi: "बीमा", pa: "ਬੀਮਾ", mr: "विमा" },
  startup: { hi: "स्टार्टअप", pa: "ਸਟਾਰਟਅੱਪ", mr: "स्टार्टअप" },
  msme: { hi: "एमएसएमई", pa: "ਐਮਐਸਐਮਈ", mr: "एमएसएमई" },
  livestock: { hi: "पशुपालन", pa: "ਪਸ਼ੂ ਪਾਲਣ", mr: "पशुपालन" },
  horticulture: { hi: "बागवानी", pa: "ਬਾਗਬਾਨੀ", mr: "फलोत्पादन" },
  dairy: { hi: "डेयरी", pa: "ਡੇਅਰੀ", mr: "दुग्धव्यवसाय" },
  fisheries: { hi: "मत्स्य", pa: "ਮੱਛੀ ਪਾਲਣ", mr: "मत्स्यपालन" },
  "women child": { hi: "महिला और बाल", pa: "ਮਹਿਲਾ ਅਤੇ ਬਾਲ", mr: "महिला आणि बाल" },
  education: { hi: "शिक्षा", pa: "ਸਿੱਖਿਆ", mr: "शिक्षण" },
  health: { hi: "स्वास्थ्य", pa: "ਸਿਹਤ", mr: "आरोग्य" },
  housing: { hi: "आवास", pa: "ਰਿਹਾਇਸ਼", mr: "गृहनिर्माण" },
};

const BENEFIT_TRANSLATIONS: Record<string, LangMap> = {
  subsidies: { hi: "सरकारी सब्सिडी", pa: "ਸਰਕਾਰੀ ਸਬਸਿਡੀ", mr: "शासकीय अनुदान" },
  "credit & loan": { hi: "रियायती ऋण", pa: "ਰਿਆਇਤੀ ਕਰਜ਼ਾ", mr: "सवलतीचे कर्ज" },
  "credit loan": { hi: "रियायती ऋण", pa: "ਰਿਆਇਤੀ ਕਰਜ਼ਾ", mr: "सवलतीचे कर्ज" },
  "direct cash": { hi: "प्रत्यक्ष सहायता (डीबीटी)", pa: "ਸਿੱਧੀ ਸਹਾਇਤਾ (DBT)", mr: "थेट सहाय्य (DBT)" },
  insurance: { hi: "फसल बीमा सुरक्षा", pa: "ਫ਼ਸਲ ਬੀਮਾ ਸੁਰੱਖਿਆ", mr: "पीक विमा संरक्षण" },
  training: { hi: "प्रशिक्षण", pa: "ਸਿਖਲਾਈ", mr: "प्रशिक्षण" },
};

const PROFILE_VALUE_TRANSLATIONS: Record<string, LangMap> = {
  farmer: { hi: "किसान", pa: "ਕਿਸਾਨ", mr: "शेतकरी" },
  farming: { hi: "खेती", pa: "ਖੇਤੀ", mr: "शेती" },
  agriculture: { hi: "कृषि", pa: "ਖੇਤੀਬਾੜੀ", mr: "शेती" },
  entrepreneur: { hi: "उद्यमी", pa: "ਉੱਦਮੀ", mr: "उद्योजक" },
  business: { hi: "व्यवसाय", pa: "ਕਾਰੋਬਾਰ", mr: "व्यवसाय" },
  startup: { hi: "स्टार्टअप", pa: "ਸਟਾਰਟਅੱਪ", mr: "स्टार्टअप" },
  wheat: { hi: "गेहूं", pa: "ਕਣਕ", mr: "गहू" },
  rice: { hi: "धान", pa: "ਝੋਨਾ", mr: "भात / तांदूळ" },
  paddy: { hi: "धान", pa: "ਝੋਨਾ", mr: "भात / तांदूळ" },
  maize: { hi: "मक्का", pa: "ਮੱਕੀ", mr: "मका" },
  cotton: { hi: "कपास", pa: "ਕਪਾਹ / ਨਰਮਾ", mr: "कापूस" },
  mustard: { hi: "सरसों", pa: "ਸਰ੍ਹੋਂ", mr: "मोहरी" },
  sugarcane: { hi: "गन्ना", pa: "ਕਮਾਦ / ਗੰਨਾ", mr: "ऊस" },
  soybean: { hi: "सोयाबीन", pa: "ਸੋਇਆਬੀਨ", mr: "सोयाबीन" },
  millet: { hi: "बाजरा", pa: "ਬਾਜਰਾ", mr: "बाजरी" },
  dairy: { hi: "डेयरी", pa: "ਡੇਅਰੀ", mr: "दुग्धव्यवसाय" },
  livestock: { hi: "पशुपालन", pa: "ਪਸ਼ੂ ਪਾਲਣ", mr: "पशुपालन" },
  horticulture: { hi: "बागवानी", pa: "ਬਾਗਬਾਨੀ", mr: "फलोत्पादन" },
  vegetable: { hi: "सब्जी", pa: "ਸਬਜ਼ੀ", mr: "भाजीपाला" },
  general: { hi: "सामान्य", pa: "ਆਮ", mr: "सामान्य" },
};

const STATE_TRANSLATIONS: Record<string, LangMap> = {
  "all states": { hi: "सभी राज्य", pa: "ਸਾਰੇ ਰਾਜ", mr: "सर्व राज्ये" },
  india: { hi: "भारत", pa: "ਭਾਰਤ", mr: "भारत" },
  national: { hi: "राष्ट्रीय", pa: "ਰਾਸ਼ਟਰੀ", mr: "राष्ट्रीय" },
  central: { hi: "केंद्रीय", pa: "ਕੇਂਦਰੀ", mr: "केंद्रीय" },
  punjab: { hi: "पंजाब", pa: "ਪੰਜਾਬ", mr: "पंजाब" },
  haryana: { hi: "हरियाणा", pa: "ਹਰਿਆਣਾ", mr: "हरियाणा" },
  rajasthan: { hi: "राजस्थान", pa: "ਰਾਜਸਥਾਨ", mr: "राजस्थान" },
  gujarat: { hi: "गुजरात", pa: "ਗੁਜਰਾਤ", mr: "गुजरात" },
  maharashtra: { hi: "महाराष्ट्र", pa: "ਮਹਾਰਾਸ਼ਟਰ", mr: "महाराष्ट्र" },
  "madhya pradesh": { hi: "मध्य प्रदेश", pa: "ਮੱਧ ਪ੍ਰਦੇਸ਼", mr: "मध्य प्रदेश" },
  "uttar pradesh": { hi: "उत्तर प्रदेश", pa: "ਉੱਤਰ ਪ੍ਰਦੇਸ਼", mr: "उत्तर प्रदेश" },
  uttarakhand: { hi: "उत्तराखंड", pa: "ਉੱਤਰਾਖੰਡ", mr: "उत्तराखंड" },
  bihar: { hi: "बिहार", pa: "ਬਿਹਾਰ", mr: "बिहार" },
  jharkhand: { hi: "झारखंड", pa: "ਝਾਰਖੰਡ", mr: "झारखंड" },
  chhattisgarh: { hi: "छत्तीसगढ़", pa: "ਛੱਤੀਸਗੜ੍ਹ", mr: "छत्तीसगड" },
  odisha: { hi: "ओडिशा", pa: "ਓਡੀਸ਼ਾ", mr: "ओडिशा" },
  "west bengal": { hi: "पश्चिम बंगाल", pa: "ਪੱਛਮੀ ਬੰਗਾਲ", mr: "पश्चिम बंगाल" },
  assam: { hi: "असम", pa: "ਅਸਾਮ", mr: "आसाम" },
  sikkim: { hi: "सिक्किम", pa: "ਸਿੱਕਿਮ", mr: "सिक्कीम" },
  meghalaya: { hi: "मेघालय", pa: "ਮੇਘਾਲਿਆ", mr: "मेघालय" },
  manipur: { hi: "मणिपुर", pa: "ਮਨੀਪੁਰ", mr: "मणिपूर" },
  mizoram: { hi: "मिजोरम", pa: "ਮਿਜ਼ੋਰਮ", mr: "मिझोराम" },
  tripura: { hi: "त्रिपुरा", pa: "ਤ੍ਰਿਪੁਰਾ", mr: "त्रिपुरा" },
  nagaland: { hi: "नगालैंड", pa: "ਨਾਗਾਲੈਂਡ", mr: "नागालँड" },
  telangana: { hi: "तेलंगाना", pa: "ਤੇਲੰਗਾਨਾ", mr: "तेलंगणा" },
  "andhra pradesh": { hi: "आंध्र प्रदेश", pa: "ਆਂਧਰਾ ਪ੍ਰਦੇਸ਼", mr: "आंध्र प्रदेश" },
  karnataka: { hi: "कर्नाटक", pa: "ਕਰਨਾਟਕ", mr: "कर्नाटक" },
  kerala: { hi: "केरल", pa: "ਕੇਰਲ", mr: "केरळ" },
  "tamil nadu": { hi: "तमिलनाडु", pa: "ਤਾਮਿਲਨਾਡੂ", mr: "तमिळनाडू" },
  goa: { hi: "गोवा", pa: "ਗੋਆ", mr: "गोवा" },
  delhi: { hi: "दिल्ली", pa: "ਦਿੱਲੀ", mr: "दिल्ली" },
  "himachal pradesh": { hi: "हिमाचल प्रदेश", pa: "ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼", mr: "हिमाचल प्रदेश" },
  "jammu and kashmir": { hi: "जम्मू और कश्मीर", pa: "ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ", mr: "जम्मू आणि काश्मीर" },
  ladakh: { hi: "लद्दाख", pa: "ਲੱਦਾਖ", mr: "लडाख" },
};

const SEARCH_ALIASES: Array<{ match: string; aliases: string[] }> = [
  { match: "योजना", aliases: ["scheme", "support"] },
  { match: "स्कीम", aliases: ["scheme", "support"] },
  { match: "ਕਿਸਾਨ", aliases: ["farmer", "agriculture"] },
  { match: "ਖੇਤੀ", aliases: ["farming", "agriculture"] },
  { match: "ਫ਼ਸਲ", aliases: ["crop", "cultivation"] },
  { match: "ਸਬਸਿਡੀ", aliases: ["subsidy"] },
  { match: "ਕਰਜ਼ਾ", aliases: ["loan", "credit"] },
  { match: "ਸਿੰਚਾਈ", aliases: ["irrigation"] },
  { match: "ਕਣਕ", aliases: ["wheat"] },
  { match: "ਝੋਨਾ", aliases: ["rice", "paddy"] },
  { match: "ਪੰਜਾਬ", aliases: ["punjab"] },
  { match: "शेतकरी", aliases: ["farmer", "agriculture"] },
  { match: "शेती", aliases: ["farming", "agriculture"] },
  { match: "पीक", aliases: ["crop", "cultivation"] },
  { match: "अनुदान", aliases: ["subsidy"] },
  { match: "कर्ज", aliases: ["loan", "credit"] },
  { match: "सिंचन", aliases: ["irrigation"] },
  { match: "गहू", aliases: ["wheat"] },
  { match: "भात", aliases: ["rice", "paddy"] },
  { match: "तांदूळ", aliases: ["rice", "paddy"] },
  { match: "कापूस", aliases: ["cotton"] },
  { match: "महाराष्ट्र", aliases: ["maharashtra"] },
  { match: "किसान", aliases: ["farmer", "agriculture"] },
  { match: "खेती", aliases: ["farming", "agriculture"] },
  { match: "फसल", aliases: ["crop", "cultivation"] },
  { match: "सब्सिडी", aliases: ["subsidy"] },
  { match: "ऋण", aliases: ["loan", "credit"] },
  { match: "लोन", aliases: ["loan", "credit"] },
  { match: "व्यवसाय", aliases: ["business", "enterprise"] },
  { match: "उद्यम", aliases: ["enterprise", "business"] },
  { match: "स्टार्टअप", aliases: ["startup"] },
  { match: "सिंचाई", aliases: ["irrigation"] },
  { match: "सूक्ष्म सिंचाई", aliases: ["micro irrigation", "drip irrigation"] },
  { match: "डेयरी", aliases: ["dairy", "livestock"] },
  { match: "पशुपालन", aliases: ["livestock", "animal husbandry"] },
  { match: "गेहूं", aliases: ["wheat"] },
  { match: "गेंहू", aliases: ["wheat"] },
  { match: "धान", aliases: ["rice", "paddy"] },
  { match: "चावल", aliases: ["rice", "paddy"] },
  { match: "मक्का", aliases: ["maize"] },
  { match: "कपास", aliases: ["cotton"] },
  { match: "सरसों", aliases: ["mustard"] },
  { match: "गन्ना", aliases: ["sugarcane"] },
  { match: "सोयाबीन", aliases: ["soybean"] },
  { match: "बाजरा", aliases: ["millet"] },
  { match: "बागवानी", aliases: ["horticulture"] },
  { match: "सब्जी", aliases: ["vegetable"] },
];

const STATE_ALIASES: Record<string, string[]> = {
  Punjab: ["punjab", "पंजाब", "ਪੰਜਾਬ"],
  Haryana: ["haryana", "हरियाणा", "ਹਰਿਆਣਾ"],
  Rajasthan: ["rajasthan", "राजस्थान", "ਰਾਜਸਥਾਨ"],
  Gujarat: ["gujarat", "गुजरात", "ਗੁਜਰਾਤ"],
  Maharashtra: ["maharashtra", "महाराष्ट्र", "ਮਹਾਰਾਸ਼ਟਰ"],
  "Madhya Pradesh": ["madhya pradesh", "मध्य प्रदेश", "एमपी", "ਮੱਧ ਪ੍ਰਦੇਸ਼"],
  "Uttar Pradesh": ["uttar pradesh", "उत्तर प्रदेश", "यूपी", "ਉੱਤਰ ਪ੍ਰਦੇਸ਼"],
  Uttarakhand: ["uttarakhand", "उत्तराखंड", "ਉੱਤਰਾਖੰਡ"],
  Bihar: ["bihar", "बिहार", "ਬਿਹਾਰ"],
  Jharkhand: ["jharkhand", "झारखंड", "ਝਾਰਖੰਡ"],
  Chhattisgarh: ["chhattisgarh", "छत्तीसगढ़", "ਛੱਤੀਸਗੜ੍ਹ"],
  Odisha: ["odisha", "ओडिशा", "orissa"],
  "West Bengal": ["west bengal", "पश्चिम बंगाल", "बंगाल"],
  Assam: ["assam", "असम"],
  Sikkim: ["sikkim", "सिक्किम"],
  Meghalaya: ["meghalaya", "मेघालय"],
  Manipur: ["manipur", "मणिपुर"],
  Mizoram: ["mizoram", "मिजोरम"],
  Tripura: ["tripura", "त्रिपुरा"],
  Nagaland: ["nagaland", "नगालैंड"],
  Telangana: ["telangana", "तेलंगाना"],
  "Andhra Pradesh": ["andhra pradesh", "आंध्र प्रदेश", "एपी"],
  Karnataka: ["karnataka", "कर्नाटक"],
  Kerala: ["kerala", "केरल"],
  "Tamil Nadu": ["tamil nadu", "तमिलनाडु", "तमिल नाडु"],
  Goa: ["goa", "गोवा"],
  Delhi: ["delhi", "दिल्ली", "नई दिल्ली", "new delhi", "ਦਿੱਲੀ"],
  "Himachal Pradesh": ["himachal pradesh", "हिमाचल प्रदेश", "ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼"],
  "Jammu and Kashmir": ["jammu and kashmir", "जम्मू और कश्मीर", "कश्मीर"],
  Ladakh: ["ladakh", "लद्दाख"],
  India: ["india", "भारत", "ਭਾਰਤ"],
  National: ["national", "राष्ट्रीय", "केंद्र", "ਰਾਸ਼ਟਰੀ"],
  "All States": ["all states", "सभी राज्य", "ਸਾਰੇ ਰਾਜ", "सर्व राज्ये"],
  Central: ["central", "केंद्रीय", "ਕੇਂਦਰੀ"],
};

/**
 * Normalizes text while preserving English, Devanagari (Hindi/Marathi), and Gurmukhi (Punjabi).
 */
export function normalizeIndianText(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\u0a00-\u0a7f\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function expandSchemeSearchText(value: string) {
  const normalized = normalizeIndianText(value);
  if (!normalized) return normalized;

  const aliasTerms = SEARCH_ALIASES
    .filter((entry) => normalized.includes(normalizeIndianText(entry.match)))
    .flatMap((entry) => entry.aliases);

  const stateTerms = Object.entries(STATE_ALIASES)
    .filter(([, aliases]) => aliases.some((alias) => normalized.includes(normalizeIndianText(alias))))
    .flatMap(([state]) => [state, normalizeIndianText(state)]);

  const extraTerms = [...aliasTerms, ...stateTerms].filter(Boolean);
  return extraTerms.length > 0 ? `${normalized} ${extraTerms.join(" ")}` : normalized;
}

export function extractCanonicalStates(value: string) {
  const normalized = normalizeIndianText(value);
  if (!normalized) return [] as string[];

  return [
    ...new Set(
      Object.entries(STATE_ALIASES)
        .filter(([, aliases]) => aliases.some((alias) => normalized.includes(normalizeIndianText(alias))))
        .map(([state]) => state),
    ),
  ];
}

export function isNationalScopeState(value: string) {
  return ["All States", "National", "India", "Central"].includes(value);
}

function translateMappedValue(
  value: string,
  language: AppLanguage,
  dictionary: Record<string, LangMap>,
) {
  if (language === "en") return value;
  const entry = dictionary[normalizeIndianText(value)];
  if (!entry) return value;
  return entry[language] || entry["hi"] || value;
}

export function localizeDynamicValue(value: string, language: AppLanguage) {
  if (language === "en") return value;

  const normalized = normalizeIndianText(value);
  const found =
    PROFILE_VALUE_TRANSLATIONS[normalized] ??
    CATEGORY_TRANSLATIONS[normalized] ??
    BENEFIT_TRANSLATIONS[normalized] ??
    STATE_TRANSLATIONS[normalized];

  if (!found) return value;
  return found[language] || found["hi"] || value;
}

export function localizeSchemeCategory(value: string, language: AppLanguage) {
  return translateMappedValue(value, language, CATEGORY_TRANSLATIONS);
}

export function localizeSchemeBenefit(value: string, language: AppLanguage) {
  return translateMappedValue(value, language, BENEFIT_TRANSLATIONS);
}

export function localizeSchemeState(value: string, language: AppLanguage) {
  return translateMappedValue(value, language, STATE_TRANSLATIONS);
}

export function buildLocalizedSchemeTitle(
  title: string,
  category: string,
  state: string,
  language: AppLanguage,
  titleHi?: string,
) {
  if (language === "en") return title;
  if (language === "hi" && titleHi) return titleHi;

  const locState = localizeSchemeState(state, language);
  const locCat = localizeSchemeCategory(category, language);

  if (language === "pa") {
    return `${locState} ਲਈ ${locCat} ਸਹਾਇਤਾ ਸਕੀਮ`;
  }
  if (language === "mr") {
    return `${locState} साठी ${locCat} सहाय्य योजना`;
  }
  return `${locState} के लिए ${locCat} सहायता योजना`;
}

export function buildLocalizedSchemeDescription(
  description: string,
  category: string,
  state: string,
  benefitType: string,
  maxBenefit: string | null,
  language: AppLanguage,
  descHi?: string,
) {
  if (language === "en") return description;
  if (language === "hi" && descHi) return descHi;

  const localizedState = localizeSchemeState(state, language);
  const localizedCategory = localizeSchemeCategory(category, language);
  const localizedBenefit = localizeSchemeBenefit(benefitType, language);

  let maxBenefitText = "";
  if (maxBenefit) {
    if (language === "pa") maxBenefitText = ` ਵੱਧ ਤੋਂ ਵੱਧ ਲਾਭ ${maxBenefit} ਤੱਕ ਹੈ।`;
    else if (language === "mr") maxBenefitText = ` कमाल लाभ ${maxBenefit} पर्यंत आहे.`;
    else maxBenefitText = ` अधिकतम लाभ ${maxBenefit} तक है।`;
  }

  if (language === "pa") {
    return `ਇਹ ${localizedState} ਲਈ ${localizedCategory} ਸ਼੍ਰੇਣੀ ਦੀ ${localizedBenefit} ਆਧਾਰਿਤ ਸਕੀਮ ਹੈ।${maxBenefitText}`;
  }
  if (language === "mr") {
    return `ही ${localizedState} साठी ${localizedCategory} प्रवर्गाची ${localizedBenefit} आधारित योजना आहे.${maxBenefitText}`;
  }
  return `यह ${localizedState} के लिए ${localizedCategory} श्रेणी की ${localizedBenefit} आधारित योजना है।${maxBenefitText}`;
}

export function localizeSchemeReason(text: string, language: AppLanguage) {
  if (language === "en" || !text) return text;

  const REASON_MAP: Record<string, { hi: string; pa: string; mr: string }> = {
    "Your request directly mentions this scheme.": {
      hi: "आपके सवाल में इस योजना का सीधा उल्लेख है।",
      pa: "ਤੁਹਾਡੇ ਸਵਾਲ ਵਿੱਚ ਇਸ ਸਕੀਮ ਦਾ ਸਿੱਧਾ ਜ਼ਿਕਰ ਹੈ।",
      mr: "तुमच्या प्रश्नात या योजनेचा थेट उल्लेख आहे.",
    },
    "Your saved state aligns with the scheme state.": {
      hi: "आपकी प्रोफाइल का राज्य योजना के राज्य से मेल खाता है।",
      pa: "ਤੁਹਾਡੀ ਪ੍ਰੋਫਾਈਲ ਦਾ ਰਾਜ ਸਕੀਮ ਦੇ ਰਾਜ ਨਾਲ ਮੇਲ ਖਾਂਦਾ ਹੈ।",
      mr: "तुमच्या प्रोफाइलचे राज्य योजनेच्या राज्याशी जुळते.",
    },
    "Business type is reflected in the scheme details.": {
      hi: "योजना के विवरण में आपका व्यवसाय प्रकार भी मेल खाता है।",
      pa: "ਸਕੀਮ ਦੇ ਵੇਰਵੇ ਵਿੱਚ ਤੁਹਾਡਾ ਕਾਰੋਬਾਰੀ ਪ੍ਰਕਾਰ ਵੀ ਮੇਲ ਖਾਂਦਾ ਹੈ।",
      mr: "योजनेच्या तपशीलात तुमचा व्यवसाय प्रकार जुळतो.",
    },
    "State is not set in the farmer profile.": {
      hi: "किसान प्रोफाइल में राज्य नहीं दिया गया है।",
      pa: "ਕਿਸਾਨ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ ਰਾਜ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ ਹੈ।",
      mr: "शेतकरी प्रोफाइलमध्ये राज्य नमूद केलेले नाही.",
    },
    "Crop information is missing.": {
      hi: "फसल की जानकारी अभी नहीं दी गई है।",
      pa: "ਫ਼ਸਲ ਦੀ ਜਾਣਕਾਰੀ ਹਾਲੇ ਨਹੀਂ ਦਿੱਤੀ ਗਈ ਹੈ।",
      mr: "पिकांची माहिती अद्याप दिलेली नाही.",
    },
    "Business type is not set.": {
      hi: "व्यवसाय प्रकार अभी नहीं दिया गया है।",
      pa: "ਕਾਰੋਬਾਰੀ ਪ੍ਰਕਾਰ ਹਾਲੇ ਨਹੀਂ ਦਿੱਤਾ ਗਿਆ ਹੈ।",
      mr: "व्यवसाय प्रकार अद्याप नमूद केलेला नाही.",
    },
    "Crop focus mentioned in chat": {
      hi: "बातचीत में फसल फोकस बताया गया है।",
      pa: "ਗੱਲਬਾਤ ਵਿੱਚ ਫ਼ਸਲ ਬਾਰੇ ਦੱਸਿਆ ਗਿਆ ਹੈ।",
      mr: "चर्चेत पिकांचा उल्लेख आढळला.",
    },
    "Business activity mentioned in chat": {
      hi: "बातचीत में व्यवसाय गतिविधि बताई गई है।",
      pa: "ਗੱਲਬਾਤ ਵਿੱਚ ਕਾਰੋਬਾਰੀ ਗਤੀਵਿਧੀ ਦੱਸੀ ਗਈ ਹੈ।",
      mr: "चर्चेत व्यावसायिक उपक्रमाचा उल्लेख आढळला.",
    },
    "Farming activity mentioned in chat": {
      hi: "बातचीत में खेती की गतिविधि बताई गई है।",
      pa: "ਗੱਲਬਾਤ ਵਿੱਚ ਖੇਤੀ ਗਤੀਵਿਧੀ ਦੱਸੀ ਗਈ ਹੈ।",
      mr: "चर्चेत शेती उपक्रमाचा उल्लेख आढळला.",
    },
    "State is still missing.": {
      hi: "राज्य की जानकारी अभी भी बाकी है।",
      pa: "ਰਾਜ ਦੀ ਜਾਣਕਾਰੀ ਹਾਲੇ ਵੀ ਬਾਕੀ ਹੈ।",
      mr: "राज्याची माहिती अद्याप बाकी आहे.",
    },
    "Crop focus or business type is still missing.": {
      hi: "फसल फोकस या व्यवसाय प्रकार की जानकारी अभी बाकी है।",
      pa: "ਫ਼ਸਲ ਜਾਂ ਕਾਰੋਬਾਰ ਦੀ ਜਾਣਕਾਰੀ ਹਾਲੇ ਬਾਕੀ ਹੈ।",
      mr: "पीक किंवा व्यवसाय प्रकाराची माहिती बाकी आहे.",
    },
    "Built this shortlist from the conversation so far.": {
      hi: "यह शॉर्टलिस्ट अभी तक की बातचीत के आधार पर बनाई गई है।",
      pa: "ਇਹ ਸੂਚੀ ਹੁਣ ਤੱਕ ਦੀ ਗੱਲਬਾਤ ਦੇ ਆਧਾਰ 'ਤੇ ਬਣਾਈ ਗਈ ਹੈ।",
      mr: "ही यादी आतापर्यंतच्या संभाषणाच्या आधारे तयार केली आहे.",
    },
    "Built from the conversation context.": {
      hi: "यह बातचीत के संदर्भ से तैयार किया गया है।",
      pa: "ਇਹ ਗੱਲਬਾਤ ਦੇ ਸੰਦਰਭ ਤੋਂ ਤਿਆਰ ਕੀਤਾ ਗਿਆ ਹੈ।",
      mr: "हे संभाषणाच्या संदर्भावरून तयार केले आहे.",
    },
    "No major gaps right now.": {
      hi: "अभी कोई बड़ी जानकारी नहीं छूटी है।",
      pa: "ਹਾਲੇ ਕੋਈ ਵੱਡੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਛੁੱਟੀ ਹੈ।",
      mr: "सध्या कोणतीही मोठी माहिती अपूर्ण नाही.",
    },
  };

  const exact = REASON_MAP[text];
  if (exact) {
    return exact[language] || exact["hi"] || text;
  }

  if (text.startsWith("State: ")) {
    return text.replace(/^State: (.+)$/, (_, val) => {
      const prefix = language === "pa" ? "ਰਾਜ: " : language === "mr" ? "राज्य: " : "राज्य: ";
      return `${prefix}${localizeDynamicValue(val, language)}`;
    });
  }
  if (text.startsWith("Crop focus: ")) {
    return text.replace(/^Crop focus: (.+)$/, (_, val) => {
      const prefix = language === "pa" ? "ਮੁੱਖ ਫ਼ਸਲ: " : language === "mr" ? "मुख्य पीक: " : "फसल फोकस: ";
      return `${prefix}${localizeDynamicValue(val, language)}`;
    });
  }
  if (text.startsWith("Category: ")) {
    return text.replace(/^Category: (.+)$/, (_, val) => {
      const prefix = language === "pa" ? "ਸ਼੍ਰੇਣੀ: " : language === "mr" ? "प्रवर्ग: " : "श्रेणी: ";
      return `${prefix}${localizeDynamicValue(val, language)}`;
    });
  }

  return text;
}
