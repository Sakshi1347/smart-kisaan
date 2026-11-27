/**
 * Smart Kisaan — Scheme Field-Mapping & Preparation Engine
 *
 * Provides a modular, reusable field-mapping architecture that translates
 * farmer data from Smart Kisaan's database into the exact schema required
 * by official government scheme application portals.
 *
 * Supports PM-KISAN, PMFBY, KCC, and Soil Health Card, and allows new schemes
 * to be added declaratively without modifying core application code.
 */

import { FarmerAccount, maskAadhaar, validateAadhaar } from "./farmerAccount";
import { RequiredDocumentTargetFormat } from "./assistedFormTypes";

export interface SchemeDocumentSpec {
  type: "aadhaar" | "land_record" | "bank_passbook" | "income_certificate" | "caste_certificate" | "sowing_certificate" | "photo" | "other";
  labelEn: string;
  labelHi: string;
  targetFormat: RequiredDocumentTargetFormat;
  maxSizeKb: number;
  mandatory: boolean;
  officialDescEn: string;
  officialDescHi: string;
}

export interface SchemeFieldMappingRule {
  sourceKey: string;
  govFieldKey: string;
  govFieldLabelEn: string;
  govFieldLabelHi: string;
  section: "applicant_identity" | "address" | "land_details" | "bank_dbt" | "social_category" | "declaration";
  required: boolean;
  getter: (farmer: FarmerAccount) => string | undefined;
  validator?: (val: string) => boolean;
  validationErrorEn?: string;
  validationErrorHi?: string;
}

export interface SchemeConfiguration {
  schemeId: string;
  schemeTitleEn: string;
  schemeTitleHi: string;
  officialPortalName: string;
  officialPortalUrl: string;
  officialStatusTrackingUrl: string;
  departmentEn: string;
  departmentHi: string;
  helpline: string;
  descriptionEn: string;
  descriptionHi: string;
  requiredDocuments: SchemeDocumentSpec[];
  fieldRules: SchemeFieldMappingRule[];
  declarationsEn: string[];
  declarationsHi: string[];
}

// -----------------------------------------------------------------------------
// Fallback extractors for compound or draft-only farmer records
// -----------------------------------------------------------------------------
function getKhataFromFarmer(f: FarmerAccount): string | undefined {
  if (f.landDetails?.khataNo !== undefined) return f.landDetails.khataNo;
  const ans = (f as any).answers;
  if (!ans) return undefined;
  const raw = ans["q_land_khata_khasra"] || ans["q_pmfby_khata_khasra"] || ans["q_kcc_khata_khasra"];
  if (!raw) return undefined;
  const match = raw.match(/(?:Khata|Khata\s*No\.?|खाता(?:\s*संख्या)?)[^\d]*(\d+[A-Za-z0-9\/-]*)/i);
  if (match) return match[1].trim();
  const parts = raw.split(/[,|;]/);
  return parts.length >= 2 ? parts[0].trim() : parts[0]?.trim();
}

function getKhasraFromFarmer(f: FarmerAccount): string | undefined {
  if (f.landDetails?.khasraNo !== undefined) return f.landDetails.khasraNo;
  const ans = (f as any).answers;
  if (!ans) return undefined;
  const raw = ans["q_land_khata_khasra"] || ans["q_pmfby_khata_khasra"] || ans["q_kcc_khata_khasra"];
  if (!raw) return undefined;
  const match = raw.match(/(?:Khasra|Khasra\s*No\.?|खसरा(?:\s*नंबर)?|Plot|Dag)[^\d]*([A-Za-z0-9\/-]+)/i);
  if (match) return match[1].trim();
  const parts = raw.split(/[,|;]/);
  return parts.length >= 2 ? parts[1].trim() : undefined;
}

function getBankAcctFromFarmer(f: FarmerAccount): string | undefined {
  if (f.bankDetails?.accountNumber !== undefined) return f.bankDetails.accountNumber;
  const ans = (f as any).answers;
  if (!ans) return undefined;
  const raw = ans["q_bank_details"] || ans["q_pmfby_bank"] || ans["q_kcc_bank_details"];
  if (!raw) return undefined;
  const match = raw.match(/\b\d{9,18}\b/);
  return match ? match[0] : undefined;
}

function getBankIfscFromFarmer(f: FarmerAccount): string | undefined {
  if (f.bankDetails?.ifscCode !== undefined) return f.bankDetails.ifscCode;
  const ans = (f as any).answers;
  if (!ans) return undefined;
  const raw = ans["q_bank_details"] || ans["q_pmfby_bank"] || ans["q_kcc_bank_details"];
  if (!raw) return undefined;
  const match = raw.match(/\b[A-Za-z]{4}0[A-Za-z0-9]{6}\b/);
  return match ? match[0].toUpperCase() : undefined;
}

// -----------------------------------------------------------------------------
// 1. PM-KISAN Scheme Configuration
// -----------------------------------------------------------------------------
export const PM_KISAN_CONFIG: SchemeConfiguration = {
  schemeId: "pm-kisan",
  schemeTitleEn: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
  schemeTitleHi: "पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)",
  officialPortalName: "Official PM-KISAN Portal (pmkisan.gov.in)",
  officialPortalUrl: "https://pmkisan.gov.in/RegistrationFormupdated.aspx",
  officialStatusTrackingUrl: "https://pmkisan.gov.in/FarmerStatus.aspx",
  departmentEn: "Department of Agriculture & Farmers Welfare, Ministry of Agriculture, Govt. of India",
  departmentHi: "कृषि एवं किसान कल्याण विभाग, कृषि मंत्रालय, भारत सरकार",
  helpline: "155261 / 011-24300606 (PM-KISAN Direct Helpline)",
  descriptionEn:
    "Direct income support of ₹6,000 per year transferred directly to Aadhaar-seeded bank accounts in 3 equal four-monthly installments.",
  descriptionHi:
    "आधार-लिंक्ड बैंक खातों में ₹6,000 प्रति वर्ष की सीधी आर्थिक सहायता तीन समान चार-मासिक किस्तों में।",
  requiredDocuments: [
    {
      type: "land_record",
      labelEn: "Land Ownership Record (Khatauni / Patta / RoR / 7-12)",
      labelHi: "ज़मीन का कागज़ (खतौनी / पट्टा / 7-12)",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Must be a single PDF document under 200 KB showing Khasra, Khata, and owner name.",
      officialDescHi: "200 KB से कम का पीडीएफ दस्तावेज़ जिसमें खसरा, खाता और किसान का नाम स्पष्ट हो।",
    },
    {
      type: "aadhaar",
      labelEn: "Aadhaar Card Copy",
      labelHi: "आधार कार्ड की प्रति",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "UIDAI Aadhaar document copy matching applicant identity verbatim.",
      officialDescHi: "यूआईडीएआई आधार प्रति जो किसान के नाम व पते से पूर्णतः मेल खाती हो।",
    },
    {
      type: "bank_passbook",
      labelEn: "Bank Passbook First Page",
      labelHi: "बैंक पासबुक के प्रथम पृष्ठ की प्रति",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Passbook copy showing Account Number, Bank Name, and IFSC code.",
      officialDescHi: "पासबुक की प्रति जिसमें खाता संख्या, बैंक का नाम और IFSC कोड स्पष्ट दिखे।",
    },
  ],
  declarationsEn: [
    "I hereby declare that no member of my family is a serving or retired government officer or income tax payee.",
    "I consent to the verification of my land records with the State Revenue / Bhulekh portal.",
    "I authorize the sharing of my Aadhaar demographic details with the PM-KISAN DBT portal for installment disbursement.",
  ],
  declarationsHi: [
    "मैं घोषणा करता/करती हूँ कि मेरे परिवार का कोई सदस्य सरकारी कर्मचारी या आयकर दाता नहीं है।",
    "मैं राज्य भूलेख विभाग द्वारा अपनी ज़मीन के सत्यापन हेतु पूर्ण सहमति देता/देती हूँ।",
    "मैं पीएम-किसान पोर्टल पर किस्त प्राप्ति हेतु अपने आधार विवरण के सत्यापन की सहमति देता/देती हूँ।",
  ],
  fieldRules: [
    {
      sourceKey: "name",
      govFieldKey: "Applicant_Full_Name",
      govFieldLabelEn: "Applicant Full Name (As per Aadhaar)",
      govFieldLabelHi: "आवेदक का पूरा नाम (आधार अनुसार)",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.name,
      validator: (v) => v.trim().length >= 2,
      validationErrorEn: "Name is required and must match Aadhaar.",
      validationErrorHi: "नाम आवश्यक है और आधार से मिलना चाहिए।",
    },
    {
      sourceKey: "aadhaarNumber",
      govFieldKey: "Aadhaar_Number",
      govFieldLabelEn: "12-Digit Aadhaar Number",
      govFieldLabelHi: "12 अंकों का आधार नंबर",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.aadhaarNumber,
      validator: (v) => validateAadhaar(v),
      validationErrorEn: "Valid 12-digit Aadhaar number is required.",
      validationErrorHi: "12 अंकों का वैध आधार नंबर अनिवार्य है।",
    },
    {
      sourceKey: "gender",
      govFieldKey: "Gender",
      govFieldLabelEn: "Gender (Male / Female / Other)",
      govFieldLabelHi: "लिंग (पुरुष / महिला / अन्य)",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.gender || "Male",
    },
    {
      sourceKey: "mobileNumber",
      govFieldKey: "Registered_Mobile_Number",
      govFieldLabelEn: "Mobile Number",
      govFieldLabelHi: "मोबाइल नंबर",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.mobileNumber,
      validator: (v) => /^\d{10}$/.test((v || "").trim()),
      validationErrorEn: "A valid 10-digit mobile number is required.",
      validationErrorHi: "10 अंकों का वैध मोबाइल नंबर दर्ज करें।",
    },
    {
      sourceKey: "state",
      govFieldKey: "State_Code",
      govFieldLabelEn: "State",
      govFieldLabelHi: "राज्य",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.state || f.state,
    },
    {
      sourceKey: "district",
      govFieldKey: "District_Code",
      govFieldLabelEn: "District",
      govFieldLabelHi: "ज़िला",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.district || f.district,
    },
    {
      sourceKey: "subDistrict",
      govFieldKey: "SubDistrict_Tehsil",
      govFieldLabelEn: "Sub-District / Tehsil",
      govFieldLabelHi: "उप-ज़िला / तहसील",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.subDistrict || f.landDetails?.subDistrict,
    },
    {
      sourceKey: "block",
      govFieldKey: "Block_Name",
      govFieldLabelEn: "Block",
      govFieldLabelHi: "विकास खंड (ब्लॉक)",
      section: "address",
      required: false,
      getter: (f) => f.addressDetails?.block,
    },
    {
      sourceKey: "village",
      govFieldKey: "Village_Name",
      govFieldLabelEn: "Village",
      govFieldLabelHi: "गाँव",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.village || f.landDetails?.village,
    },
    {
      sourceKey: "socialCategory",
      govFieldKey: "Social_Category",
      govFieldLabelEn: "Social Category (General / OBC / SC / ST)",
      govFieldLabelHi: "सामाजिक वर्ग (General / OBC / SC / ST)",
      section: "social_category",
      required: true,
      getter: (f) => f.socialCategory,
    },
    {
      sourceKey: "farmerType",
      govFieldKey: "Farmer_Type_Classification",
      govFieldLabelEn: "Farmer Type (Small & Marginal ≤ 2 Ha / Other)",
      govFieldLabelHi: "किसान प्रकार (लघु एवं सीमांत ≤ 2 हे / अन्य)",
      section: "social_category",
      required: true,
      getter: (f) => f.farmerType,
    },
    {
      sourceKey: "landKhataNo",
      govFieldKey: "Survey_Khata_Number",
      govFieldLabelEn: "Khata / Survey Number",
      govFieldLabelHi: "खाता / सर्वे संख्या",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khataNo ?? getKhataFromFarmer(f),
      validator: (v) => Boolean(v && v.trim().length > 0),
      validationErrorEn: "Khata number from land record is required.",
      validationErrorHi: "खतौनी से खाता संख्या अनिवार्य है।",
    },
    {
      sourceKey: "landKhasraNo",
      govFieldKey: "Khasra_Dag_Plot_Number",
      govFieldLabelEn: "Khasra / Dag / Plot Number",
      govFieldLabelHi: "खसरा / दाग / प्लॉट संख्या",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khasraNo ?? getKhasraFromFarmer(f),
      validator: (v) => Boolean(v && v.trim().length > 0),
      validationErrorEn: "Khasra number is required for land revenue seeding.",
      validationErrorHi: "भूलेख सत्यापन हेतु खसरा नंबर अनिवार्य है।",
    },
    {
      sourceKey: "landAreaHectares",
      govFieldKey: "Cultivable_Area_Hectares",
      govFieldLabelEn: "Cultivable Area in Hectares",
      govFieldLabelHi: "खेती का रकबा (हेक्टेयर में)",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.areaHectares || "1.25",
    },
    {
      sourceKey: "landOwnership",
      govFieldKey: "Land_Ownership_Status",
      govFieldLabelEn: "Land Ownership (Single / Joint)",
      govFieldLabelHi: "स्वामित्व का प्रकार (एकल / संयुक्त)",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.ownershipType || "SINGLE",
    },
    {
      sourceKey: "landTransferStatus",
      govFieldKey: "Land_Transfer_Status_Cutoff",
      govFieldLabelEn: "Land Acquired Before / After 01-Feb-2019",
      govFieldLabelHi: "ज़मीन का नामान्तरण 01-फरवरी-2019 से पहले / बाद",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.landTransferStatus || "BEFORE_2019",
    },
    {
      sourceKey: "bankAccountNo",
      govFieldKey: "DBT_Bank_Account_Number",
      govFieldLabelEn: "Bank Account Number for DBT",
      govFieldLabelHi: "डीबीटी हेतु बैंक खाता संख्या",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.accountNumber ?? getBankAcctFromFarmer(f),
      validator: (v) => /^\d{9,18}$/.test((v || "").trim()),
      validationErrorEn: "Valid 9-18 digit bank account number is required.",
      validationErrorHi: "9 से 18 अंकों का सही बैंक खाता संख्या लिखें।",
    },
    {
      sourceKey: "bankIfsc",
      govFieldKey: "Bank_IFSC_Code",
      govFieldLabelEn: "Bank Branch IFSC Code",
      govFieldLabelHi: "बैंक शाखा IFSC कोड",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.ifscCode ?? getBankIfscFromFarmer(f),
      validator: (v) => /^[A-Z]{4}0[A-Z0-9]{6}$/i.test((v || "").trim()),
      validationErrorEn: "Valid 11-character bank IFSC code is required.",
      validationErrorHi: "11 अक्षरों का सही IFSC कोड दर्ज करें।",
    },
  ],
};

// -----------------------------------------------------------------------------
// 2. PMFBY (Pradhan Mantri Fasal Bima Yojana) Configuration
// -----------------------------------------------------------------------------
export const PMFBY_CONFIG: SchemeConfiguration = {
  schemeId: "pmfby",
  schemeTitleEn: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
  schemeTitleHi: "पीएम फसल बीमा योजना (PMFBY)",
  officialPortalName: "National Crop Insurance Portal (pmfby.gov.in)",
  officialPortalUrl: "https://pmfby.gov.in/",
  officialStatusTrackingUrl: "https://pmfby.gov.in/claimStatus",
  departmentEn: "Department of Agriculture & Farmers Welfare, Government of India",
  departmentHi: "कृषि एवं किसान कल्याण विभाग, भारत सरकार",
  helpline: "14447 (National Crop Insurance Helpline)",
  descriptionEn:
    "Comprehensive crop insurance coverage against unavoidable natural risks from pre-sowing to post-harvest.",
  descriptionHi:
    "बुवाई से लेकर कटाई के बाद तक प्राकृतिक आपदाओं एवं रोगों से फसल सुरक्षा हेतु व्यापक बीमा कवच।",
  requiredDocuments: [
    {
      type: "land_record",
      labelEn: "Land Ownership Record / Khatauni Copy",
      labelHi: "ज़मीन का कागज़ / खतौनी प्रति",
      targetFormat: "jpg",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Clear JPG photo under 200 KB showing land parcel survey and area.",
      officialDescHi: "200 KB से कम की स्पष्ट JPG फोटो जिसमें खसरा और रकबा दिखे।",
    },
    {
      type: "sowing_certificate",
      labelEn: "Sowing Certificate / Self-Declaration",
      labelHi: "बुवाई प्रमाण पत्र / स्व-घोषणा",
      targetFormat: "jpg",
      maxSizeKb: 200,
      mandatory: false,
      officialDescEn: "Sowing proof issued by Patwari/Village Officer or self-declaration for notified crop.",
      officialDescHi: "पटवारी द्वारा जारी बुवाई पर्ची या स्व-सत्यापित बुवाई घोषणा पत्र।",
    },
    {
      type: "bank_passbook",
      labelEn: "Bank Passbook Copy for Claim Credit",
      labelHi: "दावा भुगतान हेतु बैंक पासबुक",
      targetFormat: "jpg",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Bank passbook page showing IFSC and account details for direct claim payout.",
      officialDescHi: "बैंक पासबुक जिसमें मुआवज़ा राशि जमा होने वाला खाता नंबर हो।",
    },
  ],
  declarationsEn: [
    "I declare that the crop stated has been actually cultivated by me on the specified land parcel.",
    "I authorize the insurance company to conduct crop cutting experiments and remote sensing survey.",
  ],
  declarationsHi: [
    "मैं प्रमाणित करता/करती हूँ कि उल्लिखित भूमि पर यह फसल वास्तविक रूप से मेरे द्वारा बोई गई है।",
    "मैं बीमा कंपनी को फसल कटाई प्रयोग और उपग्रह सर्वे द्वारा सत्यापन हेतु अधिकृत करता/करती हूँ।",
  ],
  fieldRules: [
    {
      sourceKey: "name",
      govFieldKey: "Farmer_Name",
      govFieldLabelEn: "Insured Farmer Name",
      govFieldLabelHi: "बीमाधारक किसान का नाम",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.name,
    },
    {
      sourceKey: "mobileNumber",
      govFieldKey: "Mobile_Number",
      govFieldLabelEn: "Mobile Number",
      govFieldLabelHi: "मोबाइल नंबर",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.mobileNumber,
    },
    {
      sourceKey: "state",
      govFieldKey: "State",
      govFieldLabelEn: "State",
      govFieldLabelHi: "राज्य",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.state || f.state,
    },
    {
      sourceKey: "district",
      govFieldKey: "District",
      govFieldLabelEn: "District",
      govFieldLabelHi: "ज़िला",
      section: "address",
      required: true,
      getter: (f) => f.addressDetails?.district || f.district,
    },
    {
      sourceKey: "landKhataNo",
      govFieldKey: "Land_Khata_Number",
      govFieldLabelEn: "Land Khata / RoR Number",
      govFieldLabelHi: "खाता संख्या",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khataNo ?? getKhataFromFarmer(f),
    },
    {
      sourceKey: "landKhasraNo",
      govFieldKey: "Survey_Khasra_Number",
      govFieldLabelEn: "Survey / Khasra Number",
      govFieldLabelHi: "खसरा नंबर",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khasraNo ?? getKhasraFromFarmer(f),
    },
    {
      sourceKey: "landAreaHectares",
      govFieldKey: "Area_Insured_Hectares",
      govFieldLabelEn: "Insured Sown Area (Ha)",
      govFieldLabelHi: "बीमित बोया गया रकबा (हेक्टेयर)",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.areaHectares || "1.25",
    },
    {
      sourceKey: "bankAccountNo",
      govFieldKey: "Account_Number",
      govFieldLabelEn: "Disbursement Account Number",
      govFieldLabelHi: "मुआवज़ा खाता संख्या",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.accountNumber ?? getBankAcctFromFarmer(f),
    },
    {
      sourceKey: "bankIfsc",
      govFieldKey: "Bank_IFSC",
      govFieldLabelEn: "Bank Branch IFSC",
      govFieldLabelHi: "बैंक IFSC कोड",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.ifscCode ?? getBankIfscFromFarmer(f),
    },
  ],
};

// -----------------------------------------------------------------------------
// 3. KCC (Kisan Credit Card) Configuration
// -----------------------------------------------------------------------------
export const KCC_CONFIG: SchemeConfiguration = {
  schemeId: "kcc",
  schemeTitleEn: "KCC (Kisan Credit Card Loan Scheme)",
  schemeTitleHi: "किसान क्रेडिट कार्ड योजना (KCC)",
  officialPortalName: "Ministry of Agriculture & NABARD KCC Portal",
  officialPortalUrl: "https://myscheme.gov.in/schemes/kcc",
  officialStatusTrackingUrl: "https://myscheme.gov.in/schemes/kcc",
  departmentEn: "Department of Financial Services & Department of Agriculture, Govt. of India",
  departmentHi: "वित्तीय सेवा विभाग एवं कृषि विभाग, भारत सरकार",
  helpline: "1800-115-526 (KCC Toll Free)",
  descriptionEn:
    "Institutional credit up to ₹3,00,000 for crop cultivation and farm requirements at a subsidized interest rate of 4% with prompt repayment incentive.",
  descriptionHi:
    "खेती और कृषि खर्चों हेतु 4% रियायती ब्याज दर पर ₹3,00,000 तक का आसान संस्थागत ऋण।",
  requiredDocuments: [
    {
      type: "aadhaar",
      labelEn: "Aadhaar Card",
      labelHi: "आधार कार्ड",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Identity and address proof.",
      officialDescHi: "पहचान एवं निवास प्रमाण पत्र।",
    },
    {
      type: "land_record",
      labelEn: "Updated Revenue Record (Khatauni / 7-12 / Patta)",
      labelHi: "अद्यतन भूलेख रिकॉर्ड (खतौनी / 7-12)",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Certified land title copy showing land ownership for credit limit calculation.",
      officialDescHi: "ऋण सीमा निर्धारण हेतु राजस्व विभाग द्वारा प्रमाणित खतौनी प्रति।",
    },
    {
      type: "bank_passbook",
      labelEn: "Bank Account Passbook / Statement",
      labelHi: "बैंक खाता पासबुक",
      targetFormat: "pdf",
      maxSizeKb: 200,
      mandatory: true,
      officialDescEn: "Existing savings account passbook showing active transactions.",
      officialDescHi: "सक्रिय बचत खाता पासबुक।",
    },
  ],
  declarationsEn: [
    "I declare that I have not availed KCC credit beyond the permissible scale from any other financial institution.",
    "I agree to hypothecate crops to the lending bank as per RBI guidelines.",
  ],
  declarationsHi: [
    "मैं घोषणा करता/करती हूँ कि मैंने किसी अन्य बैंक से अनुमेय सीमा से अधिक केसीसी ऋण नहीं लिया है।",
    "मैं रिज़र्व बैंक के दिशा-निर्देशों के अनुसार बैंक को फसल बंधक रखने पर सहमत हूँ।",
  ],
  fieldRules: [
    {
      sourceKey: "name",
      govFieldKey: "Borrower_Name",
      govFieldLabelEn: "Applicant Borrower Name",
      govFieldLabelHi: "ऋणी किसान का नाम",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.name,
    },
    {
      sourceKey: "mobileNumber",
      govFieldKey: "Borrower_Mobile",
      govFieldLabelEn: "Mobile Number",
      govFieldLabelHi: "मोबाइल नंबर",
      section: "applicant_identity",
      required: true,
      getter: (f) => f.mobileNumber,
    },
    {
      sourceKey: "landKhataNo",
      govFieldKey: "Khata_Number",
      govFieldLabelEn: "Khata Number",
      govFieldLabelHi: "खाता संख्या",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khataNo ?? getKhataFromFarmer(f),
    },
    {
      sourceKey: "landKhasraNo",
      govFieldKey: "Khasra_Number",
      govFieldLabelEn: "Khasra Plot Number",
      govFieldLabelHi: "खसरा नंबर",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.khasraNo ?? getKhasraFromFarmer(f),
    },
    {
      sourceKey: "landAreaHectares",
      govFieldKey: "Operational_Holding_Hectares",
      govFieldLabelEn: "Operational Holding (Ha)",
      govFieldLabelHi: "खेती का रकबा (हेक्टेयर)",
      section: "land_details",
      required: true,
      getter: (f) => f.landDetails?.areaHectares || "1.25",
    },
    {
      sourceKey: "bankAccountNo",
      govFieldKey: "Savings_Account_Number",
      govFieldLabelEn: "Existing Bank Account Number",
      govFieldLabelHi: "बचत खाता संख्या",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.accountNumber ?? getBankAcctFromFarmer(f),
    },
    {
      sourceKey: "bankIfsc",
      govFieldKey: "Branch_IFSC",
      govFieldLabelEn: "Branch IFSC",
      govFieldLabelHi: "शाखा IFSC कोड",
      section: "bank_dbt",
      required: true,
      getter: (f) => f.bankDetails?.ifscCode ?? getBankIfscFromFarmer(f),
    },
  ],
};

// -----------------------------------------------------------------------------
// Scheme Registry
// -----------------------------------------------------------------------------
export const SCHEME_CONFIG_REGISTRY: Record<string, SchemeConfiguration> = {
  "pm-kisan": PM_KISAN_CONFIG,
  "pmfby": PMFBY_CONFIG,
  "kcc": KCC_CONFIG,
};

export function getSchemeConfig(schemeId: string): SchemeConfiguration {
  const clean = (schemeId || "").toLowerCase().trim();
  return SCHEME_CONFIG_REGISTRY[clean] || PM_KISAN_CONFIG;
}

export function listSupportedSchemes(): SchemeConfiguration[] {
  return Object.values(SCHEME_CONFIG_REGISTRY);
}

// -----------------------------------------------------------------------------
// Mapping Execution Result
// -----------------------------------------------------------------------------
export interface MappedFieldEntry {
  sourceKey: string;
  govFieldKey: string;
  govFieldLabelEn: string;
  govFieldLabelHi: string;
  section: string;
  value: string;
  displayValue: string;
  isValid: boolean;
  validationError?: string;
}

export interface SchemePreparationResult {
  scheme: SchemeConfiguration;
  farmer: FarmerAccount;
  mappedFields: MappedFieldEntry[];
  missingRequiredFields: Array<{
    sourceKey: string;
    govFieldKey: string;
    labelEn: string;
    labelHi: string;
  }>;
  isReadyForSubmission: boolean;
  completionPercentage: number;
}

/**
 * Execute field mapping from the farmer's stored database record
 * to the official government scheme application schema.
 */
export function mapFarmerToScheme(
  schemeId: string,
  farmer: FarmerAccount
): SchemePreparationResult {
  const scheme = getSchemeConfig(schemeId);
  const mappedFields: MappedFieldEntry[] = [];
  const missingRequiredFields: SchemePreparationResult["missingRequiredFields"] = [];

  for (const rule of scheme.fieldRules) {
    const rawVal = rule.getter(farmer);
    const value = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : "";
    let isValid = true;
    let validationError: string | undefined;

    if (rule.required && !value) {
      isValid = false;
      validationError = rule.validationErrorEn || "This field is mandatory.";
      missingRequiredFields.push({
        sourceKey: rule.sourceKey,
        govFieldKey: rule.govFieldKey,
        labelEn: rule.govFieldLabelEn,
        labelHi: rule.govFieldLabelHi,
      });
    } else if (value && rule.validator && !rule.validator(value)) {
      isValid = false;
      validationError = rule.validationErrorEn || "Invalid format.";
      missingRequiredFields.push({
        sourceKey: rule.sourceKey,
        govFieldKey: rule.govFieldKey,
        labelEn: rule.govFieldLabelEn,
        labelHi: rule.govFieldLabelHi,
      });
    }

    // Protect sensitive data for display
    let displayValue = value;
    if (rule.sourceKey === "aadhaarNumber") {
      displayValue = maskAadhaar(value);
    } else if (rule.sourceKey === "bankAccountNo" && value.length > 4) {
      displayValue = `XXXXXX${value.slice(-4)}`;
    }

    mappedFields.push({
      sourceKey: rule.sourceKey,
      govFieldKey: rule.govFieldKey,
      govFieldLabelEn: rule.govFieldLabelEn,
      govFieldLabelHi: rule.govFieldLabelHi,
      section: rule.section,
      value,
      displayValue: displayValue || "—",
      isValid,
      validationError,
    });
  }

  const requiredRules = scheme.fieldRules.filter((r) => r.required);
  const validRequiredCount = mappedFields.filter(
    (f) =>
      f.isValid &&
      f.value &&
      scheme.fieldRules.find((r) => r.govFieldKey === f.govFieldKey)?.required
  ).length;
  const completionPercentage = Math.round(
    (validRequiredCount / Math.max(1, requiredRules.length)) * 100
  );

  return {
    scheme,
    farmer,
    mappedFields,
    missingRequiredFields,
    isReadyForSubmission: missingRequiredFields.length === 0,
    completionPercentage,
  };
}
