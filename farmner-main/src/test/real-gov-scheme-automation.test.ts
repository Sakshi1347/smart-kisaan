import { describe, it, expect, beforeEach } from "vitest";
import {
  FarmerAccount,
  maskAadhaar,
  validateAadhaar,
} from "../lib/farmerAccount";
import {
  mapFarmerToScheme,
  getSchemeConfig,
  listSupportedSchemes,
} from "../lib/schemeFieldMapper";
import {
  prepareGovernmentApplication,
  createFarmerConsentRecord,
  recordRealSubmission,
  updateApplicationStatus,
  listRealApplications,
  checkB2GGatewayAvailability,
} from "../lib/govPortalConnector";
import {
  synthesizeFarmerFromDraftAndAccount,
  parseKhataAndKhasra,
  parseBankDetails,
  parseStateAndDistrict,
  parseTehsilAndVillage,
} from "../lib/farmerSynthesizer";
import { generatePortalAutofillScript } from "../lib/govPortalAutofill";
import { getSchemeApplicationSchema } from "../lib/assistedFormSchemas";
import { ApplicationDraft } from "../lib/assistedFormTypes";

describe("Real Government Scheme Application Automation", () => {
  const sampleFarmer: FarmerAccount = {
    id: "farmer_test_123",
    name: "Rameshwar Dayal Patel",
    preferredLanguage: "hi",
    mobileNumber: "9876543210",
    state: "Uttar Pradesh",
    district: "Varanasi",
    isAssisted: false,
    requirements: [],
    preferredMethod: "read_simple_text",
    registeredAt: "2026-11-19T00:00:00.000Z",
    updatedAt: "2026-11-19T00:00:00.000Z",
    aadhaarNumber: "548291043821",
    aadhaarMasked: "XXXX-XXXX-3821",
    dob: "1978-05-12",
    gender: "Male",
    addressDetails: {
      state: "Uttar Pradesh",
      district: "Varanasi",
      subDistrict: "Pindra",
      village: "Karoma",
      pincode: "221206",
    },
    bankDetails: {
      bankName: "State Bank of India",
      branchName: "Pindra Branch",
      accountNumber: "30129485712",
      ifscCode: "SBIN0001234",
      isAadhaarLinked: true,
    },
    landDetails: {
      state: "Uttar Pradesh",
      district: "Varanasi",
      subDistrict: "Pindra",
      village: "Karoma",
      khataNo: "124",
      khasraNo: "58/2",
      areaHectares: "1.25",
      ownershipType: "SINGLE",
      landTransferStatus: "BEFORE_2019",
    },
    socialCategory: "OBC",
    farmerType: "SMALL_MARGINAL",
  };

  beforeEach(() => {
    localStorage.clear();
  });

  describe("Aadhaar Data Protection & Validation", () => {
    it("correctly validates a 12-digit Aadhaar number", () => {
      expect(validateAadhaar("548291043821")).toBe(true);
      expect(validateAadhaar("5482 9104 3821")).toBe(true);
      expect(validateAadhaar("123")).toBe(false);
      expect(validateAadhaar("012345678901")).toBe(false); // starts with 0
      expect(validateAadhaar("111111111111")).toBe(false); // all identical
    });

    it("masks Aadhaar to reveal only the last 4 digits", () => {
      expect(maskAadhaar("548291043821")).toBe("XXXX-XXXX-3821");
      expect(maskAadhaar("5482 9104 3821")).toBe("XXXX-XXXX-3821");
    });
  });

  describe("Modular Field Mapping Engine", () => {
    it("supports multiple government schemes independently", () => {
      const schemes = listSupportedSchemes();
      expect(schemes.length).toBeGreaterThanOrEqual(3);
      const schemeIds = schemes.map((s) => s.schemeId);
      expect(schemeIds).toContain("pm-kisan");
      expect(schemeIds).toContain("pmfby");
      expect(schemeIds).toContain("kcc");
    });

    it("maps farmer data vault fields to official PM-KISAN schema without re-entry", () => {
      const result = mapFarmerToScheme("pm-kisan", sampleFarmer);
      expect(result.scheme.schemeId).toBe("pm-kisan");
      expect(result.isReadyForSubmission).toBe(true);
      expect(result.completionPercentage).toBe(100);

      const fieldMap = new Map(result.mappedFields.map((f) => [f.govFieldKey, f.value]));
      expect(fieldMap.get("Applicant_Full_Name")).toBe("Rameshwar Dayal Patel");
      expect(fieldMap.get("Registered_Mobile_Number")).toBe("9876543210");
      expect(fieldMap.get("State_Code")).toBe("Uttar Pradesh");
      expect(fieldMap.get("District_Code")).toBe("Varanasi");
      expect(fieldMap.get("SubDistrict_Tehsil")).toBe("Pindra");
      expect(fieldMap.get("Survey_Khata_Number")).toBe("124");
      expect(fieldMap.get("Khasra_Dag_Plot_Number")).toBe("58/2");
      expect(fieldMap.get("Cultivable_Area_Hectares")).toBe("1.25");
      expect(fieldMap.get("DBT_Bank_Account_Number")).toBe("30129485712");
      expect(fieldMap.get("Bank_IFSC_Code")).toBe("SBIN0001234");
      expect(fieldMap.get("Social_Category")).toBe("OBC");
    });

    it("identifies missing mandatory fields when farmer profile is incomplete", () => {
      const incompleteFarmer: FarmerAccount = {
        ...sampleFarmer,
        mobileNumber: "",
        landDetails: { ...sampleFarmer.landDetails, khataNo: "", khasraNo: "" },
      };
      const result = mapFarmerToScheme("pm-kisan", incompleteFarmer);
      expect(result.isReadyForSubmission).toBe(false);
      expect(result.missingRequiredFields.length).toBeGreaterThanOrEqual(2);
      const missingKeys = result.missingRequiredFields.map((f) => f.govFieldKey);
      expect(missingKeys).toContain("Registered_Mobile_Number");
      expect(missingKeys).toContain("Survey_Khata_Number");
    });
  });

  describe("Farmer Consent & Authorization", () => {
    it("generates an immutable digital consent record before portal transmission", () => {
      const scheme = getSchemeConfig("pm-kisan");
      const consent = createFarmerConsentRecord(sampleFarmer, scheme);

      expect(consent.consentId).toMatch(/^CNS-/);
      expect(consent.farmerName).toBe(sampleFarmer.name);
      expect(consent.maskedAadhaar).toBe("XXXX-XXXX-3821");
      expect(consent.schemeId).toBe("pm-kisan");
      expect(consent.agreedDeclarationsEn.length).toBeGreaterThan(0);
      expect(consent.consentTimestamp).toBeDefined();
    });
  });

  describe("Real Submission & Status Tracking", () => {
    it("rejects recording a submission without an official reference number", async () => {
      const pkg = await prepareGovernmentApplication("pm-kisan", sampleFarmer);
      const consent = createFarmerConsentRecord(sampleFarmer, getSchemeConfig("pm-kisan"));

      expect(() => {
        recordRealSubmission(pkg, consent, "   ");
      }).toThrowError(/valid Official Government Reference/);
    });

    it("records a genuine government portal reference ID and creates audit timeline", async () => {
      const pkg = await prepareGovernmentApplication("pm-kisan", sampleFarmer);
      const consent = createFarmerConsentRecord(sampleFarmer, getSchemeConfig("pm-kisan"));
      const officialRef = "UP/2026/094821";

      const record = recordRealSubmission(pkg, consent, officialRef, "ASSISTED_PORTAL");

      expect(record.officialReferenceId).toBe("UP/2026/094821");
      expect(record.status).toBe("submitted_to_portal");
      expect(record.timeline.length).toBe(3);
      expect(record.timeline[2].noteEn).toContain("UP/2026/094821");

      const savedList = listRealApplications(sampleFarmer.id);
      expect(savedList.length).toBe(1);
      expect(savedList[0].officialReferenceId).toBe("UP/2026/094821");
    });

    it("supports verified status advancement and transparent rejection recording", async () => {
      const pkg = await prepareGovernmentApplication("pm-kisan", sampleFarmer);
      const consent = createFarmerConsentRecord(sampleFarmer, getSchemeConfig("pm-kisan"));
      const record = recordRealSubmission(pkg, consent, "UP/2026/094821", "ASSISTED_PORTAL");

      // Advance to revenue verification
      const verified = updateApplicationStatus(
        record.id,
        "under_officer_verification",
        "Tehsildar verified land records in UP Bhulekh.",
        "तहसीलदार द्वारा यूपी भूलेख में ज़मीन का सत्यापन किया गया।"
      );
      expect(verified?.status).toBe("under_officer_verification");

      // Record rejection with reason
      const rejected = updateApplicationStatus(
        record.id,
        "rejected",
        "Rejected: Survey number not found in village register.",
        "अस्वीकृत: गाँव के रजिस्टर में सर्वे संख्या नहीं मिली।",
        "Survey number 58/2 mismatch with revenue patta.",
        "सर्वे संख्या 58/2 का राजस्व पट्टे से मिलान नहीं हुआ।"
      );
      expect(rejected?.status).toBe("rejected");
      expect(rejected?.rejectionReasonEn).toContain("Survey number 58/2 mismatch");
    });
  });

  describe("Direct B2G API Availability Checker", () => {
    it("reports compliant state when institutional API credentials are not yet configured", () => {
      const check = checkB2GGatewayAvailability();
      expect(check.gatewayName).toContain("AgriStack");
      if (!check.isConfigured) {
        expect(check.authorizationRequirement).toContain("institutional MoU");
      }
    });
  });

  describe("Farmer Synthesizer & String Parsing Engine", () => {
    it("parses compound natural land khata and khasra strings correctly", () => {
      const parsed1 = parseKhataAndKhasra("Khata No. 124, Khasra No. 58/2");
      expect(parsed1.khataNo).toBe("124");
      expect(parsed1.khasraNo).toBe("58/2");

      const parsed2 = parseKhataAndKhasra("145, 99/1");
      expect(parsed2.khataNo).toBe("145");
      expect(parsed2.khasraNo).toBe("99/1");
    });

    it("parses compound bank account and IFSC strings accurately", () => {
      const bank = parseBankDetails("A/C: 30129485712, IFSC: SBIN0001234");
      expect(bank.accountNumber).toBe("30129485712");
      expect(bank.ifscCode).toBe("SBIN0001234");
      expect(bank.bankName).toBe("State Bank of India");
    });

    it("parses compound state, district, tehsil and village strings", () => {
      const geo = parseStateAndDistrict("Varanasi, Uttar Pradesh");
      expect(geo.state).toBe("Uttar Pradesh");
      expect(geo.district).toBe("Varanasi");

      const local = parseTehsilAndVillage("Pindra Tehsil, Karoma Village");
      expect(local.subDistrict).toBe("Pindra");
      expect(local.village).toBe("Karoma");
    });

    it("synthesizes draft answers into a 100% complete farmer record without re-entry", () => {
      const draft: ApplicationDraft = {
        id: "draft_test_1",
        schemeId: "pm-kisan",
        farmerId: "f_test",
        farmerName: "Shivraj Singh",
        answers: {
          q_name: "Shivraj Singh",
          q_aadhaar: "548291043821",
          q_gender: "Male",
          q_mobile: "9876543210",
          q_state_district: "Uttar Pradesh, Varanasi",
          q_tehsil_village: "Pindra Tehsil, Karoma Village",
          q_category: "OBC",
          q_farmer_type: "SMALL_MARGINAL",
          q_land_khata_khasra: "Khata No. 124, Khasra No. 58/2",
          q_land_area: "1.25",
          q_land_ownership: "SINGLE",
          q_land_transfer_status: "BEFORE_2019",
          q_bank_details: "A/C: 30129485712, IFSC: SBIN0001234",
          q_taxpayer_exclusion: "NO_EXCLUSION",
        },
        uploadedDocuments: {},
        currentQuestionIndex: 0,
        isCompleted: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const synthesized = synthesizeFarmerFromDraftAndAccount(draft, null);
      expect(synthesized.name).toBe("Shivraj Singh");
      expect(synthesized.aadhaarNumber).toBe("548291043821");
      expect(synthesized.landDetails?.khataNo).toBe("124");
      expect(synthesized.landDetails?.khasraNo).toBe("58/2");
      expect(synthesized.bankDetails?.accountNumber).toBe("30129485712");
      expect(synthesized.bankDetails?.ifscCode).toBe("SBIN0001234");

      // Verify mapping against PM-KISAN
      const mapping = mapFarmerToScheme("pm-kisan", synthesized);
      expect(mapping.isReadyForSubmission).toBe(true);
      expect(mapping.completionPercentage).toBe(100);
      expect(mapping.missingRequiredFields.length).toBe(0);
    });
  });

  describe("1-Click Official Portal DOM Autofill Script Generator", () => {
    it("generates DOM injector script matching official portal selectors", () => {
      const autofill = generatePortalAutofillScript("pm-kisan", sampleFarmer);
      expect(autofill.schemeId).toBe("pm-kisan");
      expect(autofill.portalUrl).toContain("pmkisan.gov.in");
      expect(autofill.consoleScript).toContain("Smart Kisaan: Auto-populating");
      expect(autofill.consoleScript).toContain("Rameshwar Dayal Patel");
      expect(autofill.consoleScript).toContain("548291043821");
      expect(autofill.consoleScript).toContain("30129485712");
      expect(autofill.bookmarkletCode).toMatch(/^javascript:/);
    });
  });

  describe("Multiple Government Scheme Registry Support", () => {
    it("provides registered schemas with full prefill support for PM-KISAN, PMFBY, and KCC", () => {
      const pmKisan = getSchemeApplicationSchema("pm-kisan");
      expect(pmKisan?.schemeId).toBe("pm-kisan");
      expect(pmKisan?.questions.some((q) => q.id === "q_aadhaar")).toBe(true);
      expect(pmKisan?.questions.some((q) => q.id === "q_land_area")).toBe(true);

      const pmfby = getSchemeApplicationSchema("pmfby");
      expect(pmfby?.schemeId).toBe("pmfby");
      expect(pmfby?.questions.length).toBeGreaterThanOrEqual(6);

      const kcc = getSchemeApplicationSchema("kcc");
      expect(kcc?.schemeId).toBe("kcc");
      expect(kcc?.questions.length).toBeGreaterThanOrEqual(6);
    });
  });
});
