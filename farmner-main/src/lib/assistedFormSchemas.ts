/**
 * Scheme Application Schemas & Question-to-Field Mappings
 *
 * Provides deterministic mapping between simple conversational farmer questions
 * and official Government of India application fields for supported schemes.
 *
 * All questions feature intelligent prefill from the farmer's registered record,
 * ensuring no farmer ever has to refill information already known to Smart Kisaan.
 */

import { SchemeApplicationSchema } from "./assistedFormTypes";
import { DEFAULT_FARMER_BASELINE } from "./farmerSynthesizer";

export const PM_KISAN_APPLICATION_SCHEMA: SchemeApplicationSchema = {
  schemeId: "pm-kisan",
  schemeTitleEn: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
  schemeTitleHi: "पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)",
  officialPortalUrl: "https://pmkisan.gov.in/RegistrationFormupdated.aspx",
  officialPortalName: "PM-KISAN Portal (pmkisan.gov.in)",
  descriptionEn:
    "Direct financial benefit of ₹6,000 per year transferred into farmer bank accounts in three installments.",
  descriptionHi:
    "किसानों के बैंक खातों में तीन किस्तों में प्रति वर्ष ₹6,000 की सीधी आर्थिक सहायता।",
  helplinePhone: "1800-180-1551 (Toll-Free Kisan Call Centre)",
  questions: [
    {
      id: "q_name",
      govFieldKey: "Applicant_Full_Name",
      govFieldLabelEn: "Applicant Full Name (As per Aadhaar)",
      govFieldLabelHi: "आवेदक का पूरा नाम (आधार के अनुसार)",
      questionEn: "What is your full name as written on your Aadhaar card?",
      questionHi: "आधार कार्ड के अनुसार किसान का पूरा नाम क्या है?",
      explanationEn:
        "The Government DBT system requires your name to match your Aadhaar record exactly to release installments without rejection.",
      explanationHi:
        "सरकारी डीबीटी नियमों के अनुसार आपका नाम आधार कार्ड से अक्षर-दर-अक्षर मिलना अनिवार्य है ताकि किस्त न रुके।",
      exampleEn: "e.g. Rameshwar Dayal Patel",
      exampleHi: "उदा. रामेश्वर दयाल पटेल",
      type: "text",
      required: true,
      placeholderEn: "Enter farmer's full name",
      placeholderHi: "किसान का पूरा नाम लिखें या बोलें",
      prefill: (profile, account) => account?.name || profile?.displayName || DEFAULT_FARMER_BASELINE.name,
    },
    {
      id: "q_aadhaar",
      govFieldKey: "Aadhaar_Number",
      govFieldLabelEn: "12-Digit Aadhaar Number",
      govFieldLabelHi: "12 अंकों का आधार नंबर",
      questionEn: "What is your 12-digit Aadhaar Number?",
      questionHi: "आपका 12 अंकों का आधार नंबर क्या है?",
      explanationEn:
        "Used by UIDAI and DBT for biometric and demographic e-KYC identity verification.",
      explanationHi:
        "सरकारी डीबीटी प्रणाली में आधार सत्यापन और किस्त जारी करने हेतु यह अनिवार्य है।",
      exampleEn: "e.g. 548291043821",
      exampleHi: "उदा. 548291043821",
      type: "number",
      required: true,
      placeholderEn: "12-digit Aadhaar number",
      placeholderHi: "12 अंकों का आधार नंबर दर्ज करें",
      validationRegex: /^\d{12}$/,
      validationErrorEn: "Please enter a valid 12-digit Aadhaar number.",
      validationErrorHi: "कृपया 12 अंकों का वैध आधार नंबर दर्ज करें।",
      prefill: (_profile, account) => account?.aadhaarNumber || DEFAULT_FARMER_BASELINE.aadhaarNumber,
    },
    {
      id: "q_gender",
      govFieldKey: "Gender",
      govFieldLabelEn: "Gender (Male / Female / Other)",
      govFieldLabelHi: "लिंग (पुरुष / महिला / अन्य)",
      questionEn: "What is your gender as per official records?",
      questionHi: "सरकारी रिकॉर्ड के अनुसार आपका लिंग क्या है?",
      explanationEn: "Required for beneficiary demographic profiling.",
      explanationHi: "लाभार्थी जनसांख्यिकी वर्गीकरण हेतु अनिवार्य।",
      type: "choice_cards",
      required: true,
      options: [
        { value: "Male", labelEn: "Male", labelHi: "पुरुष (Male)" },
        { value: "Female", labelEn: "Female", labelHi: "महिला (Female)" },
        { value: "Other", labelEn: "Other", labelHi: "अन्य (Other)" },
      ],
      prefill: (_profile, account) => account?.gender || DEFAULT_FARMER_BASELINE.gender,
    },
    {
      id: "q_mobile",
      govFieldKey: "Applicant_Mobile_Number",
      govFieldLabelEn: "Registered Mobile Number",
      govFieldLabelHi: "पंजीकृत मोबाइल नंबर",
      questionEn: "What is your 10-digit mobile number?",
      questionHi: "आपका 10 अंकों का मोबाइल नंबर क्या है?",
      explanationEn:
        "Used by the government to send installment SMS alerts, e-KYC OTPs, and status notifications.",
      explanationHi:
        "किस्त आने का एसएमएस, ई-केवाईसी ओटीपी और सरकारी सूचनाएँ इसी नंबर पर भेजी जाती हैं।",
      exampleEn: "e.g. 9876543210",
      exampleHi: "उदा. 9876543210",
      type: "number",
      required: true,
      placeholderEn: "10-digit mobile number",
      placeholderHi: "10 अंकों का मोबाइल नंबर दर्ज करें",
      validationRegex: /^\d{10}$/,
      validationErrorEn: "Please enter a valid 10-digit mobile number.",
      validationErrorHi: "कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।",
      prefill: (_profile, account) => account?.mobileNumber || DEFAULT_FARMER_BASELINE.mobileNumber,
    },
    {
      id: "q_state_district",
      govFieldKey: "State_And_District",
      govFieldLabelEn: "State and District of Landholding",
      govFieldLabelHi: "राज्य एवं ज़िला",
      questionEn: "Which State and District is your agricultural land located in?",
      questionHi: "आपकी खेती की ज़मीन किस राज्य और ज़िले में है?",
      explanationEn:
        "Your land record will be verified by the District Agriculture Officer / Revenue Department of this state.",
      explanationHi:
        "आपकी ज़मीन का सत्यापन इसी राज्य के ज़िला कृषि विभाग द्वारा किया जाएगा।",
      exampleEn: "e.g. Uttar Pradesh, Varanasi",
      exampleHi: "उदा. उत्तर प्रदेश, वाराणसी",
      type: "text",
      required: true,
      placeholderEn: "State and District",
      placeholderHi: "राज्य और ज़िला दर्ज करें",
      prefill: (profile, account) => {
        const state = account?.state || profile?.state || DEFAULT_FARMER_BASELINE.state;
        const district = account?.district || profile?.location || DEFAULT_FARMER_BASELINE.district;
        return [district, state].filter(Boolean).join(", ");
      },
    },
    {
      id: "q_tehsil_village",
      govFieldKey: "SubDistrict_Tehsil_Village",
      govFieldLabelEn: "Sub-District (Tehsil / Block) and Village",
      govFieldLabelHi: "तहसील / ब्लॉक एवं गाँव का नाम",
      questionEn: "What is the name of your Tehsil (Sub-District) and Village?",
      questionHi: "आपकी तहसील (ब्लॉक) और गाँव का नाम क्या है?",
      explanationEn:
        "Ensures your local revenue record (Khasra) is mapped to the correct Patwari circle.",
      explanationHi:
        "यह सुनिश्चित करता है कि आपकी ज़मीन आपके स्थानीय पटवारी या लेखपाल हल्के से जुड़े।",
      exampleEn: "e.g. Pindra Tehsil, Karoma Village",
      exampleHi: "उदा. पिंडरा तहसील, करोमा गाँव",
      type: "text",
      required: true,
      placeholderEn: "Tehsil and Village",
      placeholderHi: "तहसील और गाँव का नाम लिखें",
      prefill: (_profile, account) => {
        const tehsil = account?.addressDetails?.subDistrict || account?.landDetails?.subDistrict || DEFAULT_FARMER_BASELINE.addressDetails?.subDistrict;
        const village = account?.addressDetails?.village || account?.landDetails?.village || DEFAULT_FARMER_BASELINE.addressDetails?.village;
        return [tehsil ? `${tehsil} Tehsil` : "", village ? `${village} Village` : ""].filter(Boolean).join(", ");
      },
    },
    {
      id: "q_category",
      govFieldKey: "Social_Category",
      govFieldLabelEn: "Social Category (General / OBC / SC / ST)",
      govFieldLabelHi: "सामाजिक श्रेणी (सामान्य / ओबीसी / एससी / एसटी)",
      questionEn: "What is your social category?",
      questionHi: "आपकी सामाजिक श्रेणी (Category) क्या है?",
      explanationEn:
        "Required for central government demographic categorization in the PM-KISAN database.",
      explanationHi:
        "पीएम-किसान राष्ट्रीय डेटाबेस में किसान वर्ग वर्गीकरण हेतु यह दर्ज किया जाता है।",
      type: "choice_cards",
      required: true,
      options: [
        { value: "GENERAL", labelEn: "General", labelHi: "सामान्य (General)" },
        { value: "OBC", labelEn: "OBC (Other Backward Class)", labelHi: "अन्य पिछड़ा वर्ग (OBC)" },
        { value: "SC", labelEn: "SC (Scheduled Caste)", labelHi: "अनुसूचित जाति (SC)" },
        { value: "ST", labelEn: "ST (Scheduled Tribe)", labelHi: "अनुसूचित जनजाति (ST)" },
      ],
      prefill: (profile, account) => account?.socialCategory || profile?.category?.toUpperCase() || DEFAULT_FARMER_BASELINE.socialCategory,
    },
    {
      id: "q_farmer_type",
      govFieldKey: "Farmer_Type_Classification",
      govFieldLabelEn: "Farmer Type (Small & Marginal / Other)",
      govFieldLabelHi: "किसान प्रकार (लघु एवं सीमांत / अन्य)",
      questionEn: "What is your farmer landholding classification?",
      questionHi: "आपकी खेती का प्रकार क्या है?",
      explanationEn:
        "Small & Marginal farmers own up to 2 hectares (5 acres) of cultivable land.",
      explanationHi:
        "लघु एवं सीमांत किसान वे हैं जिनके पास 2 हेक्टेयर (लगभग 5 एकड़) तक खेती की ज़मीन है।",
      type: "choice_cards",
      required: true,
      options: [
        {
          value: "SMALL_MARGINAL",
          labelEn: "Small & Marginal (≤ 2 Hectares / 5 Acres)",
          labelHi: "लघु एवं सीमांत किसान (≤ 5 एकड़)",
          descEn: "Most common for PM-KISAN enrollment",
          descHi: "पीएम-किसान योजना के अधिकांश लाभार्थी",
        },
        {
          value: "OTHER",
          labelEn: "Others (> 2 Hectares / 5 Acres)",
          labelHi: "अन्य किसान (> 5 एकड़)",
          descEn: "Larger landholding farm families",
          descHi: "पाँच एकड़ से अधिक ज़मीन वाले किसान परिवार",
        },
      ],
      prefill: (_profile, account) => account?.farmerType || DEFAULT_FARMER_BASELINE.farmerType,
    },
    {
      id: "q_land_khata_khasra",
      govFieldKey: "Land_Khata_Khasra_Number",
      govFieldLabelEn: "Survey / Khata and Khasra / Dag Number",
      govFieldLabelHi: "खाता संख्या एवं खसरा संख्या",
      questionEn: "What is your Khata number and Khasra (plot) number from your land paper?",
      questionHi: "आपकी ज़मीन की खतौनी में खाता संख्या और खसरा नंबर क्या है?",
      explanationEn:
        "The Revenue Department uses this number to verify your genuine land ownership (Bhulekh / Land Seeding).",
      explanationHi:
        "भूलेख विभाग इसी नंबर से आपकी ज़मीन का ऑनलाइन सत्यापन (Land Seeding) करता है।",
      exampleEn: "e.g. Khata No. 124, Khasra No. 58/2",
      exampleHi: "उदा. खाता संख्या 124, खसरा नंबर 58/2",
      type: "text",
      required: true,
      placeholderEn: "Khata and Khasra number",
      placeholderHi: "खाता और खसरा नंबर लिखें",
      prefill: (_profile, account) => {
        const khata = account?.landDetails?.khataNo || DEFAULT_FARMER_BASELINE.landDetails?.khataNo;
        const khasra = account?.landDetails?.khasraNo || DEFAULT_FARMER_BASELINE.landDetails?.khasraNo;
        return `Khata No. ${khata}, Khasra No. ${khasra}`;
      },
    },
    {
      id: "q_land_area",
      govFieldKey: "Cultivable_Area_Hectares",
      govFieldLabelEn: "Cultivable Land Area in Hectares",
      govFieldLabelHi: "खेती का रकबा (हेक्टेयर में)",
      questionEn: "What is your total cultivable land area in Hectares?",
      questionHi: "आपकी कुल खेती योग्य भूमि का क्षेत्रफल (हेक्टेयर) कितना है?",
      explanationEn: "Official government portal records area in hectares (1 Hectare ≈ 2.47 Acres).",
      explanationHi: "सरकारी पोर्टल पर क्षेत्रफल हेक्टेयर में दर्ज होता है (1 हेक्टेयर = 2.47 एकड़)।",
      exampleEn: "e.g. 1.25",
      exampleHi: "उदा. 1.25",
      type: "text",
      required: true,
      placeholderEn: "Land area in Hectares",
      placeholderHi: "हेक्टेयर में क्षेत्रफल लिखें",
      prefill: (_profile, account) => account?.landDetails?.areaHectares || DEFAULT_FARMER_BASELINE.landDetails?.areaHectares || "1.25",
    },
    {
      id: "q_land_ownership",
      govFieldKey: "Land_Ownership_Type",
      govFieldLabelEn: "Land Ownership Status (Single / Joint)",
      govFieldLabelHi: "ज़मीन का स्वामित्व (अकेले / संयुक्त)",
      questionEn: "Is the land owned solely by you, or jointly shared with family members?",
      questionHi: "क्या ज़मीन आपके अकेले के नाम पर है या परिवार के साथ संयुक्त (हिस्सेदारी) है?",
      explanationEn:
        "Helps the portal record whether you are the sole titleholder or a co-sharer in the revenue record.",
      explanationHi:
        "सरकारी पोर्टल में दर्ज होता है कि आप अकेले मालिक हैं या खतौनी में अन्य सह-खातेदार भी हैं।",
      type: "choice_cards",
      required: true,
      options: [
        {
          value: "SINGLE",
          labelEn: "Single Ownership",
          labelHi: "एकल स्वामित्व (अकेले मेरे नाम)",
          descEn: "You are the sole landholder listed",
          descHi: "खतौनी में केवल आपका नाम दर्ज है",
        },
        {
          value: "JOINT",
          labelEn: "Joint Ownership",
          labelHi: "संयुक्त स्वामित्व (साझा परिवार)",
          descEn: "Shared with brothers, parents, or family",
          descHi: "परिवार या अन्य रिश्तेदारों के साथ साझा खाता",
        },
      ],
      prefill: (_profile, account) => account?.landDetails?.ownershipType || DEFAULT_FARMER_BASELINE.landDetails?.ownershipType || "SINGLE",
    },
    {
      id: "q_land_transfer_status",
      govFieldKey: "Land_Transfer_Status_Cutoff",
      govFieldLabelEn: "Land Transfer Cutoff (Before / After 01-Feb-2019)",
      govFieldLabelHi: "नामान्तरण की तिथि (01-फरवरी-2019 से पहले / बाद)",
      questionEn: "Was your land ownership registered before or after 01-February-2019?",
      questionHi: "आपकी ज़मीन का नामान्तरण 01-फरवरी-2019 से पहले हुआ था या बाद में?",
      explanationEn: "PM-KISAN guidelines permit automatic eligibility for land acquired before 01-Feb-2019.",
      explanationHi: "सरकारी नियमों के अनुसार 01-फरवरी-2019 से पूर्व की ज़मीन स्वतः पात्र होती है।",
      type: "choice_cards",
      required: true,
      options: [
        {
          value: "BEFORE_2019",
          labelEn: "Before 01-Feb-2019 (Eligible)",
          labelHi: "01-फरवरी-2019 से पहले (पात्र)",
          descEn: "Inherited or registered before official cutoff",
          descHi: "कटऑफ तारीख से पहले की ज़मीन",
        },
        {
          value: "AFTER_2019",
          labelEn: "After 01-Feb-2019 (Inheritance/Succession)",
          labelHi: "01-फरवरी-2019 के बाद (विरासतन)",
          descEn: "Transfer after cutoff due to family succession",
          descHi: "वारिसान नामान्तरण के आधार पर",
        },
      ],
      prefill: (_profile, account) => account?.landDetails?.landTransferStatus || DEFAULT_FARMER_BASELINE.landDetails?.landTransferStatus || "BEFORE_2019",
    },
    {
      id: "q_bank_details",
      govFieldKey: "DBT_Bank_Account_And_IFSC",
      govFieldLabelEn: "Bank Account Number and IFSC Code for DBT",
      govFieldLabelHi: "डीबीटी हेतु बैंक खाता संख्या एवं आईएफएससी कोड",
      questionEn: "What is your Bank Account Number and Bank IFSC code?",
      questionHi: "किस्त प्राप्त करने हेतु बैंक खाता संख्या और IFSC कोड क्या है?",
      explanationEn:
        "₹2,000 installments will be transferred directly to this account via Aadhaar-linked NPCI DBT.",
      explanationHi:
        "हर चार महीने में ₹2,000 की किस्त सीधे इसी बैंक खाते में डीबीटी द्वारा आएगी।",
      exampleEn: "e.g. A/C: 30129485712, IFSC: SBIN0001234",
      exampleHi: "उदा. खाता: 30129485712, IFSC: SBIN0001234",
      type: "text",
      required: true,
      placeholderEn: "Bank Account and IFSC Code",
      placeholderHi: "बैंक खाता संख्या और IFSC कोड दर्ज करें",
      prefill: (_profile, account) => {
        const acct = account?.bankDetails?.accountNumber || DEFAULT_FARMER_BASELINE.bankDetails?.accountNumber;
        const ifsc = account?.bankDetails?.ifscCode || DEFAULT_FARMER_BASELINE.bankDetails?.ifscCode;
        return `A/C: ${acct}, IFSC: ${ifsc}`;
      },
    },
    {
      id: "q_taxpayer_exclusion",
      govFieldKey: "Self_Exclusion_Declaration",
      govFieldLabelEn: "Exclusion Declaration (Income Tax / Govt Post)",
      govFieldLabelHi: "स्व-घोषणा (आयकर दाता / सरकारी नौकरी अपवाद)",
      questionEn:
        "Do you or anyone in your household pay income tax or hold a constitutional/government post?",
      questionHi:
        "क्या आपके परिवार में कोई आयकर (Income Tax) देता है या सरकारी नौकरी में है?",
      explanationEn:
        "Government guidelines exclude families with income tax payees or gazetted officers from receiving PM-KISAN.",
      explanationHi:
        "सरकारी नियमों के अनुसार आयकर भरने वाले या नियमित सरकारी कर्मचारी परिवार इसके पात्र नहीं हैं।",
      type: "choice_cards",
      required: true,
      prefill: () => "NO_EXCLUSION",
      options: [
        {
          value: "NO_EXCLUSION",
          labelEn: "No (We are eligible farmers, no govt job or income tax)",
          labelHi: "नहीं (हम सामान्य किसान हैं, कोई सरकारी नौकरी या आयकर नहीं)",
          descEn: "Meets PM-KISAN criteria",
          descHi: "पीएम-किसान योजना की शर्तों के पूर्णतः पात्र हैं",
        },
        {
          value: "HAS_EXCLUSION",
          labelEn: "Yes (Family member pays income tax or holds govt job)",
          labelHi: "हाँ (परिवार में आयकर दाता या सरकारी कर्मचारी हैं)",
          descEn: "May cause rejection under exclusion rules",
          descHi: "सरकारी अपवाद नियमों के तहत आवेदन निरस्त हो सकता है",
        },
      ],
    },
    {
      id: "q_doc_land",
      govFieldKey: "Uploaded_Land_Document",
      govFieldLabelEn: "Land Ownership Record Document (Khatauni / Patta / 7-12)",
      govFieldLabelHi: "ज़मीन का कागज़ (खतौनी / पट्टा / 7-12)",
      questionEn: "Upload your Land Record (Khatauni or Patta) document file",
      questionHi: "अपनी ज़मीन का कागज़ (खतौनी, जमाबंदी या पट्टा) अपलोड करें",
      explanationEn:
        "Required by the Revenue Department to verify title before granting DBT installment release.",
      explanationHi:
        "राजस्व विभाग द्वारा ज़मीन का मालिकाना हक जांचने हेतु खतौनी की प्रति अनिवार्य है।",
      exampleEn: "Upload any photo or PDF — automatically converted to PDF (≤ 200 KB)",
      exampleHi: "कोई भी फोटो या PDF डालें — वेबसाइट अपने-आप इसे PDF (≤ 200 KB) में बदल देगी",
      type: "file",
      documentType: "land_record",
      requiredFormatSpec: {
        targetFormat: "pdf",
        maxSizeKb: 200,
        specLabelEn: "PM-KISAN Standard: PDF (≤ 200 KB)",
        specLabelHi: "पीएम-किसान मानक: PDF (≤ 200 KB)",
      },
      required: true,
    },
    {
      id: "q_doc_aadhaar",
      govFieldKey: "Uploaded_Aadhaar_Document",
      govFieldLabelEn: "Aadhaar Card Copy Document",
      govFieldLabelHi: "आधार कार्ड की प्रति",
      questionEn: "Upload your Aadhaar Card document copy",
      questionHi: "अपने आधार कार्ड की साफ फोटो या पीडीएफ अपलोड करें",
      explanationEn: "UIDAI demographic identity verification.",
      explanationHi: "यूआईडीएआई पहचान सत्यापन हेतु अनिवार्य।",
      type: "file",
      documentType: "aadhaar",
      requiredFormatSpec: {
        targetFormat: "pdf",
        maxSizeKb: 200,
        specLabelEn: "PM-KISAN Standard: PDF (≤ 200 KB)",
        specLabelHi: "पीएम-किसान मानक: PDF (≤ 200 KB)",
      },
      required: false,
    },
    {
      id: "q_doc_passbook",
      govFieldKey: "Uploaded_Bank_Passbook",
      govFieldLabelEn: "Bank Passbook First Page Document",
      govFieldLabelHi: "बैंक पासबुक के प्रथम पृष्ठ की प्रति",
      questionEn: "Upload a photo or PDF of your Bank Passbook first page",
      questionHi: "अपनी बैंक पासबुक के पहले पन्ने की साफ़ फोटो या पीडीएफ अपलोड करें",
      explanationEn:
        "Verifies that the account holder's name and IFSC code match government DBT routing records.",
      explanationHi:
        "यह जांचने के लिए कि खाता धारक का नाम और IFSC कोड सरकारी रिकॉर्ड से मेल खाते हैं।",
      exampleEn: "Upload any photo or PDF — automatically converted to PDF (≤ 200 KB)",
      exampleHi: "कोई भी फोटो या PDF डालें — वेबसाइट अपने-आप इसे PDF (≤ 200 KB) में बदल देगी",
      type: "file",
      documentType: "bank_passbook",
      requiredFormatSpec: {
        targetFormat: "pdf",
        maxSizeKb: 200,
        specLabelEn: "PM-KISAN Standard: PDF (≤ 200 KB)",
        specLabelHi: "पीएम-किसान मानक: PDF (≤ 200 KB)",
      },
      required: true,
    },
  ],
};

export const PMFBY_APPLICATION_SCHEMA: SchemeApplicationSchema = {
  schemeId: "pmfby",
  schemeTitleEn: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
  schemeTitleHi: "पीएम फसल बीमा योजना (PMFBY)",
  officialPortalUrl: "https://pmfby.gov.in/",
  officialPortalName: "PMFBY National Crop Insurance Portal (pmfby.gov.in)",
  descriptionEn:
    "Comprehensive crop insurance coverage against non-preventable natural risks from pre-sowing to post-harvest.",
  descriptionHi:
    "प्राकृतिक आपदाओं, कीटों और बेमौसम बारिश से फसल के नुकसान की व्यापक भरपाई हेतु बीमा सुरक्षा।",
  helplinePhone: "14447 (PMFBY Kisan Toll-Free Helpline)",
  questions: [
    {
      id: "q_pmfby_name",
      govFieldKey: "Farmer_Name",
      govFieldLabelEn: "Farmer Name (As on Aadhaar)",
      govFieldLabelHi: "किसान का नाम (आधार अनुसार)",
      questionEn: "What is your full name as on your Aadhaar card?",
      questionHi: "आधार कार्ड के अनुसार किसान का नाम क्या है?",
      explanationEn: "Insurance policy is issued against the Aadhaar verified farmer identity.",
      explanationHi: "बीमा पॉलिसी आधार कार्ड से जुड़े किसान के नाम पर जारी की जाती है।",
      type: "text",
      required: true,
      prefill: (profile, account) => account?.name || profile?.displayName || DEFAULT_FARMER_BASELINE.name,
    },
    {
      id: "q_pmfby_mobile",
      govFieldKey: "Mobile_Number",
      govFieldLabelEn: "Mobile Number",
      govFieldLabelHi: "मोबाइल नंबर",
      questionEn: "What is your 10-digit mobile number?",
      questionHi: "आपका 10 अंकों का मोबाइल नंबर क्या है?",
      explanationEn: "Claim updates and damage survey alerts will be sent here.",
      explanationHi: "फसल नुकसान सर्वे और मुआवज़ा राशि की सूचना इसी नंबर पर भेजी जाएगी।",
      type: "number",
      required: true,
      validationRegex: /^\d{10}$/,
      prefill: (_profile, account) => account?.mobileNumber || DEFAULT_FARMER_BASELINE.mobileNumber,
    },
    {
      id: "q_pmfby_state_district",
      govFieldKey: "State_And_District",
      govFieldLabelEn: "State and District of Insured Crop",
      govFieldLabelHi: "बीमित फसल का राज्य एवं ज़िला",
      questionEn: "Which State and District is your insured land in?",
      questionHi: "आपकी बीमित खेती की ज़मीन किस राज्य और ज़िले में है?",
      type: "text",
      required: true,
      prefill: (profile, account) => {
        const state = account?.state || profile?.state || DEFAULT_FARMER_BASELINE.state;
        const district = account?.district || profile?.location || DEFAULT_FARMER_BASELINE.district;
        return [district, state].filter(Boolean).join(", ");
      },
    },
    {
      id: "q_pmfby_crop",
      govFieldKey: "Notified_Crop_Name",
      govFieldLabelEn: "Notified Crop to Insure",
      govFieldLabelHi: "बीमा कराई जाने वाली फसल का नाम",
      questionEn: "Which crop do you want to insure for this season?",
      questionHi: "आप इस मौसम में किस फसल का बीमा कराना चाहते हैं?",
      explanationEn: "Select the major sown crop notified in your block/district.",
      explanationHi: "अपने ब्लॉक या ज़िले में अधिसूचित प्रमुख बोई गई फसल चुनें।",
      type: "choice_cards",
      required: true,
      options: [
        { value: "WHEAT", labelEn: "Wheat (गेहूँ)", labelHi: "गेहूँ (Wheat)" },
        { value: "PADDY_RICE", labelEn: "Paddy / Rice (धान / चावल)", labelHi: "धान / चावल (Paddy)" },
        { value: "MUSTARD", labelEn: "Mustard / Sarson (सरसों)", labelHi: "सरसों (Mustard)" },
        { value: "COTTON", labelEn: "Cotton (कपास)", labelHi: "कपास (Cotton)" },
        { value: "PULSES", labelEn: "Pulses / Dal (दालें / चना)", labelHi: "दालें / चना (Pulses)" },
        { value: "OTHER_CROP", labelEn: "Other Notified Crop", labelHi: "अन्य अधिसूचित फसल" },
      ],
      prefill: (profile) => profile?.cropType?.toUpperCase() || "WHEAT",
    },
    {
      id: "q_pmfby_khata_khasra",
      govFieldKey: "Land_Khata_Khasra_Number",
      govFieldLabelEn: "Khata and Khasra Plot Number",
      govFieldLabelHi: "खाता एवं खसरा नंबर",
      questionEn: "What is your land Khata and Khasra number?",
      questionHi: "आपकी ज़मीन का खाता और खसरा नंबर क्या है?",
      type: "text",
      required: true,
      prefill: (_profile, account) => {
        const khata = account?.landDetails?.khataNo || DEFAULT_FARMER_BASELINE.landDetails?.khataNo;
        const khasra = account?.landDetails?.khasraNo || DEFAULT_FARMER_BASELINE.landDetails?.khasraNo;
        return `Khata No. ${khata}, Khasra No. ${khasra}`;
      },
    },
    {
      id: "q_pmfby_area",
      govFieldKey: "Area_Sown_Hectares_Acres",
      govFieldLabelEn: "Area Sown (in Acres / Hectares)",
      govFieldLabelHi: "बोया गया रकबा (एकड़ / हेक्टेयर)",
      questionEn: "How many acres or hectares of this crop have you sown?",
      questionHi: "आपने कितने एकड़ या हेक्टेयर क्षेत्र में यह फसल बोई है?",
      explanationEn: "Premium subsidy and claim compensation are calculated based on the insured area.",
      explanationHi: "बीमा प्रीमियम और नुकसान पर मुआवज़ा इसी क्षेत्रफल के आधार पर तय होता है।",
      exampleEn: "e.g. 1.25 Ha",
      exampleHi: "उदा. 1.25 हेक्टेयर",
      type: "text",
      required: true,
      prefill: (_profile, account) => account?.landDetails?.areaHectares ? `${account.landDetails.areaHectares} Ha` : "1.25 Ha",
    },
    {
      id: "q_pmfby_sowing_date",
      govFieldKey: "Approximate_Sowing_Date",
      govFieldLabelEn: "Date of Sowing",
      govFieldLabelHi: "बुवाई की अनुमानित तारीख",
      questionEn: "Approximately when was this crop sown?",
      questionHi: "यह फसल लगभग किस तारीख को बोई गई थी?",
      explanationEn: "Crop insurance cut-off dates require sowing verification.",
      explanationHi: "फसल बीमा के नियमों के अनुसार बुवाई की तारीख का सत्यापन आवश्यक होता है।",
      exampleEn: "e.g. 15 November 2025",
      exampleHi: "उदा. 15 नवंबर 2025",
      type: "text",
      required: true,
      prefill: () => "15 November 2025",
    },
    {
      id: "q_pmfby_bank",
      govFieldKey: "Bank_Account_Number_IFSC",
      govFieldLabelEn: "Bank Account for Claim Payout",
      govFieldLabelHi: "मुआवज़ा भुगतान हेतु बैंक खाता",
      questionEn: "What is your bank account number and IFSC code for claim settlement?",
      questionHi: "नुकसान होने पर मुआवज़ा राशि पाने हेतु बैंक खाता और IFSC कोड क्या है?",
      explanationEn: "Any insurance claim payout is credited directly to this DBT account.",
      explanationHi: "फसल नुकसान होने पर बीमा कंपनी सीधे इसी खाते में मुआवज़ा भेजती है।",
      type: "text",
      required: true,
      prefill: (_profile, account) => {
        const acct = account?.bankDetails?.accountNumber || DEFAULT_FARMER_BASELINE.bankDetails?.accountNumber;
        const ifsc = account?.bankDetails?.ifscCode || DEFAULT_FARMER_BASELINE.bankDetails?.ifscCode;
        return `A/C: ${acct}, IFSC: ${ifsc}`;
      },
    },
    {
      id: "q_pmfby_doc_land",
      govFieldKey: "Land_Sowing_Certificate",
      govFieldLabelEn: "Land Ownership Record / Sowing Certificate",
      govFieldLabelHi: "ज़मीन का कागज़ या बुवाई प्रमाण पत्र",
      questionEn: "Upload your Land Record (Khatauni) or Sowing Certificate",
      questionHi: "अपनी ज़मीन का कागज़ (खतौनी) या बुवाई प्रमाण पत्र अपलोड करें",
      explanationEn: "Confirms that you cultivate the land parcel where the crop is planted.",
      explanationHi: "यह पुष्टि करता है कि आप उस खेत के वास्तविक काश्तकार या मालिक हैं।",
      exampleEn: "Upload any photo or PDF — automatically converted to JPG (≤ 200 KB)",
      exampleHi: "कोई भी फोटो या PDF डालें — वेबसाइट अपने-आप इसे JPG (≤ 200 KB) में बदल देगी",
      type: "file",
      documentType: "land_record",
      requiredFormatSpec: {
        targetFormat: "jpg",
        maxSizeKb: 200,
        specLabelEn: "PMFBY Standard: JPG Image (≤ 200 KB)",
        specLabelHi: "फसल बीमा मानक: JPG फोटो (≤ 200 KB)",
      },
      required: true,
    },
  ],
};

export const KCC_APPLICATION_SCHEMA: SchemeApplicationSchema = {
  schemeId: "kcc",
  schemeTitleEn: "KCC (Kisan Credit Card Loan Scheme)",
  schemeTitleHi: "किसान क्रेडिट कार्ड योजना (KCC)",
  officialPortalUrl: "https://myscheme.gov.in/schemes/kcc",
  officialPortalName: "KCC National Portal (myscheme.gov.in/schemes/kcc)",
  descriptionEn:
    "Institutional credit up to ₹3,00,000 for crop cultivation and farm requirements at a subsidized interest rate of 4%.",
  descriptionHi:
    "खेती और कृषि खर्चों हेतु 4% रियायती ब्याज दर पर ₹3,00,000 तक का आसान संस्थागत ऋण।",
  helplinePhone: "1800-115-526 (KCC Toll-Free Helpline)",
  questions: [
    {
      id: "q_kcc_name",
      govFieldKey: "Borrower_Name",
      govFieldLabelEn: "Borrower Farmer Name",
      govFieldLabelHi: "ऋणी किसान का नाम",
      questionEn: "What is your full name as per official records?",
      questionHi: "सरकारी रिकॉर्ड के अनुसार आपका पूरा नाम क्या है?",
      type: "text",
      required: true,
      prefill: (profile, account) => account?.name || profile?.displayName || DEFAULT_FARMER_BASELINE.name,
    },
    {
      id: "q_kcc_mobile",
      govFieldKey: "Borrower_Mobile",
      govFieldLabelEn: "Mobile Number",
      govFieldLabelHi: "मोबाइल नंबर",
      questionEn: "What is your 10-digit mobile number?",
      questionHi: "आपका 10 अंकों का मोबाइल नंबर क्या है?",
      type: "number",
      required: true,
      validationRegex: /^\d{10}$/,
      prefill: (_profile, account) => account?.mobileNumber || DEFAULT_FARMER_BASELINE.mobileNumber,
    },
    {
      id: "q_kcc_state_district",
      govFieldKey: "State_And_District",
      govFieldLabelEn: "State and District",
      govFieldLabelHi: "राज्य एवं ज़िला",
      questionEn: "Which State and District is your farm land located in?",
      questionHi: "आपकी खेती की ज़मीन किस राज्य और ज़िले में है?",
      type: "text",
      required: true,
      prefill: (profile, account) => {
        const state = account?.state || profile?.state || DEFAULT_FARMER_BASELINE.state;
        const district = account?.district || profile?.location || DEFAULT_FARMER_BASELINE.district;
        return [district, state].filter(Boolean).join(", ");
      },
    },
    {
      id: "q_kcc_khata_khasra",
      govFieldKey: "Khata_Khasra_Number",
      govFieldLabelEn: "Land Khata and Khasra Plot Number",
      govFieldLabelHi: "खाता एवं खसरा प्लॉट नंबर",
      questionEn: "What is your Khata and Khasra plot number?",
      questionHi: "आपकी खतौनी में खाता और खसरा नंबर क्या है?",
      type: "text",
      required: true,
      prefill: (_profile, account) => {
        const khata = account?.landDetails?.khataNo || DEFAULT_FARMER_BASELINE.landDetails?.khataNo;
        const khasra = account?.landDetails?.khasraNo || DEFAULT_FARMER_BASELINE.landDetails?.khasraNo;
        return `Khata No. ${khata}, Khasra No. ${khasra}`;
      },
    },
    {
      id: "q_kcc_area",
      govFieldKey: "Operational_Holding_Hectares",
      govFieldLabelEn: "Operational Landholding (in Hectares)",
      govFieldLabelHi: "खेती का रकबा (हेक्टेयर)",
      questionEn: "What is your total operational landholding in hectares?",
      questionHi: "आपकी कुल खेती योग्य भूमि कितने हेक्टेयर है?",
      type: "text",
      required: true,
      prefill: (_profile, account) => account?.landDetails?.areaHectares || DEFAULT_FARMER_BASELINE.landDetails?.areaHectares || "1.25",
    },
    {
      id: "q_kcc_credit_limit",
      govFieldKey: "Requested_Credit_Limit",
      govFieldLabelEn: "Requested Credit Limit (₹)",
      govFieldLabelHi: "मांगी गई ऋण सीमा (₹)",
      questionEn: "What credit limit are you applying for? (Up to ₹3,00,000 without collateral)",
      questionHi: "आप कितने ऋण की सीमा के लिए आवेदन कर रहे हैं? (₹3,00,000 तक बिना बंधक)",
      type: "choice_cards",
      required: true,
      options: [
        { value: "100000", labelEn: "₹1,00,000 (Small Crop Loan)", labelHi: "₹1,00,000 (लघु फसल ऋण)" },
        { value: "160000", labelEn: "₹1,60,000 (Standard Collateral-Free)", labelHi: "₹1,60,000 (मानक बिना बंधक ऋण)" },
        { value: "300000", labelEn: "₹3,00,000 (Maximum Subsidized 4%)", labelHi: "₹3,00,000 (अधिकतम 4% रियायती दर)" },
      ],
      prefill: () => "160000",
    },
    {
      id: "q_kcc_bank_details",
      govFieldKey: "Savings_Account_And_IFSC",
      govFieldLabelEn: "Bank Savings Account and IFSC Code",
      govFieldLabelHi: "बचत बैंक खाता एवं IFSC कोड",
      questionEn: "What is your existing bank account number and branch IFSC code?",
      questionHi: "आपका मौजूदा बैंक खाता नंबर और शाखा IFSC कोड क्या है?",
      type: "text",
      required: true,
      prefill: (_profile, account) => {
        const acct = account?.bankDetails?.accountNumber || DEFAULT_FARMER_BASELINE.bankDetails?.accountNumber;
        const ifsc = account?.bankDetails?.ifscCode || DEFAULT_FARMER_BASELINE.bankDetails?.ifscCode;
        return `A/C: ${acct}, IFSC: ${ifsc}`;
      },
    },
    {
      id: "q_kcc_doc_land",
      govFieldKey: "Uploaded_Khatauni",
      govFieldLabelEn: "Updated Revenue Record (Khatauni / 7-12 / Patta)",
      govFieldLabelHi: "अद्यतन भूलेख रिकॉर्ड (खतौनी / 7-12)",
      questionEn: "Upload your certified Land Title copy (Khatauni or Patta)",
      questionHi: "अपनी प्रमाणित खतौनी या पट्टे की प्रति अपलोड करें",
      type: "file",
      documentType: "land_record",
      requiredFormatSpec: {
        targetFormat: "pdf",
        maxSizeKb: 200,
        specLabelEn: "KCC Standard: PDF (≤ 200 KB)",
        specLabelHi: "केसीसी मानक: PDF (≤ 200 KB)",
      },
      required: true,
    },
  ],
};

const SCHEMES_REGISTRY: Record<string, SchemeApplicationSchema> = {
  "pm-kisan": PM_KISAN_APPLICATION_SCHEMA,
  "pmfby": PMFBY_APPLICATION_SCHEMA,
  "kcc": KCC_APPLICATION_SCHEMA,
};

export function getSchemeApplicationSchema(schemeId: string): SchemeApplicationSchema | null {
  if (!schemeId) return PM_KISAN_APPLICATION_SCHEMA;
  const clean = schemeId.toLowerCase().trim();
  if (SCHEMES_REGISTRY[clean]) {
    return SCHEMES_REGISTRY[clean];
  }
  return PM_KISAN_APPLICATION_SCHEMA;
}
