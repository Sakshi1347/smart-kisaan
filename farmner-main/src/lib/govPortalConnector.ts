/**
 * Smart Kisaan — Real Government Portal Integration Layer
 *
 * Implements compliant, production-grade integration with official government scheme portals.
 *
 * IMPORTANT COMPLIANCE RULES:
 * 1. Zero fake government websites, mock responses, or simulated submission successes.
 * 2. Zero hardcoded/randomly generated fake application reference numbers.
 * 3. Does NOT bypass CAPTCHA, UIDAI Aadhaar OTP, or access restrictions.
 * 4. Dual-Path Architecture:
 *    - Channel A: Direct B2G API Gateway (AgriStack / UFSI / API Setu / CSC Connect)
 *                 Activated when authorized organizational credentials are configured.
 *    - Channel B: Permitted Assisted Portal Companion & Ingestion Workflow
 *                 Prepares the verified scheme payload and pre-converted documents, obtains explicit
 *                 farmer consent, launches the official portal, and ingests the genuine reference ID
 *                 confirmed by the government portal.
 */

import { jsPDF } from "jspdf";
import { FarmerAccount, maskAadhaar } from "./farmerAccount";
import {
  SchemeConfiguration,
  SchemePreparationResult,
  getSchemeConfig,
  mapFarmerToScheme,
} from "./schemeFieldMapper";
import {
  SchemeDocumentReadinessReport,
  verifyAndPrepareSchemeDocuments,
} from "./farmerDocumentVault";
import { drawQrCodeOnPdf } from "./qrCode";

export type ApplicationWorkflowStatus =
  | "draft"
  | "prepared"
  | "awaiting_consent"
  | "submitted_to_portal"
  | "under_officer_verification"
  | "approved"
  | "rejected";

export interface FarmerConsentRecord {
  consentId: string;
  farmerId: string;
  farmerName: string;
  maskedAadhaar: string;
  schemeId: string;
  agreedDeclarationsEn: string[];
  agreedDeclarationsHi: string[];
  consentTimestamp: string;
  authorizedForPortal: string;
  ipAddressOrOrigin?: string;
}

export interface PreparedGovernmentApplicationPackage {
  packageId: string;
  schemeId: string;
  schemeTitleEn: string;
  schemeTitleHi: string;
  officialPortalName: string;
  officialPortalUrl: string;
  farmerId: string;
  farmerName: string;
  maskedAadhaar: string;
  preparedTimestamp: string;
  payload: Record<string, string>;
  mappedFieldSummary: Array<{
    govKey: string;
    govLabelEn: string;
    govLabelHi: string;
    value: string;
  }>;
  documentReport: SchemeDocumentReadinessReport;
  consentRecord?: FarmerConsentRecord;
  status: ApplicationWorkflowStatus;
}

export interface RealGovernmentApplicationRecord {
  id: string; // Internal Smart Kisaan Tracking ID (e.g. SK-APP-2026-...)
  officialReferenceId?: string; // Genuine Govt Reference ID issued by official portal
  schemeId: string;
  schemeTitleEn: string;
  schemeTitleHi: string;
  officialPortalName: string;
  officialPortalUrl: string;
  officialStatusTrackingUrl: string;
  farmerId: string;
  farmerName: string;
  mobileNumber?: string;
  status: ApplicationWorkflowStatus;
  statusLabelEn: string;
  statusLabelHi: string;
  rejectionReasonEn?: string;
  rejectionReasonHi?: string;
  submissionChannel: "ASSISTED_PORTAL" | "AGRISTACK_B2G_API" | "CSC_SPV_GATEWAY";
  preparedPackage: PreparedGovernmentApplicationPackage;
  consentRecord: FarmerConsentRecord;
  submittedAt?: string;
  updatedAt: string;
  timeline: Array<{
    status: ApplicationWorkflowStatus;
    timestamp: string;
    noteEn: string;
    noteHi: string;
  }>;
}

const STORAGE_KEY_REAL_APPLICATIONS = "smart_kisaan_real_scheme_applications_v1";

// -----------------------------------------------------------------------------
// Storage Operations
// -----------------------------------------------------------------------------
export function listRealApplications(farmerId?: string): RealGovernmentApplicationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REAL_APPLICATIONS);
    if (!raw) return [];
    const list: RealGovernmentApplicationRecord[] = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    if (!farmerId) return list;
    return list.filter((a) => a.farmerId === farmerId || a.farmerId === "guest");
  } catch {
    return [];
  }
}

export function getRealApplicationById(idOrRef: string): RealGovernmentApplicationRecord | null {
  const all = listRealApplications();
  const clean = idOrRef.trim().toLowerCase();
  return (
    all.find(
      (a) =>
        a.id.toLowerCase() === clean ||
        (a.officialReferenceId && a.officialReferenceId.toLowerCase() === clean)
    ) || null
  );
}

export function saveRealApplicationRecord(
  record: RealGovernmentApplicationRecord
): void {
  if (typeof window === "undefined") return;
  try {
    const all = listRealApplications().filter((a) => a.id !== record.id);
    localStorage.setItem(
      STORAGE_KEY_REAL_APPLICATIONS,
      JSON.stringify([record, ...all])
    );
  } catch (err) {
    console.warn("Failed to persist real application record:", err);
  }
}

// -----------------------------------------------------------------------------
// Step 1: Prepare Government Application Package from Stored Farmer Record
// -----------------------------------------------------------------------------
export async function prepareGovernmentApplication(
  schemeId: string,
  farmer: FarmerAccount
): Promise<PreparedGovernmentApplicationPackage> {
  const mappingResult = mapFarmerToScheme(schemeId, farmer);
  const scheme = mappingResult.scheme;

  // Prepare and verify all documents
  const documentReport = await verifyAndPrepareSchemeDocuments(
    schemeId,
    scheme.requiredDocuments,
    farmer.id
  );

  const payload: Record<string, string> = {};
  const mappedFieldSummary: PreparedGovernmentApplicationPackage["mappedFieldSummary"] = [];

  for (const field of mappingResult.mappedFields) {
    payload[field.govFieldKey] = field.value;
    mappedFieldSummary.push({
      govKey: field.govFieldKey,
      govLabelEn: field.govFieldLabelEn,
      govLabelHi: field.govFieldLabelHi,
      value: field.displayValue,
    });
  }

  const packageId = `PKG-${schemeId.toUpperCase()}-${Date.now().toString().slice(-6)}`;

  return {
    packageId,
    schemeId: scheme.schemeId,
    schemeTitleEn: scheme.schemeTitleEn,
    schemeTitleHi: scheme.schemeTitleHi,
    officialPortalName: scheme.officialPortalName,
    officialPortalUrl: scheme.officialPortalUrl,
    farmerId: farmer.id || "guest",
    farmerName: farmer.name,
    maskedAadhaar: maskAadhaar(farmer.aadhaarNumber),
    preparedTimestamp: new Date().toISOString(),
    payload,
    mappedFieldSummary,
    documentReport,
    status: mappingResult.isReadyForSubmission && documentReport.isComplete
      ? "prepared"
      : "draft",
  };
}

// -----------------------------------------------------------------------------
// Step 2: Authorize & Consent Management
// -----------------------------------------------------------------------------
export function createFarmerConsentRecord(
  farmer: FarmerAccount,
  scheme: SchemeConfiguration
): FarmerConsentRecord {
  return {
    consentId: `CNS-${Date.now().toString().slice(-8)}`,
    farmerId: farmer.id || "guest",
    farmerName: farmer.name,
    maskedAadhaar: maskAadhaar(farmer.aadhaarNumber),
    schemeId: scheme.schemeId,
    agreedDeclarationsEn: scheme.declarationsEn,
    agreedDeclarationsHi: scheme.declarationsHi,
    consentTimestamp: new Date().toISOString(),
    authorizedForPortal: scheme.officialPortalName,
    ipAddressOrOrigin: typeof window !== "undefined" ? window.location.origin : "smart-kisaan-client",
  };
}

// -----------------------------------------------------------------------------
// Step 3: Check Authorized Direct B2G API Availability
// -----------------------------------------------------------------------------
export interface B2GApiStatusCheck {
  isConfigured: boolean;
  gatewayName: string;
  endpointUrl?: string;
  authorizationRequirement: string;
}

export function checkB2GGatewayAvailability(): B2GApiStatusCheck {
  const customUrl = (import.meta as any).env?.VITE_AGRISTACK_API_URL;
  const customKey = (import.meta as any).env?.VITE_AGRISTACK_API_KEY;

  if (customUrl && customKey) {
    return {
      isConfigured: true,
      gatewayName: "AgriStack UFSI / API Setu B2G Gateway",
      endpointUrl: customUrl,
      authorizationRequirement: "Direct production institutional API key active.",
    };
  }

  return {
    isConfigured: false,
    gatewayName: "AgriStack UFSI / API Setu B2G Gateway",
    authorizationRequirement:
      "Direct machine-to-machine submission requires an institutional MoU with the Department of Agriculture & Farmers Welfare (DA&FW), Government of India, along with an authenticated digital signing certificate. Until granted, use the authorized Assisted Portal Companion workflow below.",
  };
}

// -----------------------------------------------------------------------------
// Step 4: Record Real Submission with Official Government Reference Number
// -----------------------------------------------------------------------------
export function recordRealSubmission(
  preparedPackage: PreparedGovernmentApplicationPackage,
  consentRecord: FarmerConsentRecord,
  officialReferenceId: string,
  submissionChannel: "ASSISTED_PORTAL" | "AGRISTACK_B2G_API" | "CSC_SPV_GATEWAY" = "ASSISTED_PORTAL"
): RealGovernmentApplicationRecord {
  const cleanRef = officialReferenceId.trim();
  if (!cleanRef) {
    throw new Error("A valid Official Government Reference / Application Number is required.");
  }

  const scheme = getSchemeConfig(preparedPackage.schemeId);
  const now = new Date().toISOString();
  const internalId = `SK-${preparedPackage.schemeId.toUpperCase()}-${Date.now().toString().slice(-6)}`;

  const record: RealGovernmentApplicationRecord = {
    id: internalId,
    officialReferenceId: cleanRef,
    schemeId: scheme.schemeId,
    schemeTitleEn: scheme.schemeTitleEn,
    schemeTitleHi: scheme.schemeTitleHi,
    officialPortalName: scheme.officialPortalName,
    officialPortalUrl: scheme.officialPortalUrl,
    officialStatusTrackingUrl: scheme.officialStatusTrackingUrl,
    farmerId: preparedPackage.farmerId,
    farmerName: preparedPackage.farmerName,
    mobileNumber: preparedPackage.payload["Registered_Mobile_Number"] || preparedPackage.payload["Mobile_Number"],
    status: "submitted_to_portal",
    statusLabelEn: "Submitted to Official Government Portal",
    statusLabelHi: "सरकारी पोर्टल पर सफलतापूर्वक जमा",
    submissionChannel,
    preparedPackage,
    consentRecord,
    submittedAt: now,
    updatedAt: now,
    timeline: [
      {
        status: "prepared",
        timestamp: preparedPackage.preparedTimestamp,
        noteEn: "Application data and required documents prepared and verified against scheme specifications.",
        noteHi: "योजना के मानकों के अनुसार किसान डेटा और दस्तावेज़ तैयार एवं सत्यापित किए गए।",
      },
      {
        status: "awaiting_consent",
        timestamp: consentRecord.consentTimestamp,
        noteEn: `Explicit farmer digital consent recorded (ID: ${consentRecord.consentId}).`,
        noteHi: `किसान की स्पष्ट डिजिटल सहमति दर्ज की गई (सहमति आईडी: ${consentRecord.consentId})।`,
      },
      {
        status: "submitted_to_portal",
        timestamp: now,
        noteEn: `Application successfully submitted to ${scheme.officialPortalName}. Official Reference Number confirmed: ${cleanRef}. Pending Revenue / Nodal verification.`,
        noteHi: `${scheme.officialPortalName} पर आवेदन जमा हुआ। आधिकारिक संदर्भ संख्या: ${cleanRef}। राजस्व एवं नोडल अधिकारी सत्यापन हेतु लंबित।`,
      },
    ],
  };

  saveRealApplicationRecord(record);
  return record;
}

// -----------------------------------------------------------------------------
// Step 5: Update Application Status with Officer Verification or Final Result
// -----------------------------------------------------------------------------
export function updateApplicationStatus(
  applicationId: string,
  newStatus: ApplicationWorkflowStatus,
  noteEn: string,
  noteHi: string,
  rejectionReasonEn?: string,
  rejectionReasonHi?: string
): RealGovernmentApplicationRecord | null {
  const app = getRealApplicationById(applicationId);
  if (!app) return null;

  const now = new Date().toISOString();
  const statusLabels: Record<ApplicationWorkflowStatus, { en: string; hi: string }> = {
    draft: { en: "Draft Prepared", hi: "प्रारूप तैयार" },
    prepared: { en: "Application Ready", hi: "आवेदन तैयार" },
    awaiting_consent: { en: "Awaiting Farmer Consent", hi: "किसान की सहमति प्रतीक्षारत" },
    submitted_to_portal: { en: "Submitted to Govt Portal", hi: "सरकारी पोर्टल पर जमा" },
    under_officer_verification: { en: "Under Revenue Officer Verification", hi: "राजस्व अधिकारी सत्यापन जारी" },
    approved: { en: "Approved & Enrolled in Scheme", hi: "स्वीकृत एवं योजना में पंजीकृत" },
    rejected: { en: "Application Rejected", hi: "आवेदन निरस्त" },
  };

  app.status = newStatus;
  app.statusLabelEn = statusLabels[newStatus].en;
  app.statusLabelHi = statusLabels[newStatus].hi;
  app.updatedAt = now;

  if (rejectionReasonEn) app.rejectionReasonEn = rejectionReasonEn;
  if (rejectionReasonHi) app.rejectionReasonHi = rejectionReasonHi;

  app.timeline.push({
    status: newStatus,
    timestamp: now,
    noteEn,
    noteHi,
  });

  saveRealApplicationRecord(app);
  return app;
}

// -----------------------------------------------------------------------------
// Step 6: Generate Official Smart Kisaan Application Submission Receipt PDF
// -----------------------------------------------------------------------------
export async function generateOfficialAcknowledgementReceiptPdf(
  record: RealGovernmentApplicationRecord,
  language: "en" | "hi" = "en"
): Promise<Blob> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const navy: [number, number, number] = [15, 45, 95];
  const green: [number, number, number] = [25, 120, 65];

  let y = 14;

  // Header Banner
  doc.setFillColor(...navy);
  doc.rect(14, y, 182, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("SMART KISAAN / SAMARTH SHAYAK", 105, y + 8, { align: "center" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    "OFFICIAL GOVERNMENT SCHEME APPLICATION & SUBMISSION ACKNOWLEDGEMENT",
    105,
    y + 15,
    { align: "center" }
  );

  y += 28;

  // Scheme Title & Official Reference ID
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...navy);
  doc.text(record.schemeTitleEn, 14, y);

  y += 6;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90, 100, 115);
  doc.text(`Official Authority: ${record.officialPortalName}`, 14, y);

  y += 7;

  // Reference Numbers Box
  doc.setFillColor(245, 248, 255);
  doc.setDrawColor(...navy);
  doc.setLineWidth(0.4);
  doc.roundedRect(14, y, 182, 24, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...navy);
  doc.text("OFFICIAL GOVERNMENT REFERENCE NUMBER:", 20, y + 8);

  doc.setFontSize(14);
  doc.setTextColor(...green);
  doc.text(record.officialReferenceId || "PENDING SUBMISSION", 20, y + 17);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90, 100, 115);
  doc.text(`Smart Kisaan Tracking: ${record.id}`, 115, y + 8);
  doc.text(
    `Submitted: ${record.submittedAt ? new Date(record.submittedAt).toLocaleString() : "In Preparation"}`,
    115,
    y + 15
  );

  y += 30;

  // Applicant Details Grid
  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(220, 225, 230);
  doc.roundedRect(14, y, 182, 38, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...navy);
  doc.text("APPLICANT & BENEFICIARY INFORMATION", 18, y + 7);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 40, 50);

  const leftColX = 18;
  const rightColX = 105;

  doc.text(`Farmer Name: ${record.farmerName}`, leftColX, y + 15);
  doc.text(`Aadhaar: ${record.preparedPackage.maskedAadhaar}`, leftColX, y + 22);
  doc.text(`Mobile: ${record.mobileNumber || "—"}`, leftColX, y + 29);

  const landArea = record.preparedPackage.payload["Cultivable_Area_Hectares"] || record.preparedPackage.payload["Area_Insured_Hectares"] || "—";
  const khata = record.preparedPackage.payload["Survey_Khata_Number"] || record.preparedPackage.payload["Land_Khata_Number"] || "—";
  const khasra = record.preparedPackage.payload["Khasra_Dag_Plot_Number"] || record.preparedPackage.payload["Survey_Khasra_Number"] || "—";

  doc.text(`Landholding: ${landArea} Ha`, rightColX, y + 15);
  doc.text(`Khata / Khasra: Khata ${khata}, Khasra ${khasra}`, rightColX, y + 22);
  doc.text(
    `Location: ${record.preparedPackage.payload["District_Code"] || "—"}, ${record.preparedPackage.payload["State_Code"] || "—"}`,
    rightColX,
    y + 29
  );

  y += 44;

  // Attached Converted Documents
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...navy);
  doc.text("VERIFIED DOCUMENTS ATTACHED", 14, y);

  y += 5;
  const checks = record.preparedPackage.documentReport.checks;
  checks.forEach((chk, i) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(40, 50, 60);
    const statusText = chk.available
      ? `[ATTACHED] ${chk.labelEn} (${chk.targetFormat.toUpperCase()} <= ${chk.maxSizeKb} KB)`
      : `[MISSING] ${chk.labelEn}`;
    doc.text(statusText, 18, y + i * 5);
  });

  y += Math.max(20, checks.length * 5 + 6);

  // Digital Consent & Legal Declaration Notice
  doc.setFillColor(245, 250, 245);
  doc.setDrawColor(...green);
  doc.roundedRect(14, y, 182, 28, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...green);
  doc.text("LEGAL COMPLIANCE & FARMER CONSENT NOTICE", 18, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(40, 50, 60);
  doc.text(
    `Consent ID: ${record.consentRecord.consentId} | Timestamp: ${new Date(record.consentRecord.consentTimestamp).toLocaleString()}`,
    18,
    y + 12
  );
  doc.text(
    "1. The farmer explicitly authorized the submission of their personal and revenue details to the official portal.",
    18,
    y + 17
  );
  doc.text(
    "2. Submission complies with the PM-KISAN / State Revenue guidelines. Officer field verification remains mandatory by law.",
    18,
    y + 22
  );

  y += 34;

  // Draw QR Code pointing to official government status tracking portal
  try {
    await drawQrCodeOnPdf(doc, record.officialStatusTrackingUrl, 14, y, 26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...navy);
    doc.text("SCAN TO TRACK ON OFFICIAL PORTAL", 45, y + 10);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(90, 100, 115);
    doc.text(`Official Tracking URL: ${record.officialStatusTrackingUrl}`, 45, y + 16);
    doc.text("Scan using any phone camera to verify current Nodal verification status directly on the government portal.", 45, y + 21);
  } catch {
    // If QR drawing fails, print URL
    doc.text(`Track status at: ${record.officialStatusTrackingUrl}`, 14, y + 10);
  }

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(140, 150, 160);
  doc.text(
    "Smart Kisaan (Samarth Shayak) • Dedicated to empowering Indian Farmers • Generated automatically without manual paperwork.",
    105,
    285,
    { align: "center" }
  );

  const pdfOutput = doc.output("blob");
  return pdfOutput;
}
