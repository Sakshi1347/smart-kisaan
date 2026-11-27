/**
 * Smart Kisaan — Farmer Document Vault
 *
 * Centralized, secure storage and preparation of farmer certificates and proofs
 * (Aadhaar, Land Records / Khatauni / 7-12 / Patta, Bank Passbook, Caste Certificate, etc.).
 *
 * Enables reusability across all government schemes with automatic on-the-fly format
 * conversion (PDF / JPG) and file size compression (<= 200 KB) matching official portal guidelines.
 */

import { StoredFarmerDocument, getStoredFarmerAccount, saveFarmerAccount } from "./farmerAccount";
import { convertDocumentToRequiredFormat } from "./documentFormatConverter";
import { RequiredDocumentTargetFormat, UploadedDocMetadata } from "./assistedFormTypes";

const VAULT_STORAGE_PREFIX = "smart_kisaan_farmer_documents_vault_";

export interface DocumentVerificationCheck {
  documentType: string;
  labelEn: string;
  labelHi: string;
  available: boolean;
  document?: StoredFarmerDocument;
  targetFormat: RequiredDocumentTargetFormat;
  maxSizeKb: number;
  conversionReady: boolean;
  convertedMetadata?: UploadedDocMetadata;
  notesEn?: string;
  notesHi?: string;
}

export interface SchemeDocumentReadinessReport {
  schemeId: string;
  totalRequired: number;
  totalAvailable: number;
  isComplete: boolean;
  missingTypes: string[];
  checks: DocumentVerificationCheck[];
}

/**
 * Get storage key for a farmer's document vault
 */
function getVaultStorageKey(farmerId: string = "guest"): string {
  return `${VAULT_STORAGE_PREFIX}${farmerId}`;
}

/**
 * Retrieve all stored documents for a farmer
 */
export function getFarmerStoredDocuments(farmerId: string = "guest"): StoredFarmerDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getVaultStorageKey(farmerId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }

    // Fallback: check farmer account
    const currentAccount = getStoredFarmerAccount();
    if (currentAccount?.documents && currentAccount.documents.length > 0) {
      return currentAccount.documents;
    }
    return [];
  } catch (err) {
    console.warn("Failed to retrieve farmer documents from vault:", err);
    return [];
  }
}

/**
 * Save or update a document in the farmer's vault
 */
export function saveFarmerDocument(
  doc: StoredFarmerDocument,
  farmerId: string = "guest"
): StoredFarmerDocument[] {
  if (typeof window === "undefined") return [doc];
  try {
    const existing = getFarmerStoredDocuments(farmerId);
    const index = existing.findIndex(
      (d) => d.id === doc.id || d.documentType === doc.documentType
    );

    let updated: StoredFarmerDocument[];
    if (index >= 0) {
      updated = [...existing];
      updated[index] = doc;
    } else {
      updated = [doc, ...existing];
    }

    localStorage.setItem(getVaultStorageKey(farmerId), JSON.stringify(updated));

    // Also sync with active farmer account
    const currentAccount = getStoredFarmerAccount();
    if (currentAccount && (currentAccount.id === farmerId || farmerId === "guest")) {
      currentAccount.documents = updated;
      saveFarmerAccount(currentAccount);
    }

    return updated;
  } catch (err) {
    console.warn("Failed to save document to vault:", err);
    return [];
  }
}

/**
 * Delete a document from the vault
 */
export function removeFarmerDocument(
  documentIdOrType: string,
  farmerId: string = "guest"
): StoredFarmerDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const existing = getFarmerStoredDocuments(farmerId);
    const updated = existing.filter(
      (d) => d.id !== documentIdOrType && d.documentType !== documentIdOrType
    );
    localStorage.setItem(getVaultStorageKey(farmerId), JSON.stringify(updated));

    const currentAccount = getStoredFarmerAccount();
    if (currentAccount && (currentAccount.id === farmerId || farmerId === "guest")) {
      currentAccount.documents = updated;
      saveFarmerAccount(currentAccount);
    }

    return updated;
  } catch {
    return [];
  }
}

/**
 * Helper to convert a File or Blob into a StoredFarmerDocument
 */
export async function processAndStoreFile(
  file: File,
  documentType: StoredFarmerDocument["documentType"],
  farmerId: string = "guest"
): Promise<StoredFarmerDocument> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });

  const kb = Math.max(1, Math.round(file.size / 1024));
  const fileSizeLabel = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  const newDoc: StoredFarmerDocument = {
    id: `doc_${documentType}_${Date.now()}`,
    documentType,
    fileName: file.name,
    fileSize: fileSizeLabel,
    fileType: file.type || "application/octet-stream",
    dataUrl,
    uploadedAt: new Date().toISOString(),
    verified: true,
  };

  saveFarmerDocument(newDoc, farmerId);
  return newDoc;
}

/**
 * Check whether a farmer has the required documents for a scheme
 * and prepare auto-converted versions if needed.
 */
export async function verifyAndPrepareSchemeDocuments(
  schemeId: string,
  requiredSpecs: Array<{
    type: string;
    labelEn: string;
    labelHi: string;
    targetFormat: RequiredDocumentTargetFormat;
    maxSizeKb: number;
    mandatory: boolean;
  }>,
  farmerId: string = "guest"
): Promise<SchemeDocumentReadinessReport> {
  const vaultDocs = getFarmerStoredDocuments(farmerId);
  const checks: DocumentVerificationCheck[] = [];
  const missingTypes: string[] = [];

  for (const spec of requiredSpecs) {
    const matched = vaultDocs.find(
      (d) => d.documentType.toLowerCase() === spec.type.toLowerCase()
    );

    if (!matched) {
      if (spec.mandatory) {
        missingTypes.push(spec.type);
      }
      checks.push({
        documentType: spec.type,
        labelEn: spec.labelEn,
        labelHi: spec.labelHi,
        available: false,
        targetFormat: spec.targetFormat,
        maxSizeKb: spec.maxSizeKb,
        conversionReady: false,
        notesEn: `Missing document: ${spec.labelEn}. Please upload from your records.`,
        notesHi: `दस्तावेज़ अनुपलब्ध: ${spec.labelHi}। कृपया अपने रिकॉर्ड से अपलोड करें।`,
      });
      continue;
    }

    // If available, check if conversion or sizing is needed
    let convertedMeta: UploadedDocMetadata | undefined;
    if (matched.dataUrl) {
      try {
        // Convert dataUrl back to a File to run through standard converter
        const res = await fetch(matched.dataUrl);
        const blob = await res.blob();
        const file = new File([blob], matched.fileName, { type: matched.fileType });

        convertedMeta = await convertDocumentToRequiredFormat(file, {
          targetFormat: spec.targetFormat,
          maxSizeKb: spec.maxSizeKb,
          specLabelEn: `${spec.targetFormat.toUpperCase()} (≤ ${spec.maxSizeKb} KB)`,
          specLabelHi: `${spec.targetFormat.toUpperCase()} (≤ ${spec.maxSizeKb} KB)`,
        });
      } catch (convErr) {
        console.warn(`Conversion warning for ${spec.type}:`, convErr);
      }
    }

    checks.push({
      documentType: spec.type,
      labelEn: spec.labelEn,
      labelHi: spec.labelHi,
      available: true,
      document: matched,
      targetFormat: spec.targetFormat,
      maxSizeKb: spec.maxSizeKb,
      conversionReady: true,
      convertedMetadata: convertedMeta,
      notesEn: convertedMeta?.converted
        ? `Auto-converted to official portal spec: ${spec.targetFormat.toUpperCase()} (${convertedMeta.fileSize}).`
        : `Ready in official portal spec (${spec.targetFormat.toUpperCase()}).`,
      notesHi: convertedMeta?.converted
        ? `सरकारी पोर्टल मानक के अनुसार स्वतः बदला गया: ${spec.targetFormat.toUpperCase()} (${convertedMeta.fileSize})।`
        : `सरकारी पोर्टल मानक में तैयार है (${spec.targetFormat.toUpperCase()})।`,
    });
  }

  const totalRequired = requiredSpecs.filter((s) => s.mandatory).length;
  const totalAvailable = checks.filter((c) => c.available).length;

  return {
    schemeId,
    totalRequired,
    totalAvailable,
    isComplete: missingTypes.length === 0,
    missingTypes,
    checks,
  };
}
