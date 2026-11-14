import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AssistedFormFilling from "@/components/AssistedFormFilling";
import SchemeApplication from "@/pages/SchemeApplication";
import SchemeDetails from "@/pages/SchemeDetails";
import { PM_KISAN_APPLICATION_SCHEMA, PMFBY_APPLICATION_SCHEMA, getSchemeApplicationSchema } from "@/lib/assistedFormSchemas";
import { saveApplicationDraft, getApplicationDraft, deleteApplicationDraft, ApplicationDraft } from "@/lib/assistedFormDrafts";
import { saveFarmerAccount } from "@/lib/farmerAccount";

const mockSchemes = [
  {
    id: "pm-kisan",
    title: "PM-KISAN Samman Nidhi",
    description: "Direct income support of Rs 6,000 per year for farmer families.",
    category: "Income Support",
    state: "Central",
    benefit_type: "Cash Transfer",
    max_benefit: "₹6,000 / year",
    eligibility: "All landholding farmer families",
    website_url: "https://pmkisan.gov.in",
    benefits: ["₹6,000 direct income support per year in 3 installments"],
    documents: ["Aadhaar Card", "Land Record (Khatauni)", "Bank Passbook"],
    verification_note: "Aadhaar eKYC is mandatory for receiving DBT installments.",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    status: "active",
  },
  {
    id: "pmfby",
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    description: "Affordable crop insurance coverage against natural calamities.",
    category: "Crop Insurance",
    state: "Central",
    benefit_type: "Insurance Claim",
    max_benefit: "Sum Insured based on crop scale of finance",
    eligibility: "Farmers growing notified crops in notified areas",
    website_url: "https://pmfby.gov.in",
    benefits: ["Comprehensive crop risk coverage from sowing to post-harvest"],
    documents: ["Aadhaar Card", "Land Record / Tenancy Agreement", "Sowing Certificate"],
    ministry: "Ministry of Agriculture & Farmers Welfare",
    status: "active",
  },
];

vi.mock("@/hooks/useSchemes", () => ({
  useSchemes: () => ({ data: mockSchemes, isLoading: false }),
  useSchemeCategories: () => ({ data: ["Income Support", "Crop Insurance"] }),
  useSchemeStates: () => ({ data: ["Central"] }),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

const renderWithProviders = (ui: React.ReactElement, initialRoute = "/") => {
  const queryClient = createTestQueryClient();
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

describe("Smart Kisaan Feature: Assisted Government Scheme Application Form Filling", () => {
  beforeEach(() => {
    localStorage.clear();

    class MockUtterance {
      text = "";
      lang = "";
      rate = 1;
      pitch = 1;
      volume = 1;
      onstart = null;
      onend = null;
      onerror = null;
      constructor(text = "") {
        this.text = text;
      }
    }
    (global as any).SpeechSynthesisUtterance = MockUtterance;
    (window as any).SpeechSynthesisUtterance = MockUtterance;

    // Mock Web Speech Synthesis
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

  // 1. Schema Definition & Question Mapping
  it("provides deterministic mapping between conversational questions and official government fields", () => {
    const schema = getSchemeApplicationSchema("pm-kisan");
    expect(schema).not.toBeNull();
    expect(schema?.questions.length).toBe(12);

    // Verify key field mappings
    const nameQ = schema?.questions.find((q) => q.govFieldKey === "Applicant_Full_Name");
    expect(nameQ?.questionEn).toContain("What is your full name as written on your Aadhaar card?");

    const mobileQ = schema?.questions.find((q) => q.govFieldKey === "Applicant_Mobile_Number");
    expect(mobileQ?.required).toBe(true);
    expect(mobileQ?.validationRegex).toEqual(/^\d{10}$/);

    const landQ = schema?.questions.find((q) => q.govFieldKey === "Land_Khata_Khasra_Number");
    expect(landQ?.explanationEn).toContain("The Revenue Department uses this number");

    const ownershipQ = schema?.questions.find((q) => q.govFieldKey === "Land_Ownership_Type");
    expect(ownershipQ?.type).toBe("choice_cards");
    expect(ownershipQ?.options?.length).toBe(2);
  });

  // 2. Mode Selection: Assisted vs Manual Form
  it("allows switching between Assisted Walkthrough and Standard Manual Form", () => {
    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Mode choice banner
    expect(
      screen.getByText("How would you like to fill this application?")
    ).toBeInTheDocument();

    const manualBtn = screen.getByRole("button", { name: /Standard Form/i });
    expect(manualBtn).toBeInTheDocument();

    const assistedBtn = screen.getByRole("button", { name: /Assisted Walkthrough/i });
    expect(assistedBtn).toBeInTheDocument();

    // Switch to manual form
    fireEvent.click(manualBtn);
    expect(screen.getByText(/View and fill all official government form fields directly/i)).toBeInTheDocument();

    // Switch back to assisted
    fireEvent.click(assistedBtn);
    expect(screen.getByText(/Question 1 of 12/i)).toBeInTheDocument();
  });

  // 3. Conversational Questioning: One Question at a Time with Explanations
  it("asks one question at a time with simple explanations and examples", () => {
    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Question 1
    expect(screen.getByText(/Question 1 of 12/i)).toBeInTheDocument();
    expect(screen.getByText(/What is your full name as written on your Aadhaar card\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Why this field is required:/i)).toBeInTheDocument();
    expect(screen.getByText(/The Government DBT system requires your name to match/i)).toBeInTheDocument();

    // TTS audio button
    expect(screen.getByRole("button", { name: /Listen to section/i })).toBeInTheDocument();
  });

  // 4. Pre-fills from Registered Farmer Profile
  it("pre-fills relevant details from registered farmer profile with full editing capability", () => {
    saveFarmerAccount({
      id: "farmer_profile_1",
      name: "Babu Lal Meena",
      preferredLanguage: "en",
      mobileNumber: "9876543210",
      state: "Rajasthan",
      district: "Jaipur",
      isAssisted: false,
      requirements: [],
      preferredMethod: "read_simple_text",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    const nameInput = screen.getByDisplayValue("Babu Lal Meena");
    expect(nameInput).toBeInTheDocument();

    // Farmer can edit prefilled value
    fireEvent.change(nameInput, { target: { value: "Babu Lal Meena Ji" } });
    expect(nameInput).toHaveValue("Babu Lal Meena Ji");
  });

  // 5. Validation and Handling Missing/Unclear Answers
  it("validates required fields and shows helpful error message without inventing answers", () => {
    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Clear name and try to proceed
    const nameInput = screen.getByRole("textbox");
    fireEvent.change(nameInput, { target: { value: "" } });

    const nextBtn = screen.getByRole("button", { name: /Confirm & Next/i });
    fireEvent.click(nextBtn);

    // Validation warning
    expect(screen.getByText(/This field is required\. Please provide or speak your answer\./i)).toBeInTheDocument();
  });

  // 6. Multiple Ways to Answer: Picture-Based Choice Cards
  it("supports large selectable choice cards for categorical questions", () => {
    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Answer Question 1 (Name)
    const nameInput = screen.getByRole("textbox");
    fireEvent.change(nameInput, { target: { value: "Santosh Kumar" } });
    fireEvent.click(screen.getByRole("button", { name: /Confirm & Next/i }));

    // Answer Question 2 (Mobile)
    const mobileInput = screen.getByRole("textbox");
    fireEvent.change(mobileInput, { target: { value: "9812345678" } });
    fireEvent.click(screen.getByRole("button", { name: /Confirm & Next/i }));

    // Answer Question 3 (State / District)
    const locInput = screen.getByRole("textbox");
    fireEvent.change(locInput, { target: { value: "Uttar Pradesh, Varanasi" } });
    fireEvent.click(screen.getByRole("button", { name: /Confirm & Next/i }));

    // Answer Question 4 (Tehsil / Village)
    const tehsilInput = screen.getByRole("textbox");
    fireEvent.change(tehsilInput, { target: { value: "Pindra Tehsil, Karoma Village" } });
    fireEvent.click(screen.getByRole("button", { name: /Confirm & Next/i }));

    // Question 5: Social Category Choice Cards
    expect(screen.getByText(/What is your social category\?/i)).toBeInTheDocument();
    const obcCard = screen.getByRole("radio", { name: /OBC \(Other Backward Class\)/i });
    expect(obcCard).toBeInTheDocument();
    fireEvent.click(obcCard);
    expect(obcCard).toHaveAttribute("aria-checked", "true");
  });

  // 7. Document Upload with Offline Validation Check
  it("provides accessible document upload and rejects oversized > 5MB files", () => {
    // Save draft at question 11 (Land Document upload)
    const draft: ApplicationDraft = {
      id: "draft_test_doc",
      schemeId: "pm-kisan",
      farmerId: "guest",
      farmerName: "Rameshwar",
      answers: { q_name: "Rameshwar" },
      uploadedDocuments: {},
      currentQuestionIndex: 10, // 11th question
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveApplicationDraft(draft);

    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    expect(screen.getByText(/Upload your Land Record \(Khatauni or Patta\)/i)).toBeInTheDocument();

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    // Oversized 7MB file
    const oversizedFile = new File(["dummy content".repeat(600000)], "large_khatauni.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(screen.getByText(/File size exceeds 5 MB/i)).toBeInTheDocument();

    // Valid 200KB file
    const validFile = new File(["valid land record content"], "khatauni_verified.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getAllByText(/khatauni_verified\.pdf/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Document Attached/i).length).toBeGreaterThan(0);
  });

  // 8. Application Review & Confirmation Screen
  it("renders complete review screen showing all auto-filled government fields and requires confirmation", () => {
    const draft: ApplicationDraft = {
      id: "draft_complete_review",
      schemeId: "pm-kisan",
      farmerId: "guest",
      farmerName: "Harish Chandra",
      answers: {
        q_name: "Harish Chandra",
        q_mobile: "9876543210",
        q_state_district: "Madhya Pradesh, Ujjain",
        q_tehsil_village: "Badnagar, Kharsod",
        q_category: "OBC",
        q_farmer_type: "SMALL_MARGINAL",
        q_land_khata_khasra: "Khata 84, Khasra 12/1",
        q_land_ownership: "SINGLE",
        q_bank_details: "A/C: 1029384756, IFSC: SBIN0004567",
        q_taxpayer_exclusion: "NO_EXCLUSION",
        q_doc_land: "[Attached: khatauni.pdf]",
        q_doc_passbook: "[Attached: passbook.pdf]",
      },
      uploadedDocuments: {
        q_doc_land: {
          fileName: "khatauni.pdf",
          fileSize: "140 KB",
          fileType: "application/pdf",
          uploadedAt: new Date().toISOString(),
        },
      },
      currentQuestionIndex: 11,
      isCompleted: true, // triggers review mode
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveApplicationDraft(draft);

    renderWithProviders(<AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />);

    // Review Title
    expect(screen.getByText(/Application Review & Confirmation/i)).toBeInTheDocument();

    // Auto-filled government fields
    expect(screen.getByText("Applicant_Full_Name")).toBeInTheDocument();
    expect(screen.getByText("Harish Chandra")).toBeInTheDocument();
    expect(screen.getByText("Land_Khata_Khasra_Number")).toBeInTheDocument();
    expect(screen.getByText("Khata 84, Khasra 12/1")).toBeInTheDocument();

    // Official Portal Link button
    const portalLink = screen.getByRole("link", { name: /Open Official Government Portal/i });
    expect(portalLink).toBeInTheDocument();
    expect(portalLink).toHaveAttribute("href", "https://pmkisan.gov.in/RegistrationFormNew.aspx");

    // Download Filled Form PDF Button
    const downloadBtn = screen.getByRole("button", { name: /Download Filled Government Form \(PDF\)/i });
    expect(downloadBtn).toBeInTheDocument();

    // Submission Notice
    expect(screen.getByText(/Official Submission Notice:/i)).toBeInTheDocument();
  });

  // 9. Scheme Details Integration with "Apply for Scheme"
  it("provides Apply for Scheme button on SchemeDetails page routing to /apply/:schemeId", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/schemes/:schemeId" element={<SchemeDetails />} />
      </Routes>,
      "/schemes/pm-kisan"
    );

    const applyButton = await screen.findByRole("link", {
      name: /Apply for Scheme \(Assisted\)/i,
    });
    expect(applyButton).toBeInTheDocument();
    expect(applyButton).toHaveAttribute("href", "/apply/pm-kisan");
  });

  // 10. Secondary Demonstration Scheme: PMFBY Crop Insurance
  it("supports PMFBY crop insurance application with crop-specific questions", () => {
    const schema = getSchemeApplicationSchema("pmfby");
    expect(schema?.schemeId).toBe("pmfby");

    const cropQ = schema?.questions.find((q) => q.govFieldKey === "Notified_Crop_Name");
    expect(cropQ).not.toBeNull();
    expect(cropQ?.type).toBe("choice_cards");
    expect(cropQ?.options?.some((o) => o.value === "WHEAT")).toBe(true);
    expect(cropQ?.options?.some((o) => o.value === "PADDY_RICE")).toBe(true);
  });
});
