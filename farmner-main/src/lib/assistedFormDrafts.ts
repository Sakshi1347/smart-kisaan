/**
 * Assisted Application Draft Storage & PDF Exporter
 *
 * Provides offline client-side persistence for incomplete drafts,
 * final review export, and official filled government application generation.
 */

import { jsPDF } from "jspdf";
import { ApplicationDraft, SchemeApplicationSchema, UploadedDocMetadata } from "./assistedFormTypes";

const DRAFT_STORAGE_PREFIX = "smart_kisaan_app_draft";

export function getDraftStorageKey(schemeId: string, farmerId?: string): string {
  const safeFarmerId = farmerId || "guest";
  return `${DRAFT_STORAGE_PREFIX}:${schemeId}:${safeFarmerId}`;
}

export function saveApplicationDraft(draft: ApplicationDraft): void {
  if (typeof window === "undefined") return;
  try {
    const key = getDraftStorageKey(draft.schemeId, draft.farmerId);
    draft.updatedAt = new Date().toISOString();
    localStorage.setItem(key, JSON.stringify(draft));

    // Also update draft registry index
    const indexKey = "smart_kisaan_all_draft_keys";
    const rawIndex = localStorage.getItem(indexKey);
    const keys: string[] = rawIndex ? JSON.parse(rawIndex) : [];
    if (!keys.includes(key)) {
      keys.push(key);
      localStorage.setItem(indexKey, JSON.stringify(keys));
    }
  } catch (err) {
    console.warn("Failed to persist application draft:", err);
  }
}

export function getApplicationDraft(
  schemeId: string,
  farmerId?: string
): ApplicationDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const key = getDraftStorageKey(schemeId, farmerId);
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function deleteApplicationDraft(schemeId: string, farmerId?: string): void {
  if (typeof window === "undefined") return;
  try {
    const key = getDraftStorageKey(schemeId, farmerId);
    localStorage.removeItem(key);
  } catch (err) {
    console.warn("Failed to remove draft:", err);
  }
}

export function listAllFarmerDrafts(farmerId?: string): ApplicationDraft[] {
  if (typeof window === "undefined") return [];
  try {
    const indexKey = "smart_kisaan_all_draft_keys";
    const rawIndex = localStorage.getItem(indexKey);
    const keys: string[] = rawIndex ? JSON.parse(rawIndex) : [];
    const drafts: ApplicationDraft[] = [];

    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed: ApplicationDraft = JSON.parse(raw);
          if (!farmerId || parsed.farmerId === farmerId || parsed.farmerId === "guest") {
            drafts.push(parsed);
          }
        } catch {
          // ignore corrupted entry
        }
      }
    }
    return drafts;
  } catch {
    return [];
  }
}

/**
 * Exports a filled official government scheme application PDF
 */
export function exportFilledApplicationPdf(
  schema: SchemeApplicationSchema,
  draft: ApplicationDraft,
  language: "en" | "hi" = "en"
): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const primaryColor = [11, 46, 89]; // Deep Navy
  const secondaryColor = [40, 116, 52]; // Agricultural Green
  const textColor = [20, 20, 20];
  const mutedColor = [90, 90, 90];

  let y = 18;

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, y, 182, 18, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text("SMART KISAAN / SAMARTH SHAYAK", 105, y + 7, { align: "center" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    "OFFICIAL SCHEME APPLICATION DOSSIER — PRE-FILLED ENROLLMENT RECORD",
    105,
    y + 13,
    { align: "center" }
  );

  y += 24;

  // Scheme Title & Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(schema.schemeTitleEn, 14, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
  doc.text(`Official Portal: ${schema.officialPortalName} (${schema.officialPortalUrl})`, 14, y);

  y += 5;
  const refId =
    draft.officialReferenceId ||
    `SK-APP-${draft.schemeId.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
  doc.text(
    `Application Ref: ${refId}   |   Date Generated: ${new Date().toLocaleDateString("en-IN")}`,
    14,
    y
  );

  y += 8;

  // Section 1: Pre-filled Government Application Fields Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text("1. AUTO-FILLED APPLICATION FORM FIELDS", 14, y);

  y += 4;

  // Table Header
  doc.setFillColor(240, 244, 250);
  doc.rect(14, y, 182, 7, "F");
  doc.setDrawColor(200, 210, 225);
  doc.rect(14, y, 182, 7, "S");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("Official Government Field Name", 17, y + 5);
  doc.text("Applicant Value Entered", 110, y + 5);

  y += 7;

  // Table Rows
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);

  for (const q of schema.questions) {
    if (q.type === "file") continue; // File attachments handled in Section 2

    const rawVal = draft.answers[q.id];
    let displayVal = "— Not provided —";

    if (rawVal) {
      if (q.options) {
        const matched = q.options.find((o) => o.value === rawVal);
        displayVal = matched ? matched.labelEn : rawVal;
      } else {
        displayVal = rawVal;
      }
    }

    doc.setDrawColor(220, 225, 235);
    doc.line(14, y + 6, 196, y + 6);

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFont("helvetica", "bold");
    doc.text(q.govFieldLabelEn.slice(0, 52), 17, y + 4.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(displayVal.startsWith("—") ? 180 : 20, 20, 20);
    doc.text(displayVal.slice(0, 48), 110, y + 4.5);

    y += 6.5;

    if (y > 240) {
      doc.addPage();
      y = 18;
    }
  }

  y += 6;

  // Section 2: Attached Supporting Documents Checklist
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text("2. ATTACHED SUPPORTING DOCUMENTS CHECKLIST", 14, y);

  y += 4;

  const fileQuestions = schema.questions.filter((q) => q.type === "file");
  for (const fq of fileQuestions) {
    const uploaded = draft.uploadedDocuments[fq.id];
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setDrawColor(220, 225, 235);
    doc.line(14, y + 6, 196, y + 6);

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(fq.govFieldLabelEn, 17, y + 4.5);

    if (uploaded) {
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.text(`[✓ ATTACHED: ${uploaded.fileName} (${uploaded.fileSize})]`, 110, y + 4.5);
    } else {
      doc.setTextColor(200, 50, 50);
      doc.setFont("helvetica", "bold");
      doc.text("[! PENDING: To be submitted at CSC center]", 110, y + 4.5);
    }
    y += 6.5;
  }

  y += 8;

  // Section 3: Official Notice & Farmer Confirmation
  doc.setFillColor(252, 248, 235);
  doc.setDrawColor(230, 215, 170);
  doc.roundedRect(14, y, 182, 24, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(140, 80, 10);
  doc.text("OFFICIAL GOVERNMENT SUBMISSION NOTICE & HELPLINE:", 18, y + 5.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(70, 70, 70);
  doc.text(
    "1. This document is a genuine pre-filled preparation aid generated by Smart Kisaan / Samarth Shayak.",
    18,
    y + 10.5
  );
  doc.text(
    `2. Final official enrollment requires physical or OTP verification on ${schema.officialPortalName} or at a local CSC.`,
    18,
    y + 15
  );
  doc.text(
    `3. Official National Helpline: ${schema.helplinePhone} (Free agricultural advice & scheme status).`,
    18,
    y + 19.5
  );

  y += 28;

  // Signature Blocks
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text("_____________________________", 20, y);
  doc.text("_____________________________", 130, y);

  y += 4;
  doc.text("Applicant Farmer Signature / Thumb Impression", 15, y);
  doc.text("CSC VLE / Facilitator Verification Seal", 125, y);

  // Save the PDF
  const safeFilename = `${schema.schemeId}-filled-application-${draft.farmerName.replace(/\s+/g, "_")}.pdf`;
  doc.save(safeFilename);
}
