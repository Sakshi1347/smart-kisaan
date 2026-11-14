/**
 * Smart Kisaan — In-App Application Submission, Tracking & Gateway Simulation
 *
 * Enables farmers to submit auto-filled scheme forms + converted documents directly
 * inside Smart Kisaan, track live verification status, and demonstrate end-to-end
 * Nodal Officer / CSC approval without re-entering data.
 */

import { jsPDF } from "jspdf";
import {
  ApplicationDraft,
  SchemeApplicationSchema,
  UploadedDocMetadata,
} from "./assistedFormTypes";
import { drawQrCodeOnPdf, buildVerificationQrTarget } from "./qrCode";

export type ApplicationStatus =
  | "submitted"
  | "documents_verified"
  | "dispatched_gateway"
  | "enrolled";

export interface MappedGovFieldSummary {
  questionId: string;
  govFieldKey: string;
  govFieldLabelEn: string;
  govFieldLabelHi: string;
  value: string;
}

export interface SubmittedConvertedDocument {
  questionId: string;
  govFieldKey: string;
  labelEn: string;
  labelHi: string;
  metadata: UploadedDocMetadata;
}

export interface ApplicationTimelineEvent {
  status: ApplicationStatus;
  timestamp: string;
  noteEn: string;
  noteHi: string;
}

export interface SubmittedApplicationRecord {
  trackingId: string;
  schemeId: string;
  schemeTitleEn: string;
  schemeTitleHi: string;
  farmerId: string;
  farmerName: string;
  mobileNumber?: string;
  status: ApplicationStatus;
  mappedFields: MappedGovFieldSummary[];
  documents: SubmittedConvertedDocument[];
  timeline: ApplicationTimelineEvent[];
  submittedAt: string;
  updatedAt: string;
}

const SUBMITTED_APPS_STORAGE_KEY = "smart_kisaan_submitted_applications_v1";

export const STATUS_ORDER: ApplicationStatus[] = [
  "submitted",
  "documents_verified",
  "dispatched_gateway",
  "enrolled",
];

export const STATUS_LABELS: Record<
  ApplicationStatus,
  { en: string; hi: string; badgeClass: string }
> = {
  submitted: {
    en: "Application Submitted",
    hi: "आवेदन जमा हुआ",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  documents_verified: {
    en: "Documents Verified",
    hi: "दस्तावेज़ सत्यापित",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  dispatched_gateway: {
    en: "Sent to Scheme Gateway",
    hi: "योजना पोर्टल गेटवे को भेजा गया",
    badgeClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  },
  enrolled: {
    en: "Approved & Enrolled",
    hi: "स्वीकृत एवं पंजीकृत",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
};

function readAllStoredApplications(): SubmittedApplicationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SUBMITTED_APPS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAllStoredApplications(apps: SubmittedApplicationRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUBMITTED_APPS_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // If localStorage quota is tight because of embedded base64 previews, strip previews and retry
    try {
      const compact = apps.map((app) => ({
        ...app,
        documents: app.documents.map((d) => ({
          ...d,
          metadata: { ...d.metadata, convertedDataUrl: undefined },
        })),
      }));
      localStorage.setItem(SUBMITTED_APPS_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage failure
    }
  }
}

export function generateTrackingId(schemeId: string): string {
  const prefix = (schemeId || "SK").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const year = new Date().getFullYear();
  const num = Math.floor(100000 + Math.random() * 900000);
  return `SK-${prefix}-${year}-${num}`;
}

export function submitSchemeApplication(
  schema: SchemeApplicationSchema,
  draft: ApplicationDraft
): SubmittedApplicationRecord {
  const now = new Date().toISOString();
  const trackingId = draft.officialReferenceId || generateTrackingId(schema.schemeId);

  const mappedFields: MappedGovFieldSummary[] = schema.questions
    .filter((q) => q.type !== "file")
    .map((q) => {
      const rawVal = draft.answers[q.id] || "";
      let displayVal = rawVal;
      if (q.options && rawVal) {
        const matched = q.options.find((o) => o.value === rawVal);
        if (matched) displayVal = matched.labelEn;
      }
      return {
        questionId: q.id,
        govFieldKey: q.govFieldKey,
        govFieldLabelEn: q.govFieldLabelEn,
        govFieldLabelHi: q.govFieldLabelHi,
        value: displayVal || "—",
      };
    });

  const documents: SubmittedConvertedDocument[] = schema.questions
    .filter((q) => q.type === "file" && draft.uploadedDocuments[q.id])
    .map((q) => ({
      questionId: q.id,
      govFieldKey: q.govFieldKey,
      labelEn: q.govFieldLabelEn,
      labelHi: q.govFieldLabelHi,
      metadata: draft.uploadedDocuments[q.id],
    }));

  const mobileAnswer = draft.answers["q_mobile"] || draft.answers["q_pmfby_mobile"];
  const farmerName =
    draft.answers["q_name"] ||
    draft.answers["q_pmfby_name"] ||
    draft.farmerName ||
    "Farmer";

  const convertedCount = documents.filter((d) => d.metadata.converted).length;

  const record: SubmittedApplicationRecord = {
    trackingId,
    schemeId: schema.schemeId,
    schemeTitleEn: schema.schemeTitleEn,
    schemeTitleHi: schema.schemeTitleHi,
    farmerId: draft.farmerId || "guest",
    farmerName,
    mobileNumber: mobileAnswer,
    status: "submitted",
    mappedFields,
    documents,
    timeline: [
      {
        status: "submitted",
        timestamp: now,
        noteEn: `Submitted with ${mappedFields.length} auto-filled fields and ${documents.length} document(s) (${convertedCount} auto-converted to scheme format).`,
        noteHi: `${mappedFields.length} भरे गए फ़ील्ड और ${documents.length} दस्तावेज़ (${convertedCount} स्वतः रूपांतरित) सफलतापूर्वक जमा किए गए।`,
      },
    ],
    submittedAt: now,
    updatedAt: now,
  };

  const existing = readAllStoredApplications().filter((a) => a.trackingId !== trackingId);
  writeAllStoredApplications([record, ...existing]);

  return record;
}

export function listSubmittedApplications(farmerId?: string): SubmittedApplicationRecord[] {
  const all = readAllStoredApplications();
  if (!farmerId) return all;
  return all.filter((a) => a.farmerId === farmerId || a.farmerId === "guest");
}

export function getSubmittedApplication(trackingId: string): SubmittedApplicationRecord | null {
  return readAllStoredApplications().find((a) => a.trackingId === trackingId) || null;
}

export function advanceApplicationStatus(
  trackingId: string,
  nextStatus: ApplicationStatus,
  noteEn?: string,
  noteHi?: string
): SubmittedApplicationRecord | null {
  const all = readAllStoredApplications();
  const idx = all.findIndex((a) => a.trackingId === trackingId);
  if (idx === -1) return null;

  const current = all[idx];
  const now = new Date().toISOString();

  const defaultNotes: Record<ApplicationStatus, { en: string; hi: string }> = {
    submitted: {
      en: "Application received in Smart Kisaan queue.",
      hi: "स्मार्ट किसान कतार में आवेदन प्राप्त हुआ।",
    },
    documents_verified: {
      en: "All converted documents and mandatory fields verified by CSC / Officer review.",
      hi: "सभी रूपांतरित दस्तावेज़ और अनिवार्य फ़ील्ड अधिकारी द्वारा सत्यापित किए गए।",
    },
    dispatched_gateway: {
      en: "Structured JSON payload & converted PDF/JPG attachments dispatched to Scheme Gateway.",
      hi: "सत्यापित डेटा और रूपांतरित दस्तावेज़ योजना पोर्टल गेटवे को भेजे गए।",
    },
    enrolled: {
      en: "Farmer application approved and marked Enrolled in scheme records.",
      hi: "किसान का आवेदन स्वीकृत होकर योजना रिकॉर्ड में पंजीकृत हो गया है।",
    },
  };

  const event: ApplicationTimelineEvent = {
    status: nextStatus,
    timestamp: now,
    noteEn: noteEn || defaultNotes[nextStatus].en,
    noteHi: noteHi || defaultNotes[nextStatus].hi,
  };

  const updated: SubmittedApplicationRecord = {
    ...current,
    status: nextStatus,
    timeline: [...current.timeline, event],
    updatedAt: now,
  };

  const copy = [...all];
  copy[idx] = updated;
  writeAllStoredApplications(copy);
  return updated;
}

export function exportAcknowledgementReceiptPdf(
  record: SubmittedApplicationRecord,
  language: "en" | "hi" = "en"
): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const navy: [number, number, number] = [11, 46, 89];
  const green: [number, number, number] = [34, 120, 60];

  let y = 16;

  doc.setFillColor(...navy);
  doc.rect(14, y, 182, 20, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text("SMART KISAAN / SAMARTH SHAYAK", 105, y + 8, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("SCHEME APPLICATION SUBMISSION & ACKNOWLEDGEMENT RECEIPT", 105, y + 15, {
    align: "center",
  });

  y += 27;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...navy);
  doc.text(record.schemeTitleEn, 14, y);

  y += 6;
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  doc.text(`Tracking ID: ${record.trackingId}`, 14, y);
  doc.text(`Status: ${STATUS_LABELS[record.status].en}`, 85, y);

  y += 5;
  doc.setFont("helvetica", "normal");
  doc.text(`Applicant: ${record.farmerName}`, 14, y);
  doc.text(
    `Submitted On: ${new Date(record.submittedAt).toLocaleString("en-IN")}`,
    85,
    y
  );

  // Authentic Verification QR Code (Scannable with any mobile camera / terminal)
  const qrTarget = buildVerificationQrTarget(record.trackingId);
  try {
    drawQrCodeOnPdf(doc, qrTarget, 160, 40, 32);
    doc.setFontSize(6.5);
    doc.setTextColor(110, 110, 110);
    doc.text("Official Verification QR", 176, 75, { align: "center" });
    doc.setFontSize(5.5);
    doc.setTextColor(130, 130, 130);
    doc.text(record.trackingId, 176, 78, { align: "center" });
  } catch (err) {
    console.error("QR Code rendering fallback:", err);
  }

  y = 80;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...green);
  doc.text("1. SUBMITTED GOVERNMENT FORM DATA", 14, y);

  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);

  for (const field of record.mappedFields) {
    doc.setTextColor(30, 30, 30);
    doc.setFont("helvetica", "bold");
    doc.text(field.govFieldLabelEn.slice(0, 52), 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(field.value).slice(0, 50), 108, y);
    doc.setDrawColor(230, 230, 230);
    doc.line(14, y + 1.5, 196, y + 1.5);
    y += 6;
    if (y > 245) {
      doc.addPage();
      y = 18;
    }
  }

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...green);
  doc.text("2. SUBMITTED & AUTO-CONVERTED DOCUMENTS", 14, y);

  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  for (const d of record.documents) {
    const statusText = d.metadata.converted
      ? `AUTO-CONVERTED: ${d.metadata.fileName} (${d.metadata.fileSize})`
      : `ATTACHED: ${d.metadata.fileName} (${d.metadata.fileSize})`;
    doc.setTextColor(30, 30, 30);
    doc.text(d.labelEn.slice(0, 48), 14, y);
    doc.setTextColor(...green);
    doc.text(statusText.slice(0, 55), 104, y);
    y += 6;
  }

  y += 4;
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 110);
  doc.text(
    "* Official Note: Converted digital documents (PDF/JPG) are securely archived in the Central DBT Dispatch Queue.",
    14,
    y
  );
  y += 4;
  doc.text(
    `Verifying officers inspect, preview, and download the complete dossier at: /officer?search=${record.trackingId}`,
    14,
    y
  );

  const fileLabel = `${record.trackingId}-receipt-${language}.pdf`;
  doc.save(fileLabel);
}
