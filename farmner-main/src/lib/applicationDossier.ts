import { jsPDF } from "jspdf";
import { buildCopilotChecklist } from "@/lib/copilot";
import {
  DocumentReadinessSummary,
  EligibilityAssessment,
  FarmerProfile,
} from "@/lib/copilotTypes";
import { SchemeRow } from "@/hooks/useSchemes";

export type DossierSection = {
  title: string;
  lines: string[];
};

export type ApplicationDossier = {
  title: string;
  subtitle: string;
  schemeTitle: string;
  readinessPct: number;
  confidence: number;
  generatedAt: string;
  sections: DossierSection[];
};

export type DossierExportOptions = {
  scheme: SchemeRow;
  profile?: Partial<FarmerProfile> | null;
  readiness: DocumentReadinessSummary;
  assessment: EligibilityAssessment;
  checklist?: string[];
  completedDocs?: string[];
  pendingDocs?: string[];
  language?: "en" | "hi";
};

const unique = (items: string[]) => [...new Set(items.filter(Boolean))];

const safe = (value?: string | null) => (value && value.trim() ? value : "Not provided");

function buildProfileSection(profile?: Partial<FarmerProfile> | null) {
  const current = profile ?? {};

  return {
    title: "Farmer profile snapshot",
    lines: [
      `Name: ${safe(current.displayName)}`,
      `State: ${safe(current.state)}`,
      `Location: ${safe(current.location)}`,
      `Category: ${safe(current.category)}`,
      `Landholding: ${safe(current.landholding)}`,
      `Crop focus: ${safe(current.cropType)}`,
      `Income band: ${safe(current.incomeBand)}`,
      `Business type: ${safe(current.businessType)}`,
    ],
  };
}

function buildReadinessLines(readiness: DocumentReadinessSummary) {
  if (!readiness?.entries || !Array.isArray(readiness.entries)) {
    return [];
  }

  return (readiness.requiredDocs || []).map((documentType) => {
    const entry = readiness.entries.find((item) => item.documentType === documentType);
    if (!entry) {
      return `${documentType}: Missing`;
    }

    const notes = [
      entry.fileName ? `File: ${entry.fileName}` : "",
      entry.qualityWarnings?.length ? `Warnings: ${entry.qualityWarnings.join(", ")}` : "",
      entry.missingFields?.length ? `Missing fields: ${entry.missingFields.join(", ")}` : "",
      entry.manualOverride ? "Accepted with manual review" : "",
    ].filter(Boolean);

    return `${documentType}: ${(entry.status || "PENDING").replace(/_/g, " ")}${notes.length ? ` | ${notes.join(" | ")}` : ""}`;
  });
}

export function buildApplicationDossier({
  scheme,
  profile,
  readiness,
  assessment,
  checklist,
  completedDocs = [],
  pendingDocs = [],
  language = "en",
}: DossierExportOptions): ApplicationDossier {
  const finalChecklist = checklist && checklist.length ? checklist : buildCopilotChecklist(scheme, assessment, readiness);

  const docReadinessLines = [
    `Completion: ${readiness?.completionPct ?? 0}%`,
    `Verified / Ready documents: ${
      completedDocs?.length
        ? completedDocs.join(", ")
        : (readiness as any)?.verifiedDocs?.length
        ? (readiness as any).verifiedDocs.join(", ")
        : readiness?.uploadedDocs?.length
        ? readiness.uploadedDocs.join(", ")
        : "None marked yet"
    }`,
    `Pending documents to arrange: ${
      pendingDocs?.length
        ? pendingDocs.join(", ")
        : (readiness as any)?.missingDocs?.length
        ? (readiness as any).missingDocs.join(", ")
        : readiness?.criticalMissing?.length
        ? readiness.criticalMissing.join(", ")
        : "None"
    }`,
    ...buildReadinessLines(readiness),
  ];

  const sections: DossierSection[] = [
    {
      title: "Scheme snapshot",
      lines: [
        `Scheme: ${scheme.title}`,
        `Category: ${scheme.category}`,
        `State: ${scheme.state}`,
        `Benefit type: ${scheme.benefit_type}`,
        `Maximum benefit: ${scheme.max_benefit ?? "Not specified"}`,
        `Deadline: ${scheme.application_deadline ?? "Open or ongoing"}`,
        `Ministry: ${scheme.ministry ?? "Ministry of Agriculture and Farmers Welfare"}`,
        `Official portal link: ${scheme.website_url ?? "https://agricoop.gov.in"}`,
      ],
    },
    buildProfileSection(profile),
    {
      title: "Eligibility scorecard",
      lines: unique([
        `Informational Status: ${(assessment?.status || "needs_info").replace(/_/g, " ").toUpperCase()} (Self-Assessment Only)`,
        `Evaluation Confidence: ${assessment?.confidence ?? 50}%`,
        `Summary: ${assessment?.explanation || "Self-assessment evaluation."}`,
        ...(assessment?.matchedCriteria || []).map((item) => `Matched: ${item}`),
        ...(assessment?.missingCriteria || []).map((item) => `Missing / Review: ${item}`),
        ...(assessment?.risks || []).map((item) => `Watch-out: ${item}`),
        "Notice: This is a preliminary self-check aid, NOT an official government approval.",
      ]),
    },
    {
      title: "Document readiness",
      lines: docReadinessLines,
    },
    {
      title: "Next best actions",
      lines: unique([
        ...assessment.nextSteps,
        ...finalChecklist,
        "Visit your nearest Common Service Centre (CSC) or official portal to submit.",
        "For free official telephone assistance, call the Kisan Call Centre at 1800-180-1551.",
      ]),
    },
  ];

  const appTitle = "Smart Kisaan / Samarth Shayak";
  const appSubtitle =
    language === "hi"
      ? "सरकारी योजना आवेदन सारांश (तैयारी हेतु व्यक्तिगत दस्तावेज़)"
      : "Government Scheme Application Preparation Dossier";

  return {
    title: appTitle,
    subtitle: appSubtitle,
    schemeTitle: scheme.title,
    readinessPct: readiness.completionPct,
    confidence: assessment.confidence,
    generatedAt: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    sections,
  };
}

export function exportApplicationDossierPdf(dossier: ApplicationDossier) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - margin) return;
    doc.addPage();
    y = margin;
  };

  const writeWrappedText = (text: string, size = 11, color: [number, number, number] = [52, 57, 70]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth);
    ensureSpace(lines.length * (size + 4));
    doc.text(lines, margin, y);
    y += lines.length * (size + 4) + 6;
  };

  doc.setFillColor(19, 77, 72);
  doc.roundedRect(margin, y, contentWidth, 108, 18, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(dossier.title, margin + 20, y + 32);
  doc.setFontSize(15);
  doc.text(dossier.schemeTitle, margin + 20, y + 56);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(dossier.subtitle, margin + 20, y + 76);
  doc.text(`Generated: ${dossier.generatedAt}`, margin + 20, y + 92);

  doc.setFillColor(240, 247, 244);
  doc.roundedRect(pageWidth - margin - 160, y + 18, 140, 70, 16, 16, "F");
  doc.setTextColor(19, 77, 72);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`Eligibility ${dossier.confidence}%`, pageWidth - margin - 145, y + 45);
  doc.text(`Readiness ${dossier.readinessPct}%`, pageWidth - margin - 145, y + 68);

  y += 132;

  for (const section of dossier.sections) {
    ensureSpace(64);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, y, contentWidth, 30, 12, 12, "F");
    doc.setTextColor(19, 77, 72);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(section.title, margin + 14, y + 20);
    y += 42;

    for (const line of section.lines) {
      writeWrappedText(`- ${line}`);
    }

    y += 4;
  }

  // Mandatory Safety & Disclaimer Notice (Requirement F)
  ensureSpace(90);
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(margin, y, contentWidth, 68, 10, 10, "F");
  doc.setTextColor(146, 64, 14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("IMPORTANT NOTICE / IMPORTANT GUIDANCE:", margin + 14, y + 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  const disclaimerText =
    "This dossier is generated solely as a personal preparation aid by Smart Kisaan / Samarth Shayak to help farmers organize required documents. It is NOT an official government approval, sanction letter, or submitted application. All formal submissions must be completed on official government portals (e.g. pmkisan.gov.in) or at authorized CSC centers. Kisan Helpline: 1800-180-1551.";
  const disclaimerLines = doc.splitTextToSize(disclaimerText, contentWidth - 28);
  doc.text(disclaimerLines, margin + 14, y + 32);

  return doc;
}
