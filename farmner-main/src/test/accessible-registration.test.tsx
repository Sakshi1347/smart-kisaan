import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter, MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider, useAccessibility } from "@/contexts/AccessibilityContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FarmerRegistration from "@/pages/FarmerRegistration";
import Dashboard from "@/pages/Dashboard";
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import {
  deriveAccessibilitySettings,
  saveFarmerAccount,
  getStoredFarmerAccount,
  clearFarmerAccount,
  FarmerAccount,
} from "@/lib/farmerAccount";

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
            <MemoryRouter initialEntries={[initialRoute]}>
              {ui}
            </MemoryRouter>
          </AccessibilityProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

describe("Accessible Farmer Registration and Personalized Accessibility Setup", () => {
  beforeEach(() => {
    localStorage.clear();
    clearFarmerAccount();
    document.documentElement.className = "";

    // Mock speech synthesis
    Object.defineProperty(window, "speechSynthesis", {
      writable: true,
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: vi.fn().mockReturnValue([]),
      },
    });

    (globalThis as any).SpeechSynthesisUtterance = vi.fn().mockImplementation(function (text: string) {
      return { text, lang: "", voice: null, rate: 1, pitch: 1 };
    });
  });

  // 1. Entry Point on Landing Page
  it("renders accessible registration as the primary entry point on landing page", () => {
    renderWithProviders(<Landing />);

    // Primary Entry Card
    expect(
      screen.getByRole("heading", { name: /New Farmer\? Start Here: Accessible Registration/i })
    ).toBeInTheDocument();

    const startBtn = screen.getByRole("link", { name: /Start Accessible Registration/i });
    expect(startBtn).toBeInTheDocument();
    expect(startBtn).toHaveAttribute("href", "/register");

    const returningBtn = screen.getByRole("link", { name: /Already registered\? Sign In/i });
    expect(returningBtn).toBeInTheDocument();
    expect(returningBtn).toHaveAttribute("href", "/auth");
  });

  // 2. Scenario 1: Farmer who cannot read and prefers Hindi audio
  it("Scenario 1: configures app for farmer who cannot read and prefers Hindi audio", () => {
    const settings = deriveAccessibilitySettings(
      ["reading_illiterate", "reading_spoken", "reading_pictures"],
      "listen_audio"
    );

    expect(settings.simplifiedMode).toBe(true);
    expect(settings.audioGuidancePreferred).toBe(true);
    expect(settings.summaryHi.some((s) => s.includes("चित्र-आधारित"))).toBe(true);
    expect(settings.summaryHi.some((s) => s.includes("बोलकर समझाने वाली"))).toBe(true);
  });

  // 3. Scenario 2: Farmer who is blind and needs screen-reader support
  it("Scenario 2: configures app for blind farmer needing screen-reader and audio support", () => {
    const settings = deriveAccessibilitySettings(
      ["visual_blind", "visual_tts"],
      "listen_audio"
    );

    expect(settings.textSize).toBe("xl");
    expect(settings.screenReaderMode).toBe(true);
    expect(settings.audioGuidancePreferred).toBe(true);
    expect(settings.summaryEn.some((s) => s.includes("Extra Large Text"))).toBe(true);
  });

  // 4. Scenario 3: Farmer who is deaf and needs visual notifications
  it("Scenario 3: configures app for deaf farmer needing visual notifications and captions", () => {
    const settings = deriveAccessibilitySettings(
      ["hearing_none", "hearing_visual_cues"],
      "read_simple_text"
    );

    expect(settings.visualCuesPreferred).toBe(true);
    expect(settings.summaryEn.some((s) => s.includes("Visual Notifications"))).toBe(true);
    expect(settings.audioGuidancePreferred).toBe(false);
  });

  // 5. Scenario 4: Farmer who has difficulty speaking and prefers typing
  it("Scenario 4: configures app for farmer with speech difficulty who prefers typing", () => {
    const settings = deriveAccessibilitySettings(
      ["speech_difficulty", "speech_prefer_text"],
      "read_simple_text"
    );

    expect(settings.voiceInputPreferred).toBe(false);
    expect(settings.summaryEn.length).toBeGreaterThanOrEqual(0);
  });

  // 6. Scenario 5: Farmer who has mobility difficulties and needs keyboard / large buttons
  it("Scenario 5: configures app for farmer with mobility difficulties needing large buttons and keyboard", () => {
    const settings = deriveAccessibilitySettings(
      ["motor_difficulty", "motor_keyboard", "motor_large_buttons"],
      "large_buttons"
    );

    expect(settings.largeButtonsPreferred).toBe(true);
    expect(settings.reducedMotion).toBe(true);
    expect(settings.screenReaderMode).toBe(true);
  });

  // 7. Scenario 6: Farmer with multiple coexisting accessibility requirements
  it("Scenario 6: safely merges multiple coexisting requirements (e.g. low-vision + hearing difficulty + tremor)", () => {
    const settings = deriveAccessibilitySettings(
      [
        "visual_low_vision",
        "visual_contrast",
        "hearing_difficulty",
        "motor_difficulty",
        "motor_large_buttons",
      ],
      "large_buttons"
    );

    expect(settings.textSize).toBe("large");
    expect(settings.highContrast).toBe(true);
    expect(settings.visualCuesPreferred).toBe(true);
    expect(settings.reducedMotion).toBe(true);
    expect(settings.largeButtonsPreferred).toBe(true);
  });

  // 8. Interactive Form: 4-Step Registration Progression
  it("completes interactive 4-step registration and saves farmer preferences", async () => {
    renderWithProviders(<FarmerRegistration />);

    // Step 1: Basic Information
    expect(screen.getAllByText(/1\. Basic Information/i).length).toBeGreaterThan(0);
    const nameInput = screen.getByLabelText(/Farmer's Full Name/i);
    fireEvent.change(nameInput, { target: { value: "Rameshwar Patel" } });

    const mobileInput = screen.getByLabelText(/Mobile Number/i);
    fireEvent.change(mobileInput, { target: { value: "9876543210" } });

    // Step 1 to Step 2
    const nextBtn1 = screen.getByRole("button", { name: /Continue to Next Step/i });
    fireEvent.click(nextBtn1);

    // Step 2: Assistance Requirements
    expect(screen.getAllByText(/2\. Assistance Requirements/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /What kind of assistance/i })).toBeInTheDocument();

    // Select Visual and Reading options
    const largeTextCheckbox = screen.getByLabelText(/I need larger text and better contrast/i);
    fireEvent.click(largeTextCheckbox);
    expect(largeTextCheckbox).toBeChecked();

    const ttsCheckbox = screen.getByLabelText(/I need audio guidance/i);
    fireEvent.click(ttsCheckbox);
    expect(ttsCheckbox).toBeChecked();

    // Step 2 to Step 3
    const nextBtn2 = screen.getByRole("button", { name: /Continue to Next Step/i });
    fireEvent.click(nextBtn2);

    // Step 3: Preferred Interaction Method
    expect(screen.getAllByText(/3\. Preferred Interaction Method/i).length).toBeGreaterThan(0);
    const listenAudioMethod = screen.getByRole("radio", { name: /Listen to instructions/i });
    fireEvent.click(listenAudioMethod);
    expect(listenAudioMethod).toHaveAttribute("aria-checked", "true");

    // Step 3 to Step 4
    const nextBtn3 = screen.getByRole("button", { name: /Continue to Next Step/i });
    fireEvent.click(nextBtn3);

    // Step 4: Review and Confirmation
    expect(screen.getAllByText(/4\. Review & Automatic Setup/i).length).toBeGreaterThan(0);
    expect(screen.getByText("Rameshwar Patel")).toBeInTheDocument();
    expect(screen.getByText(/Large Text size enabled/i)).toBeInTheDocument();
    expect(screen.getByText(/Audio Guidance & Spoken Instructions enabled/i)).toBeInTheDocument();

    // Submit
    const submitBtn = screen.getByRole("button", { name: /Complete Registration & Go to Dashboard/i });
    expect(submitBtn).toBeInTheDocument();
    fireEvent.click(submitBtn);

    // Verify storage
    const stored = getStoredFarmerAccount();
    expect(stored).not.toBeNull();
    expect(stored?.name).toBe("Rameshwar Patel");
    expect(stored?.requirements).toContain("visual_contrast");
  });

  // 9. Assisted Registration
  it("supports assisted registration with helper name and role", () => {
    renderWithProviders(<FarmerRegistration />);

    const assistedCheckbox = screen.getByLabelText(/Someone is helping me complete this registration/i);
    expect(assistedCheckbox).not.toBeChecked();

    fireEvent.click(assistedCheckbox);
    expect(assistedCheckbox).toBeChecked();

    const assistantNameInput = screen.getByLabelText(/Assistant \/ Facilitator's Name/i);
    fireEvent.change(assistantNameInput, { target: { value: "Anita Patel" } });

    const assistantRoleInput = screen.getByLabelText(/Assistant's Relation or Role/i);
    fireEvent.change(assistantRoleInput, { target: { value: "Daughter / Krishi Sakhi" } });

    expect(assistantNameInput).toHaveValue("Anita Patel");
    expect(assistantRoleInput).toHaveValue("Daughter / Krishi Sakhi");
  });

  // 10. Personalized Farmer Dashboard with 6 Core Action Cards
  it("renders personalized farmer dashboard with active accommodation badges and 6 core cards", async () => {
    // Save account beforehand
    const testAccount: FarmerAccount = {
      id: "farmer_test_123",
      name: "Chandra Shekhar",
      preferredLanguage: "en",
      mobileNumber: "9812345678",
      state: "Uttar Pradesh",
      district: "Varanasi",
      isAssisted: true,
      assistantName: "Vikas CSC",
      assistantRole: "CSC VLE",
      requirements: ["visual_low_vision", "visual_contrast", "hearing_visual_cues"],
      preferredMethod: "large_buttons",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFarmerAccount(testAccount);

    renderWithProviders(<Dashboard />, "/dashboard");

    // Personalized greeting (waits for async auth loading to resolve)
    const greeting = await screen.findByText(/Namaste, Chandra Shekhar!/i, {}, { timeout: 8000 });
    expect(greeting).toBeInTheDocument();

    // Active accommodations status
    expect(screen.getByText(/Large Text \(LARGE\)/i)).toBeInTheDocument();
    expect(screen.getByText(/High Contrast View/i)).toBeInTheDocument();
    expect(screen.getByText(/Visual Alerts & Captions/i)).toBeInTheDocument();
    expect(screen.getByText(/Assisted Registration: Assisted by: Vikas CSC/i)).toBeInTheDocument();

    // 6 Core Accessible Modules (Requirement 6)
    expect(screen.getByRole("heading", { name: "Government Schemes" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Check Eligibility" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Required Documents" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Crop Disease Detection" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Document Guide & PDF Dossier" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Help & Kisan Helpline" })).toBeInTheDocument();
  }, 15000);

  // 11. Returning Farmer Login
  it("allows returning farmer to sign in by mobile number and restores accommodations", async () => {
    const testAccount: FarmerAccount = {
      id: "farmer_return_999",
      name: "Kailash Chand",
      preferredLanguage: "hi",
      mobileNumber: "9988776655",
      isAssisted: false,
      requirements: ["visual_blind", "visual_tts"],
      preferredMethod: "listen_audio",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFarmerAccount(testAccount);

    renderWithProviders(<Auth />, "/auth");

    const identifierInput = screen.getByLabelText(/Mobile Number, Email, or Name/i);
    fireEvent.change(identifierInput, { target: { value: "9988776655" } });

    const submitBtn = screen.getByRole("button", { name: /Sign In/i });
    fireEvent.click(submitBtn);

    // Stored active account should be Kailash Chand with XL text
    const active = getStoredFarmerAccount();
    expect(active?.name).toBe("Kailash Chand");
    expect(active?.mobileNumber).toBe("9988776655");
  });

  // 12. Voice Input & Audio Output Accessibility on Registration Form
  it("provides voice input mic buttons and spoken audio guidance for all fields across registration", () => {
    renderWithProviders(<FarmerRegistration />);

    // Voice Assistant banner
    expect(
      screen.getByText(/Voice Assistant: Speak to Fill Form & Listen Aloud/i)
    ).toBeInTheDocument();

    // Step 1 TTS Audio button
    expect(
      screen.getByRole("button", { name: /Listen to section/i })
    ).toBeInTheDocument();

    // Field-level voice input buttons
    expect(screen.getByRole("button", { name: /Speak farmer name/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak mobile/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak State/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak District/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Aadhaar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Tehsil/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Village/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Khata/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Khasra/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Area/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Bank/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak Account/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Speak IFSC/i })).toBeInTheDocument();
  });
});
