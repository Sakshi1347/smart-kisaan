/**
 * Assisted Government Scheme Application Form Types
 *
 * Defines conversational question mapping to official government application fields,
 * validation rules, required document conversion specs, and submission/draft persistence.
 */

import { FarmerProfile } from "./copilotTypes";
import { FarmerAccount } from "./farmerAccount";

export type FormFieldType =
  | "text"
  | "number"
  | "choice_cards"
  | "select"
  | "file"
  | "declaration";

export type RequiredDocumentTargetFormat = "pdf" | "jpg" | "png";

export interface DocumentFormatRequirement {
  targetFormat: RequiredDocumentTargetFormat;
  maxSizeKb: number;
  specLabelEn: string;
  specLabelHi: string;
}

export interface ChoiceOption {
  value: string;
  labelEn: string;
  labelHi: string;
  descEn?: string;
  descHi?: string;
  iconName?: string;
}

export interface AssistedQuestion {
  id: string;
  /** Official Government Application Field name (e.g., 'ApplicantName', 'LandholdingHectares') */
  govFieldKey: string;
  govFieldLabelEn: string;
  govFieldLabelHi: string;
  /** Simple conversational question asked to the farmer */
  questionEn: string;
  questionHi: string;
  /** Simple everyday explanation of why the question is asked */
  explanationEn: string;
  explanationHi: string;
  /** Concrete example to guide low-literacy farmers */
  exampleEn?: string;
  exampleHi?: string;
  type: FormFieldType;
  options?: ChoiceOption[];
  required: boolean;
  placeholderEn?: string;
  placeholderHi?: string;
  /** Validation rules */
  validationRegex?: RegExp;
  validationErrorEn?: string;
  validationErrorHi?: string;
  /** Profile pre-fill callback */
  prefill?: (profile?: FarmerProfile | null, account?: FarmerAccount | null) => string | undefined;
  /** If type === 'file', the expected document type */
  documentType?: "aadhaar" | "land_record" | "bank_passbook" | "sowing_certificate" | "photo";
  /** Target scheme format & size specification for automatic inline conversion */
  requiredFormatSpec?: DocumentFormatRequirement;
}

export interface SchemeApplicationSchema {
  schemeId: string;
  schemeTitleEn: string;
  schemeTitleHi: string;
  officialPortalUrl: string;
  officialPortalName: string;
  descriptionEn: string;
  descriptionHi: string;
  helplinePhone: string;
  questions: AssistedQuestion[];
}

export interface UploadedDocMetadata {
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadedAt: string;
  /** Auto-conversion metadata */
  originalFileName?: string;
  originalFileSize?: string;
  originalFileType?: string;
  converted?: boolean;
  targetFormat?: RequiredDocumentTargetFormat;
  conversionNoteEn?: string;
  conversionNoteHi?: string;
  /** Bounded data URL (<= ~250KB) for preview/download inside submitted package */
  convertedDataUrl?: string;
}

export interface ApplicationDraft {
  id: string;
  schemeId: string;
  farmerId: string;
  farmerName: string;
  answers: Record<string, string>;
  uploadedDocuments: Record<string, UploadedDocMetadata>;
  currentQuestionIndex: number;
  isCompleted: boolean;
  officialReferenceId?: string;
  createdAt: string;
  updatedAt: string;
}
