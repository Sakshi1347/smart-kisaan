import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AssistedFormFilling from "@/components/AssistedFormFilling";
import OfficerPortal from "@/pages/OfficerPortal";
import Dashboard from "@/pages/Dashboard";
import { PM_KISAN_APPLICATION_SCHEMA } from "@/lib/assistedFormSchemas";
import { saveApplicationDraft } from "@/lib/assistedFormDrafts";
import { ApplicationDraft } from "@/lib/assistedFormTypes";
import { convertDocumentToRequiredFormat } from "@/lib/documentFormatConverter";
import { getSubmittedApplication } from "@/lib/submittedApplications";
import { saveFarmerAccount } from "@/lib/farmerAccount";

vi.mock("@/hooks/useSchemes", () => ({
  useSchemes: () => ({ data: [], isLoading: false }),
  useSchemeCategories: () => ({ data: [] }),
  useSchemeStates: () => ({ data: [] }),
}));

const renderWithProviders = (ui: React.ReactElement, initialRoute = "/") => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <AccessibilityProvider>
            <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
          </AccessibilityProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

describe("Inline Document Auto-Converter & End-to-End In-App Submission", () => {
  beforeEach(() => {
    localStorage.clear();

    Object.defineProperty(window, "speechSynthesis", {
      writable: true,
      configurable: true,
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: vi.fn().mockReturnValue([]),
      },
    });
  });

  it("auto-converts a PNG upload to scheme-required PDF format via convertDocumentToRequiredFormat", async () => {
    const pngFile = new File(["fake-png-bytes"], "my_khatauni_photo.png", {
      type: "image/png",
    });

    const result = await convertDocumentToRequiredFormat(pngFile, {
      targetFormat: "pdf",
      maxSizeKb: 200,
      specLabelEn: "PM-KISAN Standard: PDF (≤ 200 KB)",
      specLabelHi: "पीएम-किसान मानक: PDF (≤ 200 KB)",
    });

    expect(result.converted).toBe(true);
    expect(result.targetFormat).toBe("pdf");
    expect(result.fileName).toBe("my_khatauni_photo_converted.pdf");
    expect(result.fileType).toBe("application/pdf");
    expect(result.originalFileName).toBe("my_khatauni_photo.png");
    expect(result.conversionNoteEn).toContain("Auto-converted my_khatauni_photo.png");
  });

  it("auto-converts a PNG land photo right inside AssistedFormFilling upload step without a separate section", async () => {
    const draft: ApplicationDraft = {
      id: "draft_inline_convert",
      schemeId: "pm-kisan",
      farmerId: "guest",
      farmerName: "Rameshwar",
      answers: { q_name: "Rameshwar" },
      uploadedDocuments: {},
      currentQuestionIndex: 10, // Land Record upload question (requires PDF <= 200 KB)
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveApplicationDraft(draft);

    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Displays inline scheme format requirement notice
    expect(screen.getByText(/PM-KISAN Standard: PDF/i)).toBeInTheDocument();

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const rawPhoto = new File(["camera-photo-bytes"], "land_camera_shot.png", {
      type: "image/png",
    });

    fireEvent.change(fileInput, { target: { files: [rawPhoto] } });

    await waitFor(() => {
      expect(screen.getAllByText(/land_camera_shot_converted\.pdf/i).length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText(/Auto-converted land_camera_shot\.png/i).length).toBeGreaterThan(0);
  });

  it("submits application directly inside Smart Kisaan, tracks it, and allows 1-click Officer approval without re-entry", async () => {
    saveFarmerAccount({
      id: "farmer_test_1",
      name: "Harish Chandra Yadav",
      preferredLanguage: "en",
      mobileNumber: "9876543210",
      isAssisted: false,
      requirements: [],
      preferredMethod: "read_simple_text",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const completeDraft: ApplicationDraft = {
      id: "draft_submit_e2e",
      schemeId: "pm-kisan",
      farmerId: "farmer_test_1",
      farmerName: "Harish Chandra Yadav",
      answers: {
        q_name: "Harish Chandra Yadav",
        q_mobile: "9876543210",
        q_state_district: "Uttar Pradesh, Varanasi",
        q_tehsil_village: "Pindra, Karoma",
        q_category: "OBC",
        q_farmer_type: "SMALL_MARGINAL",
        q_land_khata_khasra: "Khata 124, Khasra 58/2",
        q_land_ownership: "SINGLE",
        q_bank_details: "A/C: 30129485712, IFSC: SBIN0001234",
        q_taxpayer_exclusion: "NO_EXCLUSION",
        q_doc_land: "[Auto-Converted: khatauni_converted.pdf]",
        q_doc_passbook: "[Auto-Converted: passbook_converted.pdf]",
      },
      uploadedDocuments: {
        q_doc_land: {
          fileName: "khatauni_converted.pdf",
          fileSize: "120 KB",
          fileType: "application/pdf",
          uploadedAt: new Date().toISOString(),
          originalFileName: "khatauni_photo.jpg",
          originalFileSize: "2.1 MB",
          converted: true,
          targetFormat: "pdf",
          conversionNoteEn: "Auto-converted khatauni_photo.jpg (2.1 MB) → khatauni_converted.pdf (120 KB)",
        },
        q_doc_passbook: {
          fileName: "passbook_converted.pdf",
          fileSize: "95 KB",
          fileType: "application/pdf",
          uploadedAt: new Date().toISOString(),
          originalFileName: "passbook.png",
          originalFileSize: "1.4 MB",
          converted: true,
          targetFormat: "pdf",
          conversionNoteEn: "Auto-converted passbook.png (1.4 MB) → passbook_converted.pdf (95 KB)",
        },
      },
      currentQuestionIndex: 11,
      isCompleted: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveApplicationDraft(completeDraft);

    renderWithProviders(
      <Routes>
        <Route path="/apply/:schemeId" element={<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />} />
        <Route path="/officer" element={<OfficerPortal />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>,
      "/apply/pm-kisan"
    );

    // Check farmer confirmation box & click Submit Application Now
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);

    const submitBtn = screen.getByRole("button", { name: /Submit Application Now/i });
    fireEvent.click(submitBtn);

    // Verify immediate Tracking ID & Submitted Confirmation screen
    const trackingEl = await screen.findByText(/^SK-PMKISA-\d{4}-\d{6}$/);
    const trackingId = trackingEl.textContent!.trim();
    expect(screen.getAllByText(/Application Submitted/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/khatauni_converted\.pdf/i).length).toBeGreaterThan(0);

    // Verify persistence
    expect(getSubmittedApplication(trackingId)?.status).toBe("submitted");

    // Navigate to Officer / CSC Approval Demo inside the app (no retyping!)
    const officerLink = screen.getByRole("link", { name: /Open Officer \/ CSC Approval Demo/i });
    fireEvent.click(officerLink);

    expect(await screen.findByText(/Submitted Farmer Applications & Automated Dispatch Queue/i)).toBeInTheDocument();
    expect(screen.getByText("Khata 124, Khasra 58/2")).toBeInTheDocument();

    // Officer approves enrollment in 1 click
    const approveBtn = screen.getByRole("button", { name: /Verify & Approve Enrollment/i });
    fireEvent.click(approveBtn);

    expect(getSubmittedApplication(trackingId)?.status).toBe("enrolled");
    expect(screen.getAllByText(/Approved & Enrolled/i).length).toBeGreaterThan(0);

    // Back to Farmer Dashboard -> shows live "Approved & Enrolled" status
    fireEvent.click(screen.getByRole("link", { name: /Back to Farmer Dashboard/i }));
    expect(await screen.findByText(trackingId)).toBeInTheDocument();
    expect(screen.getAllByText(/Approved & Enrolled/i).length).toBeGreaterThan(0);
  });
});
