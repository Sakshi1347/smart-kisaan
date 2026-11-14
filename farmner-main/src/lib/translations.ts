export type Language = "en" | "hi";

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: TranslationDictionary = {
  // Navigation
  "nav.home": { en: "Home", hi: "होम" },
  "nav.schemes": { en: "Schemes", hi: "योजनाएँ" },
  "nav.eligibility": { en: "Check Eligibility", hi: "पात्रता जाँचें" },
  "nav.documents": { en: "Required Documents", hi: "आवश्यक दस्तावेज़" },
  "nav.help": { en: "Help", hi: "मदद" },
  "nav.crop": { en: "Crop Disease", hi: "फसल रोग" },
  "nav.dashboard": { en: "Dashboard", hi: "डैशबोर्ड" },
  "nav.chat": { en: "Chat", hi: "चैट" },
  "nav.signIn": { en: "Sign In", hi: "साइन इन" },
  "nav.signOut": { en: "Sign Out", hi: "साइन आउट" },
  "nav.mainNav": { en: "Main navigation", hi: "मुख्य नेविगेशन" },
  "nav.mobileNav": { en: "Mobile navigation", hi: "मोबाइल नेविगेशन" },
  "sidebar.schemeExplorer": { en: "Scheme Explorer", hi: "योजना खोज" },

  // Common UI
  "common.save": { en: "Save", hi: "सेव करें" },
  "common.saving": { en: "Saving...", hi: "सेव हो रहा है..." },
  "common.cancel": { en: "Cancel", hi: "रद्द करें" },
  "common.language": { en: "Language selector", hi: "भाषा चयन" },
  "common.chooseLanguage": { en: "Choose language", hi: "भाषा चुनें" },
  "common.english": { en: "English", hi: "English" },
  "common.hindi": { en: "हिन्दी", hi: "हिन्दी" },
  "common.loading": { en: "Loading...", hi: "लोड हो रहा है..." },
  "common.allCategories": { en: "All Categories", hi: "सभी श्रेणियाँ" },
  "common.allStates": { en: "All States", hi: "सभी राज्य" },
  "common.viewDetails": { en: "View Details", hi: "विवरण देखें" },
  "common.back": { en: "Back", hi: "वापस" },
  "common.close": { en: "Close", hi: "बंद करें" },

  // Home Page (Feature 1)
  "home.title": { en: "Smart Kisaan", hi: "स्मार्ट किसान" },
  "home.portalBadge": { en: "Farmer Assistance Portal", hi: "किसान सहायता पोर्टल" },
  "home.tagline": {
    en: "Samarth Shayak — Simple Government Schemes for Indian Farmers",
    hi: "समर्थ सहायक — भारतीय किसानों के लिए सरल सरकारी योजना पोर्टल",
  },
  "home.welcome": {
    en: "Welcome. This app helps you find government schemes for farmers.",
    hi: "स्वागत है। यह ऐप किसानों के लिए सरकारी योजनाएँ खोजने में मदद करता है।",
  },
  "home.choose": {
    en: "Tap a big button to start.",
    hi: "शुरू करने के लिए बड़ा बटन दबाएँ।",
  },
  "home.languageHint": { en: "Choose language", hi: "भाषा चुनें" },
  "home.mainActions": { en: "Main Services", hi: "मुख्य सेवाएँ" },
  "home.mainActionsDesc": {
    en: "Tap any large card below to open the service directly.",
    hi: "सीधे सेवा शुरू करने के लिए नीचे दिए गए किसी भी बड़े कार्ड को दबाएँ।",
  },
  "home.schemes": { en: "Government Schemes", hi: "सरकारी योजनाएँ" },
  "home.schemesDesc": {
    en: "See farm schemes. Search by name or state.",
    hi: "खेती की योजनाएँ देखें। नाम या राज्य से खोजें।",
  },
  "home.eligibility": { en: "Check Eligibility", hi: "पात्रता देखें" },
  "home.eligibilityDesc": {
    en: "Open a scheme, fill your details, and see if it may fit you.",
    hi: "योजना खोलें, अपनी जानकारी भरें, और देखें कि यह आपके काम की है या नहीं।",
  },
  "home.documents": { en: "Required Documents", hi: "ज़रूरी कागज़" },
  "home.documentsDesc": {
    en: "See common papers like Aadhaar and land record. Open a scheme for a full list.",
    hi: "आधार और ज़मीन के कागज़ जैसे सामान्य दस्तावेज़ देखें। पूरी सूची के लिए योजना खोलें।",
  },
  "home.crop": { en: "Crop Disease Detection", hi: "फसल बीमारी जाँच" },
  "home.cropDesc": {
    en: "Photo check for crop disease.",
    hi: "फसल की तस्वीर से बीमारी जाँच।",
  },
  "home.cropSoon": { en: "Not available yet", hi: "अभी उपलब्ध नहीं" },
  "home.cropDisabledReason": {
    en: "Photo crop disease scanning is planned for Phase 2. This button is intentionally inactive in this prototype.",
    hi: "तस्वीर से फसल बीमारी की जाँच आगामी चरण 2 के लिए प्रस्तावित है। यह बटन वर्तमान प्रोटोटाइप में निष्क्रिय है।",
  },
  "home.help": { en: "Help / How to Use", hi: "मदद / कैसे चलाएँ" },
  "home.helpDesc": {
    en: "Simple steps to use this app.",
    hi: "ऐप चलाने के आसान चरण।",
  },
  "home.open": { en: "Open", hi: "खोलें" },
  "home.openAction": { en: "Open Service", hi: "सेवा खोलें" },
  "home.skipLink": { en: "Skip to main content", hi: "मुख्य सामग्री पर जाएँ" },
  "home.availableBadge": { en: "Available", hi: "उपलब्ध" },
  "home.upcomingBadge": { en: "Phase 2 (Upcoming)", hi: "चरण 2 (आगामी)" },
  "home.audioGuide": {
    en: "Listen to Page Instructions (Audio)",
    hi: "पेज के निर्देश सुनें (ऑडियो सहायता)",
  },
  "home.audioPlaying": {
    en: "Reading instructions aloud in English...",
    hi: "निर्देश हिन्दी में पढ़कर सुनाए जा रहे हैं...",
  },
  "home.audioStop": { en: "Stop Audio", hi: "आवाज़ बंद करें" },
  "home.audioNotSupported": {
    en: "Audio guidance is not supported on this browser.",
    hi: "इस ब्राउज़र में ऑडियो सहायता उपलब्ध नहीं है।",
  },
  "home.quickStepsTitle": {
    en: "How Smart Kisaan Works",
    hi: "स्मार्ट किसान कैसे काम करता है",
  },
  "home.quickStepsSubtitle": {
    en: "Three simple steps to access your farmer benefits",
    hi: "सरकारी लाभ पाने के 3 आसान चरण",
  },
  "home.step1Title": { en: "1. Find a Scheme", hi: "1. योजना चुनें" },
  "home.step1Desc": {
    en: "Search schemes for your state, crop, and category.",
    hi: "अपने राज्य, फसल और ज़रूरत के अनुसार योजना खोजें।",
  },
  "home.step2Title": { en: "2. Check Documents", hi: "2. कागज़ात देखें" },
  "home.step2Desc": {
    en: "Review required papers like Aadhaar, Land Record (7/12), and Bank Passbook.",
    hi: "आधार, ज़मीन के कागज़ (7/12, खसरा) और बैंक पासबुक तैयार रखें।",
  },
  "home.step3Title": { en: "3. Check Eligibility", hi: "3. पात्रता जाँचें" },
  "home.step3Desc": {
    en: "Save your farm details to see if the scheme fits you.",
    hi: "अपनी खेती का विवरण भरकर देखें कि आप पात्र हैं या नहीं।",
  },
  "home.helplineTitle": {
    en: "Kisan Call Center (Government Helpline)",
    hi: "किसान कॉल सेंटर (सरकारी हेल्पलाइन)",
  },
  "home.helplineDesc": {
    en: "Toll-Free Agricultural Support from Government of India",
    hi: "भारत सरकार द्वारा निःशुल्क कृषि सहायता एवं सलाह",
  },
  "home.helplineNumber": { en: "1800-180-1551", hi: "1800-180-1551" },
  "home.helplineTiming": {
    en: "6:00 AM – 10:00 PM (All 7 days)",
    hi: "सुबह 6:00 से रात 10:00 (सभी दिन)",
  },
  "home.helplineCall": {
    en: "Call Toll-Free Helpline",
    hi: "टोल-फ्री हेल्पलाइन पर कॉल करें",
  },

  // Scheme Explorer Page
  "schemes.title": { en: "Government Schemes", hi: "सरकारी योजनाएँ" },
  "schemes.pageHeading": { en: "Government Agriculture Schemes", hi: "सरकारी कृषि योजनाएँ" },
  "schemes.pageExplanation": {
    en: "Explore verified Indian government agriculture and farmer-welfare schemes with confirmed benefits, basic eligibility, required documents, and direct links to official government portals.",
    hi: "भारतीय किसानों के लिए केंद्र सरकार की सत्यापित कृषि एवं कल्याणकारी योजनाएँ — पक्के लाभ, मूल पात्रता, ज़रूरी कागज़ात और आधिकारिक सरकारी पोर्टल लिंक के साथ।",
  },
  "schemes.subtitle": {
    en: "Verified agricultural welfare programs for Indian farmers.",
    hi: "भारतीय किसानों के लिए सत्यापित सरकारी कल्याणकारी योजनाएँ।",
  },
  "schemes.search": {
    en: "Search by scheme name or keywords...",
    hi: "योजना का नाम या कीवर्ड खोजें...",
  },
  "schemes.searchLabel": { en: "Search Schemes", hi: "योजना खोजें" },
  "schemes.searchPlaceholder": {
    en: "Search by scheme name, crop, or keywords (e.g. PM-Kisan, Insurance, KCC, Irrigation)...",
    hi: "योजना का नाम, फसल या कीवर्ड लिखें (उदा. पीएम-किसान, बीमा, केसीसी, सिंचाई)...",
  },
  "schemes.clearSearch": { en: "Clear Search", hi: "खोज साफ़ करें" },
  "schemes.allCategories": { en: "All Categories", hi: "सभी श्रेणियाँ" },
  "schemes.categoryLabel": { en: "Category", hi: "श्रेणी" },
  "schemes.gridView": { en: "Grid View", hi: "ग्रिड दृश्य" },
  "schemes.listView": { en: "List View", hi: "सूची दृश्य" },
  "schemes.benefitType": { en: "Benefit Type:", hi: "लाभ प्रकार:" },
  "schemes.maxBenefit": { en: "Max Benefit:", hi: "अधिकतम लाभ:" },
  "schemes.viewDetails": { en: "View Scheme Details", hi: "योजना विवरण देखें" },
  "schemes.schemesCount": { en: "schemes", hi: "योजनाएँ" },
  "schemes.showingResults": { en: "Showing", hi: "प्रदर्शित" },
  "schemes.of": { en: "of", hi: "कुल" },
  "schemes.verifiedSchemes": { en: "verified schemes", hi: "सत्यापित योजनाएँ" },
  "schemes.verifiedBadge": { en: "Govt Verified", hi: "सरकारी सत्यापित" },
  "schemes.officialPortal": { en: "Official Portal", hi: "आधिकारिक पोर्टल" },
  "schemes.officialPortalAria": {
    en: "Opens official government website in a new tab",
    hi: "नई विंडो में आधिकारिक सरकारी वेबसाइट खुलती है",
  },
  "schemes.basicEligibility": { en: "Basic Eligibility:", hi: "मूल पात्रता:" },
  "schemes.requiredDocs": { en: "Required Documents:", hi: "आवश्यक दस्तावेज़:" },
  "schemes.keyBenefits": { en: "Key Benefits:", hi: "प्रमुख लाभ:" },
  "schemes.stateDependentNote": {
    en: "Note: Specific crops, quotas, or credit limits depend on state guidelines and require local confirmation.",
    hi: "नोट: विशिष्ट फसलों, कोटे या ऋण सीमा जैसे विवरण राज्य नियमों पर निर्भर करते हैं और स्थानीय पुष्टि आवश्यक है।",
  },
  "schemes.disclaimerTitle": { en: "Official Application Notice", hi: "आधिकारिक आवेदन सूचना" },
  "schemes.disclaimerText": {
    en: "Smart Kisaan provides verified scheme information to help farmers prepare. All scheme applications and fund transfers are conducted directly through official government portals and authorized banks. We do not charge fees or process applications directly.",
    hi: "स्मार्ट किसान केवल किसानों की तैयारी के लिए सत्यापित जानकारी प्रदान करता है। सभी योजनाओं के आवेदन और सब्सिडी भुगतान केवल आधिकारिक सरकारी पोर्टलों और बैंकों के माध्यम से होते हैं।",
  },
  "schemes.noResults": {
    en: "No schemes found matching your search. Try different keywords or reset filters.",
    hi: "आपकी खोज से मेल खाती कोई योजना नहीं मिली। कृपया अलग शब्द खोजें या फ़िल्टर हटाएँ।",
  },
  "schemes.noResultsTitle": { en: "No matching schemes found", hi: "कोई मेल खाती योजना नहीं मिली" },
  "schemes.resetFilters": { en: "Reset Search & Filters", hi: "खोज और फ़िल्टर रीसेट करें" },

  // Scheme Details Page
  "schemeDetails.notFoundTitle": { en: "Scheme not found", hi: "योजना नहीं मिली" },
  "schemeDetails.notFoundDesc": {
    en: "The requested scheme details could not be loaded. Please go back to the scheme explorer and try again.",
    hi: "मांगी गई योजना का विवरण लोड नहीं हो सका। कृपया योजना सूची पर वापस जाकर फिर से प्रयास करें।",
  },
  "schemeDetails.backToSchemes": { en: "Back to schemes", hi: "योजनाओं पर वापस" },
  "schemeDetails.quickActions": { en: "Quick actions", hi: "त्वरित कार्रवाई" },
  "schemeDetails.officialWebsite": { en: "Official website", hi: "आधिकारिक वेबसाइट" },
  "schemeDetails.officialWebsiteNotice": {
    en: "Opens official government portal in a new tab",
    hi: "नई विंडो में आधिकारिक सरकारी वेबसाइट खुलेगी",
  },
  "schemeDetails.eligibility": { en: "Verified Eligibility Criteria", hi: "सत्यापित पात्रता शर्तें" },
  "schemeDetails.eligibilityFallback": {
    en: "Eligibility details are not available yet for this scheme.",
    hi: "इस योजना के लिए अभी पात्रता विवरण उपलब्ध नहीं है।",
  },
  "schemeDetails.snapshot": { en: "Program Snapshot", hi: "योजना स्नैपशॉट" },
  "schemeDetails.maxBenefit": { en: "Maximum benefit", hi: "अधिकतम लाभ" },
  "schemeDetails.applicationDeadline": { en: "Application deadline", hi: "आवेदन अंतिम तिथि" },
  "schemeDetails.ministry": { en: "Ministry / Authority", hi: "मंत्रालय / विभाग" },
  "schemeDetails.notSpecified": { en: "Not specified", hi: "निर्दिष्ट नहीं" },
  "schemeDetails.openOrNotSpecified": { en: "Open or not specified", hi: "खुला है या निर्दिष्ट नहीं" },
  "schemeDetails.benefits": { en: "Key Benefits", hi: "योजना के मुख्य लाभ" },
  "schemeDetails.benefitsFallback": {
    en: "Benefit details are not available yet for this scheme.",
    hi: "इस योजना के लिए अभी लाभ विवरण उपलब्ध नहीं है।",
  },
  "schemeDetails.requiredDocs": { en: "Required Documents", hi: "आवश्यक दस्तावेज़" },
  "schemeDetails.requiredDocsSubtitle": {
    en: "Official documents specified for application verification",
    hi: "आवेदन सत्यापन के लिए आधिकारिक रूप से निर्धारित दस्तावेज़",
  },
  "schemeDetails.verificationNote": { en: "Official Verification & Local Rules", hi: "आधिकारिक सत्यापन एवं स्थानीय नियम" },
  "compare.back": { en: "← Back to Schemes", hi: "← योजनाओं पर वापस" },

  // Farmer Profile Card
  "profile.title": { en: "Farmer Profile", hi: "किसान प्रोफ़ाइल" },
  "profile.subtitle": {
    en: "Save your details once — Application Copilot uses it for eligibility on this scheme.",
    hi: "अपनी जानकारी एक बार सेव करें — उसी से पात्रता और योजना मूल्यांकन अपडेट होगा।",
  },
  "profile.save": { en: "Save Profile", hi: "प्रोफ़ाइल सेव करें" },
  "profile.saving": { en: "Saving...", hi: "सेव हो रहा है..." },
  "profile.name": { en: "Full Name", hi: "पूरा नाम" },
  "profile.namePlaceholder": { en: "e.g. Ramesh Kumar", hi: "जैसे: रमेश कुमार" },
  "profile.state": { en: "State", hi: "राज्य" },
  "profile.location": { en: "District / Village", hi: "ज़िला / गाँव" },
  "profile.locationPlaceholder": { en: "e.g. Ludhiana, Punjab", hi: "जैसे: लुधियाना, पंजाब" },
  "profile.category": { en: "Social Category", hi: "सामाजिक श्रेणी" },
  "profile.landholding": { en: "Landholding (Acres / Hectares)", hi: "ज़मीन का रकबा (एकड़ / हेक्टेयर)" },
  "profile.landholdingPlaceholder": { en: "e.g. 2.5 acres", hi: "जैसे: 2.5 एकड़" },
  "profile.cropType": { en: "Primary Crop", hi: "मुख्य फसल" },
  "profile.cropTypePlaceholder": { en: "e.g. Wheat, Rice", hi: "जैसे: गेहूं, धान" },
  "profile.incomeBand": { en: "Annual Income", hi: "वार्षिक आय" },
  "profile.businessType": { en: "Occupation / Activity", hi: "व्यवसाय / मुख्य गतिविधि" },
  "profile.savedCrops": { en: "Other Crops Grown", hi: "अन्य उगाई जाने वाली फसलें" },
  "profile.savedCropsPlaceholder": { en: "e.g. Mustard, Cotton", hi: "जैसे: सरसों, कपास" },
  "profile.saved": { en: "Profile saved successfully.", hi: "प्रोफ़ाइल सफलतापूर्वक सेव हो गई।" },

  // Application Copilot Panel
  "copilot.title": { en: "AI Application Copilot", hi: "आवेदन सहायक (पात्रता मार्गदर्शन)" },
  "copilot.subtitle": {
    en: "Rules-first guidance combining your profile, documents, and scheme criteria.",
    hi: "आपकी प्रोफ़ाइल, कागज़ात और योजना शर्तों को मिलाकर स्पष्ट मार्गदर्शन।",
  },
  "copilot.scorecard": { en: "Eligibility Scorecard", hi: "पात्रता परिणाम" },
  "copilot.documentReadiness": { en: "Document Readiness", hi: "कागज़ात तैयारी" },
  "copilot.checklist": { en: "Application Success Checklist", hi: "आवेदन चेकलिस्ट" },
  "copilot.matched": { en: "Why this fits you", hi: "यह आपके लिए क्यों उपयुक्त है" },
  "copilot.missing": { en: "Information still missing", hi: "बाकी बची जानकारी" },
  "copilot.risks": { en: "Things to watch out for", hi: "ध्यान देने योग्य बातें" },
  "copilot.steps": { en: "Next recommended steps", hi: "आगे के आवश्यक चरण" },
  "copilot.profileUsed": { en: "Profile details used", hi: "उपयोग की गई प्रोफ़ाइल" },
  "copilot.docsReady": { en: "documents ready", hi: "कागज़ात तैयार" },
  "copilot.likelyEligible": { en: "Likely Eligible", hi: "पात्र होने की संभावना" },
  "copilot.needsInfo": { en: "Needs More Info", hi: "और जानकारी चाहिए" },
  "copilot.atRisk": { en: "Possible Blocker", hi: "पात्रता में रुकावट संभव" },
  "copilot.dossier": { en: "Application Summary", hi: "आवेदन सारांश" },
  "copilot.dossierDesc": {
    en: "Export a reviewer-ready PDF with eligibility, documents, and next steps.",
    hi: "पात्रता, कागज़ात और अगले चरणों का सारांश पीडीएफ डाउनलोड करें।",
  },
  "copilot.exportDossier": { en: "Export PDF Summary", hi: "पीडीएफ सारांश डाउनलोड करें" },
  "copilot.exportSuccess": { en: "Application summary exported.", hi: "आवेदन सारांश डाउनलोड हो गया।" },
  "copilot.exportFailed": { en: "Could not export the summary.", hi: "सारांश डाउनलोड नहीं हो सका।" },

  // Help Page
  "help.title": { en: "How to use Smart Kisaan", hi: "स्मार्ट किसान कैसे चलाएँ" },
  "help.intro": {
    en: "Follow these steps. Use large buttons. You can switch Hindi and English anytime.",
    hi: "ये चरण अपनाएँ। बड़े बटन दबाएँ। हिन्दी और अंग्रेज़ी कभी भी बदल सकते हैं।",
  },
  "help.step1": { en: "1. Tap Government Schemes", hi: "1. सरकारी योजनाएँ दबाएँ" },
  "help.step1Desc": {
    en: "You will see a list of schemes. You can search or pick a state.",
    hi: "योजनाओं की सूची दिखेगी। आप खोज सकते हैं या राज्य चुन सकते हैं।",
  },
  "help.step2": { en: "2. Open one scheme", hi: "2. एक योजना खोलें" },
  "help.step2Desc": {
    en: "Read what the scheme is and who it is for.",
    hi: "पढ़ें कि योजना क्या है और किसके लिए है।",
  },
  "help.step3": { en: "3. Fill your farmer details", hi: "3. अपनी किसान जानकारी भरें" },
  "help.step3Desc": {
    en: "Write your state, crop, and land. Tap Save.",
    hi: "अपना राज्य, फसल और ज़मीन लिखें। सेव दबाएँ।",
  },
  "help.step4": { en: "4. Check eligibility", hi: "4. पात्रता देखें" },
  "help.step4Desc": {
    en: "The Application Copilot shows if the scheme may fit you, and what to do next.",
    hi: "आवेदन सहायक बताता है कि योजना आपके काम की हो सकती है या नहीं, और आगे क्या करें।",
  },
  "help.docsTitle": { en: "Papers you may need", hi: "जो कागज़ लग सकते हैं" },
  "help.docsIntro": {
    en: "Many farm schemes ask for these. The exact list is on each scheme page.",
    hi: "बहुत सी खेती योजनाओं में ये माँगे जाते हैं। सही सूची हर योजना के पेज पर है।",
  },
  "help.backHome": { en: "Back to Home", hi: "होम पर वापस" },
  "help.openSchemes": { en: "Open Government Schemes", hi: "सरकारी योजनाएँ खोलें" },

  // Phase Later (Upcoming) Page
  "phaseLater.comingSoon": { en: "coming soon", hi: "जल्द आ रहा है" },
  "phaseLater.desc": {
    en: "This feature is planned for a future phase and is not active in this prototype.",
    hi: "यह सुविधा आगामी चरण के लिए प्रस्तावित है और वर्तमान प्रोटोटाइप में सक्रिय नहीं है।",
  },
  "phaseLater.browseSchemes": { en: "Browse schemes", hi: "योजनाएँ देखें" },

  // Not Found Page
  "notFound.title": { en: "404 - Page Not Found", hi: "404 - पेज नहीं मिला" },
  "notFound.desc": {
    en: "The page you are looking for does not exist or has been moved.",
    hi: "आप जिस पेज को खोज रहे हैं वह मौजूद नहीं है या हटा दिया गया है।",
  },
  "notFound.returnHome": { en: "Return to Home", hi: "मुख्य पृष्ठ पर लौटें" },

  // Feature 4: Scheme Eligibility & Required-Document Checklist
  "eligibility.title": {
    en: "Scheme Eligibility & Document Checklist",
    hi: "योजना पात्रता एवं आवश्यक दस्तावेज़ चेकलिस्ट",
  },
  "eligibility.subtitle": {
    en: "Answer simple questions to see if you may meet basic criteria, and keep track of required papers.",
    hi: "सरल प्रश्नों के उत्तर देकर देखें कि क्या आप मूल मानदंड पूरे करते हैं, और ज़रूरी दस्तावेज़ तैयार रखें।",
  },
  "eligibility.disclaimer": {
    en: "Preliminary Guidance Only: This check is an indicative assessment based on published rules. It does not guarantee approval, grant official eligibility, or replace government verification.",
    hi: "केवल प्रारंभिक मार्गदर्शन: यह जाँच प्रकाशित नियमों पर आधारित अनुमानित मूल्यांकन है। यह सरकारी मंज़ूरी की गारंटी नहीं देती और न ही आधिकारिक प्रमाण पत्र का स्थान लेती है।",
  },
  "eligibility.selectSchemeLabel": {
    en: "Select a Government Scheme",
    hi: "सरकारी योजना चुनें",
  },
  "eligibility.selectSchemePlaceholder": {
    en: "-- Choose a Scheme to Check --",
    hi: "-- जाँच के लिए योजना चुनें --",
  },
  "eligibility.tabCheck": {
    en: "Eligibility Checker",
    hi: "पात्रता जाँच",
  },
  "eligibility.tabDocs": {
    en: "Document Checklist",
    hi: "दस्तावेज़ चेकलिस्ट",
  },
  "eligibility.questionsHeading": {
    en: "Eligibility Questions",
    hi: "पात्रता प्रश्न",
  },
  "eligibility.questionsSubtitle": {
    en: "Answer the questions below according to your farming profile. No personal information is stored or transmitted.",
    hi: "अपनी खेती के अनुसार नीचे दिए प्रश्नों के उत्तर दें। कोई भी व्यक्तिगत जानकारी सुरक्षित या भेजी नहीं जाती।",
  },
  "eligibility.answeredCount": {
    en: "Answered {answered} of {total} questions",
    hi: "{total} में से {answered} प्रश्नों के उत्तर दिए गए",
  },
  "eligibility.unansweredNote": {
    en: "Please answer all questions above to calculate your preliminary eligibility result.",
    hi: "प्रारंभिक परिणाम देखने के लिए कृपया ऊपर दिए गए सभी प्रश्नों के उत्तर दें।",
  },
  "eligibility.resultHeading": {
    en: "Preliminary Assessment Result",
    hi: "प्रारंभिक मूल्यांकन परिणाम",
  },
  "eligibility.stateMayMeet": {
    en: "May Meet Basic Criteria",
    hi: "प्राथमिक मानदंड पूरे हो सकते हैं",
  },
  "eligibility.stateMayNotMeet": {
    en: "May Not Meet Basic Criteria",
    hi: "प्राथमिक मानदंड पूरे नहीं होते प्रतीत होते",
  },
  "eligibility.stateNeedsVerification": {
    en: "More Information / Verification Required",
    hi: "अतिरिक्त जानकारी या आधिकारिक सत्यापन आवश्यक",
  },
  "eligibility.criteriaMatched": {
    en: "Criteria Appearing to Match:",
    hi: "अनुकूल पाए गए मानदंड:",
  },
  "eligibility.criteriaIssues": {
    en: "Conditions Inconsistent or Requiring Attention:",
    hi: "ध्यान देने योग्य या असंगत शर्तें:",
  },
  "eligibility.nextSteps": {
    en: "Recommended Next Steps:",
    hi: "सुझाए गए अगले कदम:",
  },
  "eligibility.resetAnswers": {
    en: "Reset Answers",
    hi: "उत्तर रीसेट करें",
  },
  "eligibility.viewChecklistForScheme": {
    en: "View Required Documents Checklist",
    hi: "इस योजना की आवश्यक दस्तावेज़ चेकलिस्ट देखें",
  },
  "eligibility.checkEligibilityBtn": {
    en: "Check Eligibility",
    hi: "पात्रता जाँचें",
  },
  "eligibility.officialPortal": {
    en: "Visit Official Scheme Portal",
    hi: "आधिकारिक योजना पोर्टल पर जाएँ",
  },
  "eligibility.officialPortalAria": {
    en: "(opens in a new tab)",
    hi: "(नए टैब में खुलता है)",
  },
  "eligibility.officialVerificationNote": {
    en: "Official government portal for verified rules, operational guidelines, and online application:",
    hi: "सत्यापित नियमों, दिशा-निर्देशों और ऑनलाइन आवेदन हेतु आधिकारिक सरकारी पोर्टल:",
  },
  "eligibility.noSchemeSelected": {
    en: "Please select an agricultural scheme above to start checking eligibility.",
    hi: "पात्रता जाँचने के लिए कृपया ऊपर से एक कृषि योजना चुनें।",
  },
  "eligibility.exploreAllSchemes": {
    en: "Browse All Schemes",
    hi: "सभी योजनाएँ देखें",
  },
  "checklist.heading": {
    en: "Required Documents Checklist",
    hi: "आवश्यक दस्तावेज़ चेकलिस्ट",
  },
  "checklist.subtitle": {
    en: "Officially specified documents for this scheme. Check them off as you collect them.",
    hi: "इस योजना हेतु आधिकारिक रूप से निर्धारित दस्तावेज़। कागज़ात जुटाते समय उन्हें टिक करते जाएँ।",
  },
  "checklist.disclaimer": {
    en: "Important: Checking off documents here is solely for your personal preparation. It does NOT submit, upload, or file any papers with the government.",
    hi: "महत्वपूर्ण: यहाँ टिक करने से केवल आपकी व्यक्तिगत तैयारी की ट्रैकिंग होती है। इससे कोई भी कागज़ सरकार के पास जमा या अपलोड नहीं होता।",
  },
  "checklist.progressLabel": {
    en: "Preparation Progress:",
    hi: "तैयारी की प्रगति:",
  },
  "checklist.readyCount": {
    en: "{ready} of {total} documents ready ({pct}%)",
    hi: "{total} में से {ready} दस्तावेज़ तैयार ({pct}%)",
  },
  "checklist.mandatoryBadge": {
    en: "Mandatory",
    hi: "अनिवार्य",
  },
  "checklist.conditionalBadge": {
    en: "Conditional / If Applicable",
    hi: "शर्तिया / यदि लागू हो",
  },
  "checklist.resetBtn": {
    en: "Reset Checklist",
    hi: "चेकलिस्ट रीसेट करें",
  },
  "checklist.allMandatoryReady": {
    en: "All mandatory documents are marked ready! Ensure legible physical copies and Aadhaar bank linking are in place before applying.",
    hi: "सभी अनिवार्य दस्तावेज़ तैयार हैं! आवेदन करने से पहले स्पष्ट प्रतियां और आधार बैंक लिंकिंग सुनिश्चित कर लें।",
  },
  "checklist.whyNeeded": {
    en: "Official requirement guidance:",
    hi: "आधिकारिक आवश्यकता निर्देश:",
  },
  "checklist.empty": {
    en: "No specific documents listed for this scheme.",
    hi: "इस योजना के लिए कोई विशिष्ट दस्तावेज़ सूचीबद्ध नहीं हैं।",
  },

  // Crop Disease Detection (Feature 5)
  "crop.title": { en: "Crop Disease Detection", hi: "फसल रोग की पहचान" },
  "crop.portalBadge": { en: "Local Foliage Health Screening", hi: "ऑन-डिवाइस पत्ती स्वास्थ्य परीक्षण" },
  "crop.subtitle": {
    en: "Upload or capture a photo of a crop leaf for instant, offline foliar screening. Runs entirely inside your browser — 100% private.",
    hi: "पत्ती की फोटो अपलोड या कैप्चर करके तुरंत ऑफ़लाइन स्वास्थ्य परीक्षण करें। पूरी तरह आपके ब्राउज़र में चलता है — 100% सुरक्षित।",
  },
  "crop.inputHeading": { en: "Provide a Crop Leaf Photo", hi: "फसल की पत्ती की फोटो दें" },
  "crop.inputSubtitle": {
    en: "Select a clear photo of an affected leaf, or capture one directly using your camera.",
    hi: "प्रभावित पत्ती की स्पष्ट फोटो चुनें या अपने कैमरे से सीधे फोटो खींचें।",
  },
  "crop.uploadBtn": { en: "Choose Leaf Photo", hi: "पत्ती की फोटो चुनें" },
  "crop.cameraBtn": { en: "Take Photo with Camera", hi: "कैमरे से फोटो लें" },
  "crop.fileHint": {
    en: "Supports JPG, JPEG, PNG, or WebP up to 10 MB. Camera access is requested only when you tap 'Take Photo'.",
    hi: "JPG, JPEG, PNG या WebP फ़ाइल 10 MB तक स्वीकार्य। कैमरा अनुमति केवल 'कैमरे से फोटो लें' दबाने पर ही माँगी जाती है।",
  },
  "crop.replaceBtn": { en: "Replace Photo", hi: "फोटो बदलें" },
  "crop.removeBtn": { en: "Remove Photo", hi: "फोटो हटाएं" },
  "crop.analyzeBtn": { en: "Analyze Leaf Health", hi: "पत्ती के स्वास्थ्य की जाँच करें" },
  "crop.analyzing": { en: "Analyzing foliage pixels...", hi: "पत्ती के पिक्सल का विश्लेषण हो रहा है..." },
  "crop.reanalyzeBtn": { en: "Re-analyze Image", hi: "पुनः जाँच करें" },
  "crop.sampleHeading": { en: "Or test with verified sample leaves:", hi: "या जांची गई नमूना पत्तियों से परीक्षण करें:" },
  "crop.sampleHealthy": { en: "Healthy Leaf", hi: "स्वस्थ पत्ती" },
  "crop.sampleBlight": { en: "Leaf Blight / Spots", hi: "झुलसा / काले धब्बे" },
  "crop.sampleChlorosis": { en: "Yellowing / Chlorosis", hi: "पीलापन / क्लोरोसिस" },
  "crop.resultHeading": { en: "Foliage Health Results", hi: "पत्ती स्वास्थ्य परिणाम" },
  "crop.confidenceLabel": { en: "Analysis Confidence:", hi: "विश्वसनीयता दर:" },
  "crop.severityLabel": { en: "Severity Level:", hi: "गंभीरता स्तर:" },
  "crop.severityNone": { en: "None (Healthy)", hi: "कोई नहीं (स्वस्थ)" },
  "crop.severityLow": { en: "Mild / Early Stage", hi: "हल्की / प्रारंभिक अवस्था" },
  "crop.severityMedium": { en: "Moderate", hi: "मध्यम" },
  "crop.severityHigh": { en: "Severe / Spreading", hi: "गंभीर / फैलने योग्य" },
  "crop.severityUncertain": { en: "Uncertain", hi: "अनिश्चित" },
  "crop.metricsHeading": { en: "Foliar Metrics Breakdown", hi: "पर्ण मैट्रिक्स विवरण" },
  "crop.leafCoverage": { en: "Leaf Coverage in Image", hi: "छवि में पत्ती का क्षेत्र" },
  "crop.healthyTissue": { en: "Healthy Green Pigment", hi: "स्वस्थ हरा वर्णक" },
  "crop.chlorosisTissue": { en: "Yellowing / Chlorosis", hi: "पीलापन / क्लोरोसिस" },
  "crop.necrosisTissue": { en: "Necrotic / Blight Lesions", hi: "काले-भूरे / सूखे धब्बे" },
  "crop.hydrationScore": { en: "Foliar Hydration Balance", hi: "पत्ती जलयोजन संतुलन" },
  "crop.explanationHeading": { en: "What This Indicates", hi: "इसका क्या अर्थ है" },
  "crop.recommendationsHeading": { en: "Recommended Safe Practical Steps", hi: "अनुशंसित सुरक्षित व्यावहारिक कदम" },
  "crop.disclaimerTitle": { en: "Important Farmer Advisory & Scope", hi: "महत्वपूर्ण किसान सलाह एवं दायरा" },
  "crop.disclaimerBody": {
    en: "This Phase 1 prototype performs on-device chromatic and structural pixel analysis to help farmers screen foliar symptoms. It is an educational assistive tool and not an official botanical lab diagnosis. Do NOT spray synthetic pesticides, herbicides, or fungicides without in-person confirmation from an authorized agricultural officer or agronomist.",
    hi: "यह फेज़ 1 प्रोटोटाइप पत्तियों के लक्षणों की प्राथमिक जाँच में सहायता के लिए ऑन-डिवाइस पिक्सल विश्लेषण करता है। यह एक शैक्षणिक सहायक टूल है, आधिकारिक प्रयोगशाला निदान नहीं। अधिकृत कृषि अधिकारी या विशेषज्ञ की पुष्टि के बिना किसी भी कीटनाशक या रासायनिक दवा का छिड़काव न करें।",
  },
  "crop.privacyGuarantee": {
    en: "100% Client-Side Privacy: Images are processed entirely inside your browser and never transmitted over the internet.",
    hi: "100% ऑन-डिवाइस गोपनीयता: छवियां पूरी तरह आपके ब्राउज़र में जांची जाती हैं और कभी भी इंटरनेट पर नहीं भेजी जातीं।",
  },
  "crop.kvkHelp": {
    en: "Need in-person agronomist advice? Call Kisan Call Centre (Toll-Free 1800-180-1551) or visit your nearest Krishi Vigyan Kendra (KVK).",
    hi: "विशेषज्ञ कृषि सलाह चाहिए? किसान कॉल सेंटर (टोल-फ्री 1800-180-1551) पर कॉल करें या नज़दीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।",
  },
  "crop.lossCompensation": {
    en: "Severe crop damage? Check eligibility for PMFBY (Pradhan Mantri Fasal Bima Yojana) to register loss claims within 72 hours of damage.",
    hi: "फसल का भारी नुकसान? 72 घंटे के भीतर नुकसान दर्ज कराने हेतु पीएम फसल बीमा योजना (PMFBY) की पात्रता देखें।",
  },
  "crop.checkPmfby": { en: "Check PMFBY Eligibility", hi: "पीएम फसल बीमा पात्रता जाँचें" },
  "crop.modelInfoHeading": { en: "Phase 1 Engine Architecture", hi: "फेज़ 1 इंजन की बनावट" },

  // Basic Accessibility Controls (Feature 6)
  "a11y.toolbarLabel": { en: "Accessibility controls", hi: "सुगमता नियंत्रण" },
  "a11y.textSize": { en: "Text Size", hi: "अक्षर आकार" },
  "a11y.normal": { en: "Normal", hi: "सामान्य" },
  "a11y.large": { en: "Large", hi: "बड़ा" },
  "a11y.extraLarge": { en: "Extra Large", hi: "अति बड़ा" },
  "a11y.textSizeAria": { en: "Text size: {size}", hi: "अक्षर आकार: {size}" },
  "a11y.contrast": { en: "Contrast", hi: "कंट्रास्ट" },
  "a11y.toggleHighContrast": { en: "Toggle High Contrast", hi: "उच्च कंट्रास्ट बदलें" },
  "a11y.highContrastEnabled": { en: "High Contrast (Active)", hi: "उच्च कंट्रास्ट (सक्रिय)" },
  "a11y.standardContrast": { en: "Standard Contrast", hi: "सामान्य कंट्रास्ट" },
  "a11y.reduceMotion": { en: "Reduce Motion", hi: "मोशन कम करें" },
  "a11y.reduceMotionDesc": {
    en: "Turns off animations and sliding effects for a calmer view.",
    hi: "एनिमेशन और स्लाइड प्रभाव बंद करें।",
  },
  "a11y.help": { en: "Accessibility Help", hi: "सुगमता सहायता" },
  "a11y.dialogTitle": { en: "Accessibility Support & Settings", hi: "सुगमता सहायता एवं सेटिंग्स" },
  "a11y.dialogIntro": {
    en: "Smart Kisaan is designed to be accessible, easy to read, and fully navigable using a keyboard or screen reader.",
    hi: "स्मार्ट किसान को सुगम, पढ़ने में आसान और कीबोर्ड या स्क्रीन रीडर से पूरी तरह चलाने योग्य बनाया गया है।",
  },
  "a11y.keyboardGuideTitle": { en: "Keyboard Navigation Guide", hi: "कीबोर्ड नेविगेशन निर्देश" },
  "a11y.keyboardTab": {
    en: "Use Tab and Shift+Tab to jump between buttons, links, and forms.",
    hi: "बटन, लिंक और फ़ॉर्म के बीच जाने के लिए Tab और Shift+Tab का उपयोग करें।",
  },
  "a11y.keyboardEnter": {
    en: "Press Enter or Spacebar to activate the focused button or link.",
    hi: "चयनित बटन या लिंक को दबाने के लिए Enter या Space दबाएँ।",
  },
  "a11y.keyboardEsc": {
    en: "Press Escape (Esc) to close dialogs, popups, or this help window.",
    hi: "डायलॉग या यह सहायता खिड़की बंद करने के लिए Escape (Esc) दबाएँ।",
  },
  "a11y.skipLinkGuide": {
    en: "Press Tab immediately after page load to reveal the 'Skip to main content' shortcut.",
    hi: "पेज लोड होते ही Tab दबाने पर 'सीधे मुख्य सामग्री पर जाएँ' लिंक दिखाई देता है।",
  },
  "a11y.phoneAssistanceTitle": { en: "Need Phone Voice Assistance?", hi: "फोन पर बोलकर सहायता चाहिए?" },
  "a11y.phoneAssistanceDesc": {
    en: "If you have difficulty reading or using the screen, call the national Kisan Call Centre toll-free at 1800-180-1551 for direct guidance from an agricultural advisor.",
    hi: "यदि आपको स्क्रीन पढ़ने में कठिनाई हो रही है, तो कृषि सलाहकार से सीधे मार्गदर्शन पाने के लिए किसान कॉल सेंटर टोल-फ्री 1800-180-1551 पर कॉल करें।",
  },
  "a11y.callHelpline": {
    en: "Call Kisan Helpline (Toll-Free 1800-180-1551)",
    hi: "किसान हेल्पलाइन पर कॉल करें (टोल-फ्री 1800-180-1551)",
  },
  "a11y.reset": { en: "Reset Accessibility Settings", hi: "सुगमता सेटिंग्स रीसेट करें" },
  "a11y.close": { en: "Close Window", hi: "खिड़की बंद करें" },
  "a11y.liveAnnounceTextSize": { en: "Text size changed to {size}", hi: "अक्षर आकार बदलकर {size} कर दिया गया" },
  "a11y.liveAnnounceContrastOn": { en: "High contrast mode activated", hi: "उच्च कंट्रास्ट मोड सक्रिय किया गया" },
  "a11y.liveAnnounceContrastOff": { en: "Standard contrast restored", hi: "सामान्य कंट्रास्ट पुनर्स्थापित किया गया" },
  "a11y.liveAnnounceMotionOn": { en: "Reduced motion enabled", hi: "मोशन कम करना सक्रिय किया गया" },
  "a11y.liveAnnounceMotionOff": { en: "Standard motion restored", hi: "सामान्य मोशन पुनर्स्थापित किया गया" },
  "a11y.liveAnnounceReset": {
    en: "Accessibility settings reset to default",
    hi: "सुगमता सेटिंग्स डिफ़ॉल्ट पर रीसेट कर दी गईं",
  },

  // Footer
  "footer.copyright": { en: "© 2026 Smart Kisaan", hi: "© 2026 स्मार्ट किसान" },
  "footer.accessibility": { en: "Accessibility", hi: "सुगमता (पहुंच)" },
  "footer.privacy": { en: "Privacy Policy", hi: "गोपनीयता नीति" },
  "footer.terms": { en: "Terms of Service", hi: "सेवा की शर्तें" },
  "footer.contact": { en: "Contact Us", hi: "संपर्क करें" },

  // --- Phase 2: Features 7–12 Translations ---

  // Feature 7: Deaf and Hard-of-Hearing Support (Captions, Transcripts, Visual Alerts)
  "captions.title": { en: "Audio Captions & Text Transcript", hi: "ऑडियो सबटाइटल और लिखित प्रतिलिपि" },
  "captions.viewTranscript": { en: "View Written Transcript", hi: "बोले गए शब्द पढ़ें (लिखित रूप)" },
  "captions.hideTranscript": { en: "Hide Transcript", hi: "लिखित शब्द छिपाएँ" },
  "captions.copyTranscript": { en: "Copy Text", hi: "टेक्स्ट कॉपी करें" },
  "captions.copied": { en: "Copied to clipboard!", hi: "कॉपी हो गया!" },
  "captions.statusPlaying": { en: "Audio playing with live subtitles", hi: "ऑडियो और सबटाइटल सक्रिय हैं" },
  "captions.statusPaused": { en: "Audio paused", hi: "ऑडियो रुका हुआ है" },
  "captions.visualAlternativeNotice": {
    en: "Visual Alternative: Everything spoken is displayed here as readable text for hearing-impaired users.",
    hi: "दृश्य विकल्प: जो कुछ भी बोला जा रहा है, वह श्रवण दिव्यांग उपयोगकर्ताओं के लिए यहाँ स्पष्ट लिखा हुआ है।",
  },
  "captions.liveSpokenText": { en: "Currently speaking:", hi: "वर्तमान में बोला जा रहा है:" },

  // Visual Event Notifications (Feature 7)
  "notify.uploadSuccess": { en: "Leaf image selected successfully", hi: "पत्ती की तस्वीर सफलतापूर्वक चुनी गई" },
  "notify.detectionComplete": { en: "Crop leaf analysis completed", hi: "फसल पत्ती का विश्लेषण पूरा हो गया" },
  "notify.eligibilityComplete": { en: "Eligibility evaluation completed", hi: "पात्रता मूल्यांकन सफलतापूर्वक पूरा हुआ" },
  "notify.formSaved": { en: "Profile details saved successfully", hi: "प्रोफ़ाइल विवरण सफलतापूर्वक सुरक्षित हो गया" },
  "notify.dossierReady": { en: "PDF Dossier generated successfully", hi: "आवेदन सारांश पीडीएफ तैयार हो गई है" },
  "notify.dismiss": { en: "Dismiss notice", hi: "सूचना हटाएँ" },

  // Feature 8: Blind and Visually Impaired Support (Section TTS Player)
  "tts.listen": { en: "Listen to this information", hi: "यह जानकारी बोलकर सुनें" },
  "tts.listenSection": { en: "Listen to section", hi: "यह भाग सुनें" },
  "tts.pause": { en: "Pause audio", hi: "आवाज़ रोकें" },
  "tts.resume": { en: "Resume audio", hi: "आवाज़ फिर से चलाएँ" },
  "tts.stop": { en: "Stop audio", hi: "आवाज़ बंद करें" },
  "tts.playing": { en: "Reading aloud...", hi: "बोलकर सुनाया जा रहा है..." },
  "tts.paused": { en: "Speech paused", hi: "आवाज़ रुकी हुई है" },
  "tts.stopped": { en: "Audio stopped", hi: "आवाज़ बंद है" },
  "tts.speed": { en: "Reading speed", hi: "पढ़ने की गति" },
  "tts.rateNormal": { en: "Normal speed (1.0x)", hi: "सामान्य गति (1.0x)" },
  "tts.rateSlow": { en: "Calm speed (0.85x)", hi: "धीमी गति (0.85x)" },
  "tts.audioNotSupported": {
    en: "Speech synthesis is not supported on this browser.",
    hi: "इस ब्राउज़र में बोलने की सुविधा उपलब्ध नहीं है।",
  },

  // Feature 9: Voice Input and Speech-to-Text
  "voiceInput.start": { en: "Speak to search (Voice input)", hi: "बोलकर खोजें (माइक से बोलें)" },
  "voiceInput.stop": { en: "Stop voice recording", hi: "माइक बंद करें" },
  "voiceInput.listening": { en: "Listening... Please speak now", hi: "सुन रहे हैं... कृपया अब बोलें" },
  "voiceInput.processing": { en: "Converting voice to text...", hi: "आवाज़ को शब्दों में बदला जा रहा है..." },
  "voiceInput.speakNow": { en: "Listening to your voice", hi: "आपकी आवाज़ सुनी जा रही है" },
  "voiceInput.permissionDenied": {
    en: "Microphone access was denied. Please allow microphone permissions in your browser or type manually.",
    hi: "माइक्रोफ़ोन की अनुमति अस्वीकृत है। कृपया ब्राउज़र में अनुमति दें या लिखकर खोजें।",
  },
  "voiceInput.notSupported": {
    en: "Voice recognition is not supported in this browser. Please type your query.",
    hi: "इस ब्राउज़र में आवाज़ पहचान समर्थित नहीं है। कृपया लिखकर खोजें।",
  },
  "voiceInput.noSpeech": {
    en: "No voice was detected. Please try speaking again or type manually.",
    hi: "कोई आवाज़ नहीं सुनाई दी। कृपया दोबारा बोलें या कीबोर्ड से टाइप करें।",
  },
  "voiceInput.error": {
    en: "Voice input encountered an error. You can type using your keyboard.",
    hi: "आवाज़ इनपुट में त्रुटि हुई। आप कीबोर्ड से टाइप कर सकते हैं।",
  },
  "voiceInput.manualAlternative": {
    en: "Manual typing is always available as an alternative.",
    hi: "कीबोर्ड से लिखकर खोजना हमेशा उपलब्ध है।",
  },
  "voiceInput.reviewText": {
    en: "You can review and edit recognized text below before submitting:",
    hi: "आप खोज करने से पहले नीचे दिए गए शब्दों को बदल या संपादित कर सकते हैं:",
  },

  // Feature 10: Illiteracy and Low-Literacy Support (Pictorial Guidance & Step Wizard)
  "wizard.launchWizard": { en: "Interactive Farmer Guide (Step-by-Step)", hi: "सरल किसान मार्गदर्शिका (चरण-दर-चरण)" },
  "wizard.title": { en: "Step-by-Step Guide for Farmers", hi: "किसानों के लिए सरल चरण-दर-चरण मार्गदर्शिका" },
  "wizard.subtitle": {
    en: "Simple picture-guided walkthrough explaining how to use all Smart Kisaan features.",
    hi: "चित्रों और आवाज़ के साथ आसान मार्गदर्शिका — स्मार्ट किसान की सभी सुविधाएँ समझें।",
  },
  "wizard.stepOf": { en: "Step {current} of {total}", hi: "चरण {current} / {total}" },
  "wizard.next": { en: "Next Step", hi: "अगला चरण" },
  "wizard.prev": { en: "Previous Step", hi: "पिछला चरण" },
  "wizard.finish": { en: "Close Guide", hi: "गाइड समाप्त करें" },
  "wizard.openFeature": { en: "Go to this Feature", hi: "सीधे इस सेवा पर जाएँ" },

  "wizard.step1Title": { en: "1. Find Government Schemes", hi: "1. सरकारी योजना खोजना" },
  "wizard.step1Desc": {
    en: "Browse verified schemes like PM-Kisan, Crop Insurance (PMFBY), and Solar Pumps (KUSUM). Tap on any card to read details.",
    hi: "पीएम-किसान, फसल बीमा और सोलर पंप जैसी सरकारी योजनाएँ देखें। विवरण जानने के लिए किसी भी कार्ड पर टैप करें।",
  },
  "wizard.step1Action": { en: "Explore Schemes", hi: "योजनाएँ देखें" },

  "wizard.step2Title": { en: "2. Check Your Scheme Eligibility", hi: "2. योजना की पात्रता जाँचना" },
  "wizard.step2Desc": {
    en: "Answer simple questions about your land size and state to find out if a scheme fits your farm.",
    hi: "अपनी ज़मीन और राज्य से जुड़े आसान सवालों के जवाब देकर जानें कि आप योजना के पात्र हैं या नहीं।",
  },
  "wizard.step2Action": { en: "Check Eligibility", hi: "पात्रता जाँचें" },

  "wizard.step3Title": { en: "3. Prepare Required Documents", hi: "3. ज़रूरी सरकारी कागज़ात समझना" },
  "wizard.step3Desc": {
    en: "Keep your Aadhaar card, Land Record (Khatauni/Khasra), and Bank Passbook ready. Use our checklist so no paper is missed.",
    hi: "आधार कार्ड, ज़मीन के कागज़ (खसरा/खतौनी) और बैंक पासबुक तैयार रखें। चेकलिस्ट से टिक करें ताकि कोई कागज़ न छूटे।",
  },
  "wizard.step3Action": { en: "View Checklist", hi: "कागज़ात चेकलिस्ट खोलें" },

  "wizard.step4Title": { en: "4. Photograph Crop Leaf for Health Check", hi: "4. पत्ती की फोटो से रोग पहचानना" },
  "wizard.step4Desc": {
    en: "Take a clear picture of any yellowing or spotted crop leaf using your mobile camera or upload from gallery.",
    hi: "खराब या पीली पत्ती की अपने मोबाइल कैमरे से साफ़ फोटो लें या गैलरी से अपलोड करें।",
  },
  "wizard.step4Action": { en: "Open Crop Doctor", hi: "फसल जाँच खोलें" },

  "wizard.step5Title": { en: "5. Understand Disease Result & Remedies", hi: "5. रोग का परिणाम और जैविक उपचार" },
  "wizard.step5Desc": {
    en: "Read simple organic remedies like Neem Oil spray or consult the toll-free Kisan Helpline 1800-180-1551.",
    hi: "नीम तेल जैसे आसान जैविक उपचार जानें या टोल-फ्री किसान हेल्पलाइन 1800-180-1551 पर सलाह लें।",
  },
  "wizard.step5Action": { en: "Understand Diagnosis", hi: "उपचार जानकारी समझें" },

  "wizard.step6Title": { en: "6. Download PDF Application Dossier", hi: "6. आवेदन सारांश पीडीएफ डाउनलोड करना" },
  "wizard.step6Desc": {
    en: "Download a ready-to-print PDF dossier with your verified checklist and scheme links to take to your local CSC center.",
    hi: "अपनी चेकलिस्ट और योजना की जानकारी वाली एक साफ़ पीडीएफ डाउनलोड करें और नज़दीकी सीएससी (CSC) सेंटर ले जाएँ।",
  },
  "wizard.step6Action": { en: "Prepare Dossier", hi: "पीडीएफ सारांश बनाएँ" },

  // Feature 11: Mobility & Speech Accessibility
  "mobility.keyboardNavTitle": { en: "Keyboard and Motor Accessibility", hi: "कीबोर्ड और मोटर सुगमता" },
  "mobility.keyboardNavDesc": {
    en: "All controls have large 48px touch targets, visible focus borders, and can be operated entirely with Tab, Enter, Space, and Escape.",
    hi: "सभी बटन 48px के बड़े आकार, स्पष्ट बॉर्डर के साथ हैं और इन्हें Tab, Enter, Space और Escape से आसानी से चलाया जा सकता है।",
  },
  "mobility.noDragDrop": {
    en: "No mouse dragging required: click or press Enter on any file button to select files.",
    hi: "माउस ड्रैग की ज़रूरत नहीं: फ़ाइल चुनने के लिए सीधे बटन दबाएँ।",
  },
  "mobility.noTimeLimits": {
    en: "No countdown timers: you can take as much time as needed to read and complete forms.",
    hi: "कोई समय सीमा नहीं: आप आराम से बिना किसी जल्दबाज़ी के जानकारी पढ़ और भर सकते हैं।",
  },

  // Feature 12: Document Assistance and PDF Dossier
  "docAssist.guideHeading": { en: "Farmer Document Guide & Preparation", hi: "किसान दस्तावेज़ मार्गदर्शिका एवं तैयारी" },
  "docAssist.guideSubtitle": {
    en: "Learn what common farm documents mean, why they are required for schemes, and how to obtain them.",
    hi: "जानें कि सरकारी योजनाओं में कौन से कागज़ात लगते हैं, उनकी क्या ज़रूरत है और वे कहाँ से मिलते हैं।",
  },
  "docAssist.commonDocsTitle": { en: "Key Documents Explained", hi: "प्रमुख सरकारी कागज़ात की सरल व्याख्या" },
  "docAssist.howToGet": { en: "How and where to obtain:", hi: "कहाँ और कैसे प्राप्त करें:" },
  "docAssist.whyNeeded": { en: "Why this document is required:", hi: "यह दस्तावेज़ क्यों आवश्यक है:" },
  "docAssist.uploadFile": { en: "Select Document File (Optional Local Check)", hi: "दस्तावेज़ फ़ाइल चुनें (स्थानीय जाँच)" },
  "docAssist.removeFile": { en: "Remove File", hi: "फ़ाइल हटाएँ" },
  "docAssist.fileSelected": { en: "File selected:", hi: "चुनी गई फ़ाइल:" },
  "docAssist.fileValid": { en: "Valid document file (Local check passed)", hi: "मान्य फ़ाइल (स्थानीय जाँच सफल)" },
  "docAssist.fileInvalidType": {
    en: "Invalid file type. Please select a JPG, PNG, WEBP, or PDF document.",
    hi: "अमान्य फ़ाइल प्रकार। कृपया JPG, PNG, WEBP या PDF फ़ाइल चुनें।",
  },
  "docAssist.fileTooLarge": {
    en: "File is too large (exceeds 5 MB). Please select a smaller document file.",
    hi: "फ़ाइल का आकार 5 MB से अधिक है (फ़ाइल बहुत बड़ी है)। कृपया छोटी फ़ाइल चुनें।",
  },
  "docAssist.localPrivacyNotice": {
    en: "Privacy Guarantee: Selected document files are validated locally inside your browser and are NEVER uploaded to any external server.",
    hi: "गोपनीयता सुरक्षा: चुनी गई फ़ाइलें आपके ब्राउज़र में ही जांची जाती हैं और कभी भी किसी बाहरी सर्वर पर नहीं भेजी जाती हैं।",
  },

  // PDF Dossier Export & Review Dialog (Feature 12)
  "dossier.reviewTitle": { en: "Application Dossier Summary (PDF Preview)", hi: "आवेदन सारांश पूर्वावलोकन (पीडीएफ)" },
  "dossier.reviewSubtitle": {
    en: "Review your scheme checklist, eligibility result, and preparation notes before downloading the PDF.",
    hi: "पीडीएफ डाउनलोड करने से पहले अपनी योजना चेकलिस्ट, पात्रता परिणाम और तैयारी नोट की समीक्षा करें।",
  },
  "dossier.downloadPdfBtn": { en: "Download PDF Dossier", hi: "आवेदन सारांश पीडीएफ डाउनलोड करें" },
  "dossier.generating": { en: "Generating Clean PDF...", hi: "पीडीएफ तैयार हो रही है..." },
  "dossier.disclaimerHeading": { en: "Preparation Aid Notice", hi: "तैयारी सहायता सूचना" },
  "dossier.disclaimerText": {
    en: "This dossier is generated as a personal preparation aid to help you organize documents. It is NOT an official government approval or application submission.",
    hi: "यह दस्तावेज़ सारांश केवल आपकी कागज़ात तैयारी में मदद के लिए है। यह कोई आधिकारिक सरकारी स्वीकृति या आवेदन पत्र नहीं है।",
  },
  "dossier.readyDocs": { en: "Ready / Verified Documents:", hi: "तैयार / उपलब्ध कागज़ात:" },
  "dossier.pendingDocs": { en: "Pending Documents to Arrange:", hi: "बाकी बचे कागज़ात (जो जुटाने हैं):" },
  "dossier.schemeDetailsSection": { en: "Scheme Details & Benefits", hi: "योजना का विवरण एवं लाभ" },
  "dossier.officialLink": { en: "Official Portal:", hi: "आधिकारिक पोर्टल लिंक:" },
  "dossier.helpline": { en: "Kisan Support Helpline:", hi: "किसान सहायता हेल्पलाइन:" },
  "dossier.generatedOn": { en: "Generated on:", hi: "तैयार किया गया दिनांक:" },

  // Authentication & Returning Farmers
  "auth.signIn": { en: "Sign In", hi: "साइन इन करें" },
  "auth.welcomeBack": { en: "Welcome Back", hi: "पुनः स्वागत है" },
  "auth.join": { en: "Join Smart Kisaan", hi: "स्मार्ट किसान से जुड़ें" },
  "auth.signInDesc": { en: "Sign in to access your farmer account", hi: "अपने किसान खाते में साइन इन करें" },
  "auth.signUpDesc": { en: "Create your farmer account", hi: "अपना किसान खाता बनाएँ" },
  "auth.createAccount": { en: "Create Account", hi: "खाता बनाएँ" },
  "auth.email": { en: "Email", hi: "ईमेल" },
  "auth.password": { en: "Password", hi: "पासवर्ड" },
  "auth.fullName": { en: "Full Name", hi: "पूरा नाम" },
  "auth.noAccount": { en: "Don't have an account?", hi: "खाता नहीं है?" },
  "auth.haveAccount": { en: "Already have an account?", hi: "पहले से खाता है?" },
  "auth.signUp": { en: "Sign Up", hi: "साइन अप करें" },

  // Accessible Farmer Registration & Personalized Setup
  "reg.bannerTitle": {
    en: "New Farmer? Start Here: Accessible Registration",
    hi: "नए किसान? यहाँ से शुरू करें: सुगम पंजीकरण",
  },
  "reg.bannerSubtitle": {
    en: "Select your preferred assistance options so Smart Kisaan automatically adapts to your visual, hearing, reading, or physical needs.",
    hi: "अपनी आवश्यकता अनुसार सहायता विकल्प चुनें ताकि स्मार्ट किसान आपके देखने, सुनने, पढ़ने या चलाने के अनुकूल काम करे।",
  },
  "reg.startBtn": { en: "Start Accessible Registration", hi: "सुगम पंजीकरण शुरू करें" },
  "reg.alreadyRegistered": { en: "Already registered? Sign In", hi: "पहले से पंजीकृत हैं? साइन इन करें" },
  "reg.pageTitle": { en: "Accessible Farmer Registration", hi: "सुगम किसान पंजीकरण" },
  "reg.pageSubtitle": {
    en: "Tell us how you prefer to interact so we can set up the application for you.",
    hi: "हमें बताएं कि आप इस ऐप को कैसे चलाना चाहते हैं ताकि हम इसे आपके लिए अनुकूल बना सकें।",
  },
  "reg.stepIndicator": { en: "Step {current} of {total}", hi: "चरण {current} / {total}" },

  // Steps Titles
  "reg.step1Title": { en: "1. Basic Information", hi: "1. सामान्य जानकारी" },
  "reg.step1Desc": {
    en: "Enter your name, preferred language, and mobile number. You can speak or type your name.",
    hi: "अपना नाम, पसंदीदा भाषा और मोबाइल नंबर दर्ज करें। आप नाम बोलकर या लिखकर भर सकते हैं।",
  },
  "reg.step2Title": { en: "2. Assistance Requirements", hi: "2. सहायता आवश्यकताएँ" },
  "reg.step2Desc": {
    en: "What kind of assistance would make this application easier for you to use? You can select multiple options.",
    hi: "इस ऐप को आसान बनाने के लिए आपको किस प्रकार की सहायता चाहिए? आप एक से अधिक विकल्प चुन सकते हैं।",
  },
  "reg.step3Title": { en: "3. Preferred Interaction Method", hi: "3. ऐप चलाने का पसंदीदा तरीका" },
  "reg.step3Desc": {
    en: "Choose the main way you prefer to interact with the application.",
    hi: "ऐप चलाने का अपना मुख्य पसंदीदा तरीका चुनें।",
  },
  "reg.step4Title": { en: "4. Review & Automatic Setup", hi: "4. समीक्षा एवं स्वतः सेटिंग्स" },
  "reg.step4Desc": {
    en: "Review your details and see how Smart Kisaan will automatically configure its interface for you.",
    hi: "अपनी जानकारी देखें और जानें कि स्मार्ट किसान आपके लिए कौन-सी सेटिंग्स स्वतः चालू करेगा।",
  },

  // Basic Info Fields
  "reg.nameLabel": { en: "Farmer's Full Name", hi: "किसान का पूरा नाम" },
  "reg.namePlaceholder": { en: "Enter farmer's name", hi: "किसान का नाम लिखें" },
  "reg.speakName": { en: "Speak Name", hi: "नाम बोलें" },
  "reg.languageLabel": { en: "Preferred Language", hi: "पसंदीदा भाषा" },
  "reg.mobileLabel": { en: "Mobile Number", hi: "मोबाइल नंबर" },
  "reg.mobilePlaceholder": { en: "10-digit mobile number", hi: "10 अंकों का मोबाइल नंबर" },
  "reg.stateLabel": { en: "State (Optional)", hi: "राज्य (वैकल्पिक)" },
  "reg.districtLabel": { en: "District (Optional)", hi: "ज़िला (वैकल्पिक)" },
  "reg.statePlaceholder": { en: "e.g. Uttar Pradesh, Bihar, Punjab", hi: "उदा. उत्तर प्रदेश, बिहार, पंजाब" },
  "reg.districtPlaceholder": { en: "e.g. Varanasi, Patna, Ludhiana", hi: "उदा. वाराणसी, पटना, लुधियाना" },

  // Assisted Registration
  "reg.assistedOption": {
    en: "Someone is helping me complete this registration (Assisted Registration)",
    hi: "कोई मेरी यह फ़ॉर्म भरने में सहायता कर रहा है (सहायक पंजीकरण)",
  },
  "reg.assistantName": { en: "Assistant / Facilitator's Name", hi: "सहायक का नाम" },
  "reg.assistantNamePlaceholder": { en: "Name of family member or volunteer", hi: "सहायक या स्वयंसेवक का नाम" },
  "reg.assistantRole": { en: "Assistant's Relation or Role", hi: "सहायक का संबंध या पद" },
  "reg.assistantRolePlaceholder": { en: "e.g. Son, Daughter, CSC VLE, Krishi Mitra", hi: "उदा. बेटा, बेटी, सीएससी संचालक, कृषि मित्र" },

  // Assistance Categories & Options
  "reg.assistancePrompt": {
    en: "What kind of assistance would make this application easier for you to use?",
    hi: "इस ऐप को आपके लिए आसान बनाने हेतु आपको किस प्रकार की सहायता चाहिए?",
  },
  "reg.noMedicalNotice": {
    en: "Select any assistance options that help you. No medical diagnosis or proof is required.",
    hi: "अपनी सुविधा अनुसार विकल्प चुनें। किसी मेडिकल प्रमाण या कागज़ की आवश्यकता नहीं है।",
  },

  // Category A: Hearing
  "reg.catHearing": { en: "A. Hearing Assistance", hi: "क. श्रवण (सुनने) की सहायता" },
  "reg.opt_hearing_none": { en: "I cannot hear audio", hi: "मुझे आवाज़ बिल्कुल सुनाई नहीं देती" },
  "reg.opt_hearing_difficulty": { en: "I have difficulty hearing", hi: "मुझे सुनने में कठिनाई होती है" },
  "reg.opt_hearing_visual_cues": {
    en: "I need text instructions and visual notifications",
    hi: "मुझे लिखित निर्देश और दृश्य सूचनाएँ (Visual Alerts) चाहिए",
  },

  // Category B: Visual
  "reg.catVisual": { en: "B. Visual Assistance", hi: "ख. दृष्टि (देखने) की सहायता" },
  "reg.opt_visual_blind": { en: "I cannot see the screen", hi: "मैं स्क्रीन नहीं देख सकता/सकती" },
  "reg.opt_visual_low_vision": { en: "I have difficulty seeing small text", hi: "मुझे छोटे अक्षर देखने में परेशानी होती है" },
  "reg.opt_visual_tts": { en: "I need audio guidance", hi: "मुझे बोलकर समझाने वाली आवाज़ चाहिए" },
  "reg.opt_visual_contrast": { en: "I need larger text and better contrast", hi: "मुझे बड़े अक्षर और गहरा कंट्रास्ट चाहिए" },

  // Category C: Reading
  "reg.catReading": { en: "C. Reading Assistance", hi: "ग. पठन एवं साक्षरता सहायता" },
  "reg.opt_reading_illiterate": { en: "I cannot read", hi: "मैं पढ़ नहीं सकता/सकती" },
  "reg.opt_reading_difficulty": { en: "I find reading difficult", hi: "मुझे पढ़ने में कठिनाई होती है" },
  "reg.opt_reading_pictures": { en: "I prefer pictures and symbols", hi: "मुझे चित्रों और प्रतीकों से समझना आसान लगता है" },
  "reg.opt_reading_simple_hindi": { en: "I prefer simple Hindi instructions", hi: "मुझे सरल बोलचाल वाली हिंदी में निर्देश चाहिए" },
  "reg.opt_reading_spoken": { en: "I need spoken explanations", hi: "मुझे बोलकर समझाई गई बातें चाहिए" },

  // Category D: Voice & Speech
  "reg.catSpeech": { en: "D. Voice and Speech Assistance", hi: "घ. आवाज़ एवं बोलने की सहायता" },
  "reg.opt_speech_prefer_voice": { en: "I prefer speaking instead of typing", hi: "मैं लिखने के बजाय बोलकर बताना पसंद करता/करती हूँ" },
  "reg.opt_speech_difficulty": { en: "I have difficulty speaking", hi: "मुझे बोलने में कठिनाई होती है" },
  "reg.opt_speech_prefer_text": { en: "I prefer typing or selecting options", hi: "मैं लिखकर या सीधे विकल्प दबाकर काम करना पसंद करता/करती हूँ" },

  // Category E: Physical
  "reg.catPhysical": { en: "E. Physical Interaction Assistance", hi: "ङ. शारीरिक एवं मोटर सुगमता सहायता" },
  "reg.opt_motor_difficulty": { en: "I have difficulty using a mouse or touchscreen", hi: "मुझे माउस या स्क्रीन छूने में कठिनाई होती है" },
  "reg.opt_motor_keyboard": { en: "I prefer keyboard navigation", hi: "मैं कीबोर्ड से नेविगेट करना पसंद करता/करती हूँ" },
  "reg.opt_motor_large_buttons": { en: "I need large and easily accessible buttons", hi: "मुझे बड़े और आसानी से दबने वाले बटन चाहिए" },

  // Preferred Interaction Methods
  "reg.preferredMethodPrompt": {
    en: "How do you prefer to use the application?",
    hi: "आप इस ऐप को कैसे चलाना पसंद करते हैं?",
  },
  "reg.method_listen_audio": { en: "Listen to instructions", hi: "आवाज़ से निर्देश सुनना" },
  "reg.method_speak_voice": { en: "Speak instead of typing", hi: "लिखने की जगह बोलकर बताना" },
  "reg.method_view_pictures": { en: "View pictures and illustrations", hi: "चित्रों और प्रतीकों से समझना" },
  "reg.method_read_simple_text": { en: "Read simple text", hi: "सरल लिखावट पढ़ना" },
  "reg.method_large_buttons": { en: "Use large buttons and controls", hi: "बड़े बटन और आसान नियंत्रण" },
  "reg.method_keyboard_nav": { en: "Use keyboard navigation", hi: "कीबोर्ड की मदद से चलाना" },
  "reg.method_assisted_help": { en: "Get help from another person", hi: "किसी अन्य व्यक्ति की मदद लेना" },

  // Navigation & Review
  "reg.btnNext": { en: "Continue to Next Step", hi: "अगले चरण पर जाएँ" },
  "reg.btnBack": { en: "Back", hi: "पीछे" },
  "reg.btnComplete": { en: "Complete Registration & Go to Dashboard", hi: "पंजीकरण पूरा करें और डैशबोर्ड पर जाएँ" },
  "reg.autoConfigSummary": { en: "Automatic Accommodations Configured for You:", hi: "आपके लिए स्वतः चालू की जाने वाली सेटिंग्स:" },
  "reg.settingLargeText": { en: "Large / Extra Large Text enabled", hi: "बड़े अक्षर सक्रिय" },
  "reg.settingHighContrast": { en: "High Contrast view enabled", hi: "उच्च कंट्रास्ट सक्रिय" },
  "reg.settingVisualCues": { en: "Visual notifications and closed captions active", hi: "दृश्य सूचनाएँ और कैप्शन सक्रिय" },
  "reg.settingAudioTTS": { en: "Audio guidance and screen reader support ready", hi: "बोलकर समझाने वाली आवाज़ तैयार" },
  "reg.settingPictorial": { en: "Picture-based navigation and guided steps active", hi: "चित्र-आधारित नेविगेशन और आसान चरण सक्रिय" },
  "reg.settingVoiceInput": { en: "Voice search and microphone input ready", hi: "बोलकर खोजने का विकल्प तैयार" },
  "reg.settingLargeButtons": { en: "Extra-large 48px+ touch controls enabled", hi: "अति-बड़े 48px+ बटन सक्रिय" },
  "reg.settingAssistedMode": { en: "Assisted session logged with helper details", hi: "सहायक विवरण के साथ सत्र दर्ज" },

  // Dashboard & Personalized Experience
  "dash.personalizedTitle": { en: "Farmer Personalized Dashboard", hi: "व्यक्तिगत किसान डैशबोर्ड" },
  "dash.namaste": { en: "Namaste", hi: "नमस्ते" },
  "dash.activeAccommodations": { en: "Your Active Accommodations:", hi: "आपकी सक्रिय सुगमता सेटिंग्स:" },
  "dash.editPreferences": { en: "Update Accessibility Preferences", hi: "सुगमता सेटिंग्स बदलें" },
  "dash.switchUser": { en: "Switch / Log Out Farmer", hi: "लॉग आउट / दूसरा किसान चुनें" },
  "dash.assistedNotice": { en: "Assisted Registration: Assisted by", hi: "सहायक पंजीकरण: सहायता की गई द्वारा" },
  "dash.coreModulesTitle": { en: "All Essential Farm Services", hi: "मुख्य कृषि सेवाएं" },
  "dash.schemesCard": { en: "Government Schemes", hi: "सरकारी योजनाएँ" },
  "dash.schemesCardDesc": { en: "Search & view verified central and state agriculture schemes", hi: "केंद्र व राज्य सरकार की कृषि योजनाएँ देखें" },
  "dash.eligibilityCard": { en: "Check Eligibility", hi: "पात्रता जाँचें" },
  "dash.eligibilityCardDesc": { en: "Answer simple questions to see which schemes fit your farm", hi: "अपनी ज़मीन और फसल अनुसार पात्रता देखें" },
  "dash.documentsCard": { en: "Required Documents", hi: "ज़रूरी कागज़ात" },
  "dash.documentsCardDesc": { en: "Know which papers like Aadhaar, Khasra, or Passbook you need", hi: "आधार, खसरा, पासबुक आदि कागज़ात की सूची" },
  "dash.cropHealthCard": { en: "Crop Disease Detection", hi: "फसल रोग जाँच" },
  "dash.cropHealthCardDesc": { en: "Take photo of leaf to screen disease symptoms locally", hi: "पत्ती की फोटो से रोग पहचानें और जैविक उपचार जानें" },
  "dash.dossierCard": { en: "Document Guide & PDF Dossier", hi: "दस्तावेज़ गाइड एवं पीडीएफ" },
  "dash.dossierCardDesc": { en: "Validate local documents and export ready-to-print application dossier", hi: "कागज़ात जाँचें और सीएससी केंद्र हेतु पीडीएफ तैयार करें" },
  "dash.helpCard": { en: "Help & Kisan Helpline", hi: "सहायता एवं किसान हेल्पलाइन" },
  "dash.helpCardDesc": { en: "Call toll-free 1800-180-1551 or view accessible how-to guides", hi: "टोल-फ्री 1800-180-1551 पर सलाह लें या निर्देश देखें" },
  "dash.aiNews": { en: "Agriculture News & Government Advisories", hi: "कृषि समाचार एवं सरकारी दिशा-निर्देश" },
  "dash.news1": {
    en: "PM-KISAN: Beneficiaries can verify their e-KYC status and Aadhaar bank link at the nearest CSC center.",
    hi: "पीएम-किसान: लाभार्थी अपने बैंक खाते की ई-केवाईसी स्थिति व आधार लिंकिंग निकटतम सीएससी केंद्र से सत्यापित करें।",
  },
  "dash.news2": {
    en: "PM Fasal Bima Yojana: Kharif crop insurance enrollment window is active with 2% nominal farmer premium.",
    hi: "प्रधानमंत्री फसल बीमा योजना: खरीफ फसलों के बीमा हेतु नामांकन चालू है (केवल 2% रियायती किसान प्रीमियम)।",
  },
  "dash.news3": {
    en: "Kisan Credit Card (KCC): Concessional 4% crop loan facility available for all small and marginal farmers.",
    hi: "किसान क्रेडिट कार्ड (KCC): सभी छोटे व सीमांत किसानों के लिए 4% रियायती ब्याज दर पर फसली ऋण सुविधा उपलब्ध।",
  },

  // Assisted Government Scheme Application Form Filling
  "apply.pageTitle": { en: "Apply for Government Scheme", hi: "सरकारी योजना के लिए आवेदन" },
  "apply.modeChoiceTitle": { en: "How would you like to fill this application?", hi: "आप यह आवेदन कैसे भरना चाहते हैं?" },
  "apply.modeChoiceSubtitle": {
    en: "Choose the method that feels most comfortable for you.",
    hi: "अपनी सुविधा अनुसार सबसे आसान तरीका चुनें।",
  },
  "apply.assistedModeTitle": { en: "Assisted Walkthrough (Recommended)", hi: "सहायक माध्यम (स्मार्ट किसान सुझाव)" },
  "apply.assistedModeDesc": {
    en: "Smart Kisaan asks one simple question at a time. Speak, type, or pick choices. We fill the official form for you.",
    hi: "स्मार्ट किसान एक-एक सरल सवाल पूछेगा। आप बोलकर या चुनकर जवाब दें, फ़ॉर्म हम अपने आप भरेंगे।",
  },
  "apply.manualModeTitle": { en: "Standard Form", hi: "सामान्य फ़ॉर्म" },
  "apply.manualModeDesc": {
    en: "View and fill all official government form fields directly on a single page.",
    hi: "एक ही पेज पर सभी सरकारी फ़ॉर्म बॉक्स खुद देखकर सीधे भरें।",
  },
  "apply.questionProgress": { en: "Question {current} of {total}", hi: "प्रश्न {current} / {total}" },
  "apply.listenQuestion": { en: "Listen to Question", hi: "सवाल सुनें" },
  "apply.speakAnswer": { en: "Speak Answer", hi: "बोलकर उत्तर दें" },
  "apply.listening": { en: "Listening... Speak now", hi: "सुन रहे हैं... बोलिए" },
  "apply.recognizedText": { en: "Speech recognized:", hi: "पहचानी गई आवाज़:" },
  "apply.prefilledNotice": { en: "Pre-filled from your farmer profile (you can edit anytime)", hi: "आपकी प्रोफ़ाइल से स्वतः भरा गया (आप कभी भी बदल सकते हैं)" },
  "apply.whyNeeded": { en: "Why this field is required:", hi: "यह जानकारी क्यों ज़रूरी है:" },
  "apply.example": { en: "Example:", hi: "उदाहरण:" },
  "apply.mandatory": { en: "Required Field", hi: "अनिवार्य जानकारी" },
  "apply.optional": { en: "Optional (can skip)", hi: "वैकल्पिक (छोड़ सकते हैं)" },
  "apply.skipBtn": { en: "Skip Question", hi: "यह सवाल छोड़ें" },
  "apply.nextBtn": { en: "Confirm & Next", hi: "पुष्टि करें और आगे बढ़ें" },
  "apply.prevBtn": { en: "Previous Question", hi: "पिछला प्रश्न" },
  "apply.saveDraft": { en: "Save Application Draft", hi: "ड्राफ्ट सहेजें" },
  "apply.draftSaved": { en: "Application draft saved safely on your device.", hi: "आवेदन ड्राफ्ट आपके डिवाइस पर सुरक्षित सहेजा गया।" },
  "apply.reviewTitle": { en: "Application Review & Confirmation", hi: "आवेदन समीक्षा एवं अंतिम पुष्टि" },
  "apply.reviewSubtitle": {
    en: "Review all auto-filled government fields before final confirmation.",
    hi: "अंतिम पुष्टि से पहले सभी स्वतः भरे गए सरकारी बॉक्स की जाँच करें।",
  },
  "apply.editField": { en: "Edit", hi: "बदलें" },
  "apply.missingRequired": { en: "Missing Mandatory Field", hi: "अनिवार्य जानकारी छूटी हुई है" },
  "apply.allFieldsValid": { en: "All required government fields are filled properly.", hi: "सभी आवश्यक सरकारी बॉक्स सही भर दिए गए हैं।" },
  "apply.attachedDocs": { en: "Attached Documents", hi: "संलग्न दस्तावेज़" },
  "apply.uploadDoc": { en: "Upload Document", hi: "दस्तावेज़ अपलोड करें" },
  "apply.docUploaded": { en: "Document Attached (Ready for submission)", hi: "दस्तावेज़ संलग्न (तैयार)" },
  "apply.docMissing": { en: "Document Not Attached Yet", hi: "दस्तावेज़ अभी अपलोड नहीं है" },
  "apply.confirmationCheckbox": {
    en: "I confirm that all details provided in this application are accurate and complete to the best of my knowledge.",
    hi: "मैं पुष्टि करता हूँ कि इस आवेदन में दी गई सभी जानकारी मेरी जानकारी के अनुसार सत्य और पूर्ण है।",
  },
  "apply.submitBtn": { en: "Confirm & Prepare Official Application", hi: "पुष्टि करें एवं आवेदन सारांश तैयार करें" },
  "apply.downloadFilledPdf": { en: "Download Filled Government Form (PDF)", hi: "भरा हुआ सरकारी आवेदन (पीडीएफ) डाउनलोड करें" },
  "apply.openOfficialPortal": { en: "Open Official Government Portal", hi: "आधिकारिक सरकारी पोर्टल खोलें" },
  "apply.submissionNotice": {
    en: "Official Submission Notice: Smart Kisaan prepares your verified application package. Final official government enrollment requires e-KYC authentication on the official portal or your local CSC center.",
    hi: "आधिकारिक प्रस्तुति सूचना: स्मार्ट किसान आपका भरा हुआ आवेदन पैकेज तैयार करता है। सरकारी रिकॉर्ड में अंतिम पंजीकरण आधिकारिक पोर्टल या नज़दीकी सीएससी केंद्र पर ई-केवाईसी द्वारा होता है।",
  },
};
