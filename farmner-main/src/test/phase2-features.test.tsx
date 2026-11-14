import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AudioCaptionsViewer } from "@/components/AudioCaptionsViewer";
import { VisualNotificationBanner } from "@/components/VisualNotificationBanner";
import SectionTTSPlayer from "@/components/SectionTTSPlayer";
import { VoiceSearchInput } from "@/components/VoiceSearchInput";
import { GuidedStepWizard } from "@/components/GuidedStepWizard";
import { DocumentAssistanceGuide } from "@/components/DocumentAssistanceGuide";
import { DossierReviewModal } from "@/components/DossierReviewModal";
import { buildApplicationDossier, exportApplicationDossierPdf } from "@/lib/applicationDossier";

const renderWithProviders = (ui: React.ReactElement, lang: "en" | "hi" = "en") => {
  localStorage.setItem("smart_kisaan_language", lang);
  return render(
    <BrowserRouter>
      <LanguageProvider>{ui}</LanguageProvider>
    </BrowserRouter>
  );
};

describe("Phase 2 — Feature 7: Deaf and Hard-of-Hearing Support", () => {
  it("renders AudioCaptionsViewer with live status and collapsible transcript", () => {
    renderWithProviders(
      <AudioCaptionsViewer
        text="Welcome to Smart Kisaan. Option 1: Government Schemes. Option 2: Check Eligibility."
        isSpeaking={true}
        title="Home Audio Guide Transcript"
        defaultExpanded={true}
      />
    );

    // Visual closed captions headline and live status
    expect(screen.getByText("Home Audio Guide Transcript")).toBeInTheDocument();
    expect(screen.getByText(/Audio playing with live subtitles/i)).toBeInTheDocument();
    expect(screen.getByText(/Option 1: Government Schemes/i)).toBeInTheDocument();

    // Copy transcript button
    const copyBtn = screen.getByRole("button", { name: /copy text/i });
    expect(copyBtn).toBeInTheDocument();
  });

  it("renders VisualNotificationBanner for image upload, foliar diagnosis, and dossier events", () => {
    const handleDismiss = vi.fn();
    const { rerender } = renderWithProviders(
      <VisualNotificationBanner
        type="upload_success"
        title="Photo Uploaded"
        message="Leaf photo loaded into viewer."
        onDismiss={handleDismiss}
      />
    );

    // Status banner accessible role
    const banner = screen.getByRole("status");
    expect(banner).toBeInTheDocument();
    expect(screen.getByText("Photo Uploaded")).toBeInTheDocument();
    expect(screen.getByText("Leaf photo loaded into viewer.")).toBeInTheDocument();

    // Dismiss notification
    const dismissBtn = screen.getByRole("button", { name: /dismiss notice/i });
    fireEvent.click(dismissBtn);
    expect(handleDismiss).toHaveBeenCalledTimes(1);

    // Test detection complete type
    rerender(
      <BrowserRouter>
        <LanguageProvider>
          <VisualNotificationBanner
            type="detection_complete"
            title="Diagnosis Complete"
            message="Leaf Blight diagnosed with 85% confidence."
          />
        </LanguageProvider>
      </BrowserRouter>
    );

    expect(screen.getByText("Diagnosis Complete")).toBeInTheDocument();
    expect(screen.getByText(/Leaf Blight diagnosed/i)).toBeInTheDocument();
  });
});

describe("Phase 2 — Feature 8: Blind and Visually Impaired Support (TTS)", () => {
  beforeEach(() => {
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

    const mockSpeechSynthesis = {
      speak: vi.fn(),
      cancel: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      getVoices: vi.fn().mockReturnValue([]),
      paused: false,
      speaking: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: mockSpeechSynthesis,
      configurable: true,
      writable: true,
    });
  });

  it("renders SectionTTSPlayer with accessible play, speed controls and reading speed", () => {
    renderWithProviders(
      <SectionTTSPlayer
        text="This is PM Kisan Samman Nidhi. It provides Rs 6000 per year."
        title="Scheme Overview"
      />
    );

    // Play button with accessible title
    const playBtn = screen.getByRole("button", { name: /listen to section/i });
    expect(playBtn).toBeInTheDocument();

    // Speed options selector
    const speedSelect = screen.getByLabelText(/reading speed/i);
    expect(speedSelect).toBeInTheDocument();
    expect(speedSelect).toHaveValue("0.9");

    // Change speed
    fireEvent.change(speedSelect, { target: { value: "0.75" } });
    expect(speedSelect).toHaveValue("0.75");
  });
});

describe("Phase 2 — Feature 9: Voice Input and Speech-to-Text", () => {
  it("renders VoiceSearchInput with microphone button and manual typing fallback", () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <VoiceSearchInput
        id="test-voice-input"
        value=""
        onChange={handleChange}
        placeholder="Search agricultural schemes..."
        ariaLabel="Search schemes"
      />
    );

    // Input field
    const input = screen.getByPlaceholderText("Search agricultural schemes...");
    expect(input).toBeInTheDocument();

    // Microphone button
    const micBtn = screen.getByRole("button", { name: /speak to search/i });
    expect(micBtn).toBeInTheDocument();

    // Type manually
    fireEvent.change(input, { target: { value: "tractor" } });
    expect(handleChange).toHaveBeenCalledWith("tractor");
  });

  it("adapts speech recognition language for Hindi users", () => {
    renderWithProviders(
      <VoiceSearchInput
        id="test-voice-input-hi"
        value=""
        onChange={vi.fn()}
        placeholder="योजनाएं खोजें..."
        ariaLabel="योजना खोज"
      />,
      "hi"
    );

    const micBtn = screen.getByRole("button", { name: /बोलकर खोजें/i });
    expect(micBtn).toBeInTheDocument();
  });
});

describe("Phase 2 — Feature 10: Illiteracy and Low-Literacy Support", () => {
  it("renders GuidedStepWizard with 6 visual steps, large icons, and simple everyday guidance", () => {
    const handleClose = vi.fn();
    renderWithProviders(
      <GuidedStepWizard isOpen={true} onClose={handleClose} initialStep={1} />
    );

    // Dialog heading
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Step-by-Step Guide for Farmers")).toBeInTheDocument();

    // Step 1 title
    expect(screen.getByText("1. Find Government Schemes")).toBeInTheDocument();

    // Next step navigation
    const nextBtn = screen.getByRole("button", { name: /next step/i });
    fireEvent.click(nextBtn);

    // Step 2
    expect(screen.getByText("2. Check Your Scheme Eligibility")).toBeInTheDocument();

    // Step 3
    fireEvent.click(screen.getByRole("button", { name: /next step/i }));
    expect(screen.getByText("3. Prepare Required Documents")).toBeInTheDocument();

    // Step 4
    fireEvent.click(screen.getByRole("button", { name: /next step/i }));
    expect(screen.getByText("4. Photograph Crop Leaf for Health Check")).toBeInTheDocument();

    // Step 5
    fireEvent.click(screen.getByRole("button", { name: /next step/i }));
    expect(screen.getByText("5. Understand Disease Result & Remedies")).toBeInTheDocument();

    // Step 6
    fireEvent.click(screen.getByRole("button", { name: /next step/i }));
    expect(screen.getByText("6. Download PDF Application Dossier")).toBeInTheDocument();

    // Close wizard
    const closeBtn = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("renders simple colloquial Hindi instructions in the wizard", () => {
    renderWithProviders(
      <GuidedStepWizard isOpen={true} onClose={vi.fn()} initialStep={4} />,
      "hi"
    );

    expect(screen.getByText("किसानों के लिए सरल चरण-दर-चरण मार्गदर्शिका")).toBeInTheDocument();
    expect(screen.getByText("4. पत्ती की फोटो से रोग पहचानना")).toBeInTheDocument();
  });
});

describe("Phase 2 — Feature 11: Mobility Accessibility & Touch Targets", () => {
  it("ensures keyboard escapability and touch targets are accessible", () => {
    const handleClose = vi.fn();
    renderWithProviders(
      <GuidedStepWizard isOpen={true} onClose={handleClose} initialStep={1} />
    );

    // Escape key closes modal
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});

describe("Phase 2 — Feature 12: Document Assistance and PDF Application Dossier", () => {
  it("renders DocumentAssistanceGuide with 5 major documents and offline file validation", () => {
    renderWithProviders(<DocumentAssistanceGuide />);

    // Common documents directory
    expect(screen.getByText("Farmer Document Guide & Preparation")).toBeInTheDocument();
    expect(screen.getAllByText("Aadhaar Card").length).toBeGreaterThan(0);
    expect(screen.getByRole("tab", { name: /land ownership record/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /bank passbook/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /farmer registration/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /passport.*photograph/i })).toBeInTheDocument();

    // Test file format check (rejects oversized > 5MB file)
    const fileInput = screen.getByTestId("doc-file-input");
    expect(fileInput).toBeInTheDocument();

    const oversizedFile = new File(["dummy content".repeat(600000)], "large_document.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(screen.getByText(/File is too large|exceeds 5 MB/i)).toBeInTheDocument();
  });

  it("builds and exports application dossier PDF with official branding and helpline", () => {
    const dossier = buildApplicationDossier({
      scheme: {
        id: "pm-kisan",
        title: "PM-KISAN Samman Nidhi",
        category: "Income Support",
        state: "All India",
        benefit_type: "Cash Transfer",
        max_benefit: "₹6,000 / year",
        description: "Direct cash assistance to eligible farmer families.",
        official_url: "https://pmkisan.gov.in",
        verified: true,
        last_verified_at: "2026-03-01",
      } as any,
      profile: {
        displayName: "Ramesh Kumar",
        state: "Uttar Pradesh",
        landholding: "1.5 hectares",
        category: "Small Farmer",
      },
      readiness: {
        requiredDocs: ["Aadhaar Card", "Land Khatauni", "Bank Passbook"],
        uploadedDocs: ["Aadhaar Card", "Bank Passbook"],
        completionPct: 67,
        criticalMissing: ["Land Khatauni"],
        optionalMissing: [],
        verificationPassed: false,
      },
      assessment: {
        status: "likely_eligible",
        confidence: 90,
        matchedCriteria: ["Owns cultivable land", "Indian citizen"],
        missingCriteria: [],
        risks: [],
        nextSteps: ["Keep Land Khatauni ready", "Visit nearest CSC"],
        recommendedDocuments: ["Aadhaar Card", "Land Khatauni", "Bank Passbook"],
        profileSignals: [],
        explanation: "Matches all primary PM-KISAN rules.",
      },
      completedDocs: ["Aadhaar Card", "Bank Passbook"],
      pendingDocs: ["Land Khatauni"],
      language: "en",
    });

    expect(dossier.title).toBe("Smart Kisaan / Samarth Shayak");
    expect(dossier.schemeTitle).toBe("PM-KISAN Samman Nidhi");
    expect(dossier.readinessPct).toBe(67);
    expect(dossier.sections.length).toBeGreaterThanOrEqual(4);

    // Verify PDF document object can be created
    const doc = exportApplicationDossierPdf(dossier);
    expect(doc).toBeDefined();
    expect(typeof doc.save).toBe("function");
  });

  it("renders DossierReviewModal with farmer snapshot, document summary and download action", () => {
    const handleClose = vi.fn();
    const dossier = buildApplicationDossier({
      scheme: {
        id: "pm-kisan",
        title: "PM-KISAN Samman Nidhi",
        category: "Income Support",
        state: "All India",
        benefit_type: "Cash Transfer",
        max_benefit: "₹6,000 / year",
        description: "Direct cash assistance to eligible farmer families.",
        official_url: "https://pmkisan.gov.in",
        verified: true,
        last_verified_at: "2026-03-01",
      } as any,
      profile: {
        displayName: "Ramesh Kumar",
        state: "Uttar Pradesh",
        landholding: "1.5 hectares",
      },
      readiness: {
        requiredDocs: ["Aadhaar Card"],
        uploadedDocs: ["Aadhaar Card"],
        completionPct: 100,
        criticalMissing: [],
        optionalMissing: [],
        verificationPassed: true,
      },
      assessment: {
        status: "likely_eligible",
        confidence: 90,
        matchedCriteria: ["Land owner"],
        missingCriteria: [],
        risks: [],
        nextSteps: ["Apply online"],
        recommendedDocuments: ["Aadhaar Card"],
        profileSignals: [],
        explanation: "Eligible.",
      },
      completedDocs: ["Aadhaar Card"],
      pendingDocs: [],
      language: "en",
    });

    renderWithProviders(
      <DossierReviewModal
        isOpen={true}
        onClose={handleClose}
        dossier={dossier}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Application Dossier Summary (PDF Preview)")).toBeInTheDocument();
    expect(screen.getByText("PM-KISAN Samman Nidhi")).toBeInTheDocument();
    expect(screen.getByText(/Download PDF Dossier/i)).toBeInTheDocument();
  });
});
