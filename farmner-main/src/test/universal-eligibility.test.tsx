import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import EligibilityCheck from "@/pages/EligibilityCheck";
import {
  evaluateUniversalSchemes,
  generateSpeechSummary,
  UNIVERSAL_DOCS,
} from "@/lib/universalEligibility";

function renderEligibility(initialEntries: string[] = ["/eligibility"]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/eligibility" element={<EligibilityCheck />} />
              <Route path="/documents" element={<EligibilityCheck />} />
            </Routes>
          </MemoryRouter>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("Universal Multi-Scheme Smart Eligibility Evaluation", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = "en";
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("Matching Engine Logic", () => {
    it("matches PM-KISAN and KCC as fully eligible for registered landowner with documents", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "owner",
        exclusion: "none",
        farmingActivity: "crops",
        documentsOwned: {
          aadhaar: true,
          land_record: true,
          bank_passbook: true,
        },
      });

      const eligibleIds = result.eligibleSchemes.map((s) => s.schemeId);
      expect(eligibleIds).toContain("pm-kisan");
      expect(eligibleIds).toContain("kcc");

      const pmKisan = result.eligibleSchemes.find((s) => s.schemeId === "pm-kisan")!;
      expect(pmKisan.status).toBe("fully_eligible");
      expect(pmKisan.matchScore).toBe(100);
      expect(pmKisan.missingDocs.length).toBe(0);
      expect(pmKisan.applyUrl).toBe("/apply/pm-kisan");
    });

    it("marks PM-KISAN as unlockable when land record is missing", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "owner",
        exclusion: "none",
        documentsOwned: {
          aadhaar: true,
          bank_passbook: true,
          // land_record missing
        },
      });

      const unlockableIds = result.unlockableSchemes.map((s) => s.schemeId);
      expect(unlockableIds).toContain("pm-kisan");

      const pmKisan = result.unlockableSchemes.find((s) => s.schemeId === "pm-kisan")!;
      expect(pmKisan.status).toBe("unlockable");
      expect(pmKisan.missingDocs.some((d) => d.id === "land_record")).toBe(true);
    });

    it("marks PM-KISAN as ineligible for tenants while qualifying them for PMFBY & KCC", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "tenant",
        farmingActivity: "crops",
        exclusion: "none",
        documentsOwned: {
          aadhaar: true,
          bank_passbook: true,
          tenancy_agreement: true,
          sowing_cert: true,
        },
      });

      const eligibleIds = result.eligibleSchemes.map((s) => s.schemeId);
      const ineligibleIds = result.ineligibleSchemes.map((s) => s.schemeId);

      expect(eligibleIds).toContain("pmfby");
      expect(eligibleIds).toContain("kcc");
      expect(ineligibleIds).toContain("pm-kisan");
    });

    it("qualifies landless dairy/animal husbandry farmers for Kisan Credit Card", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "landless",
        farmingActivity: "dairy_allied",
        exclusion: "none",
        documentsOwned: {
          aadhaar: true,
          bank_passbook: true,
        },
      });

      const eligibleIds = result.eligibleSchemes.map((s) => s.schemeId);
      expect(eligibleIds).toContain("kcc");

      const kcc = result.eligibleSchemes.find((s) => s.schemeId === "kcc")!;
      expect(kcc.status).toBe("fully_eligible");
      expect(kcc.maxBenefit).toContain("₹3 Lakh");
    });

    it("correctly identifies PMKSY-PDMC 55% micro-irrigation subsidy with assured water", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "owner",
        waterSource: "yes",
        documentsOwned: {
          aadhaar: true,
          land_record: true,
          bank_passbook: true,
          water_proof: true,
        },
      });

      const eligibleIds = result.eligibleSchemes.map((s) => s.schemeId);
      expect(eligibleIds).toContain("pmksy-pdmc");

      const pmksy = result.eligibleSchemes.find((s) => s.schemeId === "pmksy-pdmc")!;
      expect(pmksy.status).toBe("fully_eligible");
      expect(pmksy.benefitHeadlineEn).toContain("55%");
    });

    it("excludes households with income tax payees or government employees from PM-KISAN", () => {
      const result = evaluateUniversalSchemes({
        landOwnership: "owner",
        exclusion: "has_exclusion",
        documentsOwned: {
          aadhaar: true,
          land_record: true,
          bank_passbook: true,
        },
      });

      const ineligibleIds = result.ineligibleSchemes.map((s) => s.schemeId);
      expect(ineligibleIds).toContain("pm-kisan");
    });

    it("generates authentic multilingual voice guidance summaries", () => {
      const sampleSummary = evaluateUniversalSchemes({
        landOwnership: "owner",
        exclusion: "none",
        documentsOwned: { aadhaar: true, bank_passbook: true, land_record: true },
      });

      const speechHi = generateSpeechSummary(sampleSummary, "hi");
      const speechEn = generateSpeechSummary(sampleSummary, "en");
      const speechPa = generateSpeechSummary(sampleSummary, "pa");
      const speechMr = generateSpeechSummary(sampleSummary, "mr");

      expect(speechHi).toContain("बधाई");
      expect(speechEn).toContain("eligible");
      expect(speechPa).toContain("ਵਧਾਈ");
      expect(speechMr).toContain("अभिनंदन");
    });
  });

  describe("UI Component Integration in EligibilityCheck Page", () => {
    it("renders the Universal Multi-Scheme Finder section at the top of the page", () => {
      renderEligibility();

      expect(screen.getByText("Find All Schemes You Qualify For")).toBeInTheDocument();
      expect(screen.getByText(/Answer simple questions or select the documents/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Listen to Results/i })).toBeInTheDocument();
    });

    it("renders all document checkbox cards in the universal questionnaire", () => {
      renderEligibility();

      expect(screen.getByText("Aadhaar Card")).toBeInTheDocument();
      expect(screen.getByText(/Land Ownership Record/i)).toBeInTheDocument();
      expect(screen.getByText(/Bank Passbook/i)).toBeInTheDocument();
      expect(screen.getByText(/Crop Sowing Certificate/i)).toBeInTheDocument();
      expect(screen.getByText(/Water Source Proof/i)).toBeInTheDocument();
      expect(screen.getByText(/Tenancy \/ Sharecropping/i)).toBeInTheDocument();
      expect(screen.getByText(/Soil Sample from Field/i)).toBeInTheDocument();
    });

    it("updates eligible schemes in real time when documents and questions are selected", () => {
      renderEligibility();

      // Click "Registered Landowner"
      const ownerBtn = screen.getByRole("button", { name: /Registered Landowner/i });
      fireEvent.click(ownerBtn);

      // Check Aadhaar Card
      const aadhaarLabel = screen.getByText("Aadhaar Card");
      fireEvent.click(aadhaarLabel);

      // Check Bank Passbook
      const bankLabel = screen.getByText(/Bank Passbook/i);
      fireEvent.click(bankLabel);

      // Check Land Record
      const landLabel = screen.getByText(/Land Ownership Record/i);
      fireEvent.click(landLabel);

      // Now PM-KISAN and KCC should appear under Fully Eligible schemes
      const applyLinks = screen.getAllByRole("link", { name: /Apply Now/i });
      expect(applyLinks.length).toBeGreaterThan(0);

      const pmKisanApply = applyLinks.find((link) => link.getAttribute("href") === "/apply/pm-kisan");
      expect(pmKisanApply).toBeDefined();

      const kccApply = applyLinks.find((link) => link.getAttribute("href") === "/apply/kcc");
      expect(kccApply).toBeDefined();
    });

    it("preserves backward compatibility for single scheme questions and radio selectors", () => {
      renderEligibility(["/eligibility?scheme=pm-kisan"]);

      // Radio group for 5 schemes still exists and is accessible
      const radioGroup = screen.getByRole("radiogroup", { name: "Select a Government Scheme" });
      expect(radioGroup).toBeInTheDocument();

      // Single scheme tabs still exist
      expect(screen.getByRole("tab", { name: /Eligibility Checker/i })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /Document Checklist/i })).toBeInTheDocument();
    });
  });
});
