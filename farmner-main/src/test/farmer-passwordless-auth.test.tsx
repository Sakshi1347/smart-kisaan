import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import Auth from "@/pages/Auth";
import {
  saveFarmerAccount,
  clearFarmerAccount,
  getStoredFarmerAccount,
  FarmerAccount,
} from "@/lib/farmerAccount";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

function renderAuth() {
  return render(
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AccessibilityProvider>
            <Auth />
          </AccessibilityProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

describe("Passwordless Farmer Authentication", () => {
  beforeEach(() => {
    localStorage.clear();
    clearFarmerAccount();
    mockNavigate.mockReset();
    vi.clearAllMocks();
  });

  it("renders passwordless and OTP-free farmer login view with Mobile and Aadhaar tabs", () => {
    renderAuth();

    // Verify passwordless title is shown
    expect(screen.getByText(/Farmer Sign In \(Password-Free\)/i)).toBeInTheDocument();

    // Verify tabs exist
    expect(screen.getByRole("button", { name: /Mobile \/ Name/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Aadhaar \/ Farmer ID/i })).toBeInTheDocument();

    // Verify no password or OTP input is required for farmers
    expect(screen.queryByPlaceholderText(/^Password$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Enter OTP/i)).not.toBeInTheDocument();
  });

  it("allows 1-click continue when a registered farmer profile is detected on device without displaying mobile number", () => {
    const mockFarmer: FarmerAccount = {
      id: "farmer_test_123",
      name: "Sukhdev Singh",
      preferredLanguage: "pa",
      mobileNumber: "9814012345",
      state: "Punjab",
      district: "Ludhiana",
      isAssisted: false,
      requirements: [],
      preferredMethod: "large_buttons",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFarmerAccount(mockFarmer);

    renderAuth();

    // Quick login card should display Sukhdev Singh and district/state, NOT the phone number
    expect(screen.getByText(/Active Farmer Profile on This Device/i)).toBeInTheDocument();
    expect(screen.getByText("Sukhdev Singh")).toBeInTheDocument();
    expect(screen.getByText(/Ludhiana, Punjab/)).toBeInTheDocument();
    expect(screen.queryByText(/9814012345/)).not.toBeInTheDocument();

    const quickBtn = screen.getByRole("button", { name: /Continue to Dashboard.*Sukhdev Singh/i });
    expect(quickBtn).toBeInTheDocument();

    fireEvent.click(quickBtn);

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    const active = getStoredFarmerAccount();
    expect(active?.name).toBe("Sukhdev Singh");
    expect(active?.mobileNumber).toBe("9814012345");
  });

  it("handles mobile number or name direct sign in without OTP or password", async () => {
    const mockFarmer: FarmerAccount = {
      id: "farmer_otp_1",
      name: "Radha Devi",
      preferredLanguage: "en",
      mobileNumber: "9876543210",
      state: "Uttar Pradesh",
      district: "Varanasi",
      isAssisted: false,
      requirements: [],
      preferredMethod: "speak_voice",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFarmerAccount(mockFarmer);

    renderAuth();

    const mobileInput = screen.getByLabelText(/Mobile Number, Email, or Name/i);
    fireEvent.change(mobileInput, { target: { value: "9876543210" } });

    // Click Sign In (Direct login without OTP)
    const signInBtn = screen.getByRole("button", { name: /^Sign In$/i });
    fireEvent.click(signInBtn);

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    const active = getStoredFarmerAccount();
    expect(active?.name).toBe("Radha Devi");
  });

  it("allows direct login using 12-digit Aadhaar number or Farmer ID", () => {
    const mockFarmer: FarmerAccount = {
      id: "farmer_aadhaar_999",
      name: "Govind Patil",
      preferredLanguage: "mr",
      mobileNumber: "9123456789",
      aadhaarNumber: "5432 1098 7654",
      state: "Maharashtra",
      district: "Kolhapur",
      isAssisted: false,
      requirements: [],
      preferredMethod: "view_pictures",
      registeredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFarmerAccount(mockFarmer);

    renderAuth();

    // Switch to Aadhaar tab
    const aadhaarTab = screen.getByRole("button", { name: /Aadhaar \/ Farmer ID/i });
    fireEvent.click(aadhaarTab);

    const aadhaarInput = screen.getByLabelText(/Enter 12-Digit Aadhaar or Farmer ID/i);
    fireEvent.change(aadhaarInput, { target: { value: "5432 1098 7654" } });

    const submitBtn = screen.getByRole("button", { name: /^Sign In$/i });
    fireEvent.click(submitBtn);

    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    const active = getStoredFarmerAccount();
    expect(active?.name).toBe("Govind Patil");
  });
});
