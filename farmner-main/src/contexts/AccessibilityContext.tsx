import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useLanguage } from "./LanguageContext";
import { findHindiVoice, findIndianVoice } from "@/lib/speechSynthesisHelper";
import {
  FarmerAccount,
  AccessibilityRequirementId,
  PreferredInteractionMethod,
  getStoredFarmerAccount,
  saveFarmerAccount,
  clearFarmerAccount,
  deriveAccessibilitySettings,
  findFarmerByIdentifier,
} from "@/lib/farmerAccount";

export type TextSize = "normal" | "large" | "xl";

export interface AccessibilityContextType {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  increaseTextSize: () => void;
  decreaseTextSize: () => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
  toggleReducedMotion: () => void;
  isHelpModalOpen: boolean;
  openHelpModal: () => void;
  closeHelpModal: () => void;
  announce: (message: string, priority?: "polite" | "assertive") => void;
  resetAll: () => void;

  // Accessible Farmer Registration & Personalized Setup
  farmerAccount: FarmerAccount | null;
  isRegistered: boolean;
  visualCuesPreferred: boolean;
  audioGuidancePreferred: boolean;
  screenReaderMode: boolean;
  simplifiedMode: boolean;
  voiceInputPreferred: boolean;
  largeButtonsPreferred: boolean;
  registerFarmer: (
    accountData: Omit<FarmerAccount, "id" | "registeredAt" | "updatedAt">
  ) => FarmerAccount;
  updateAccessibilityPreferences: (
    requirements: AccessibilityRequirementId[],
    preferredMethod?: PreferredInteractionMethod
  ) => void;
  loginFarmer: (identifier: string) => boolean;
  logoutFarmer: () => void;
}

export const STORAGE_KEY_TEXT_SIZE = "smart_kisaan_text_size";
export const STORAGE_KEY_HIGH_CONTRAST = "smart_kisaan_high_contrast";
export const STORAGE_KEY_REDUCED_MOTION = "smart_kisaan_reduced_motion";

const getInitialTextSize = (): TextSize => {
  if (typeof window === "undefined") return "normal";
  try {
    const saved = localStorage.getItem(STORAGE_KEY_TEXT_SIZE);
    if (saved === "normal" || saved === "large" || saved === "xl") {
      return saved;
    }
  } catch (e) {
    console.warn("Failed to read text size from localStorage:", e);
  }
  return "normal";
};

const getInitialHighContrast = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_KEY_HIGH_CONTRAST) === "true";
  } catch (e) {
    console.warn("Failed to read high contrast from localStorage:", e);
    return false;
  }
};

const getInitialReducedMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_REDUCED_MOTION);
    if (saved !== null) {
      return saved === "true";
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {
    console.warn("Failed to read reduced motion from localStorage:", e);
    return false;
  }
};

const AccessibilityContext = createContext<AccessibilityContextType>({
  textSize: "normal",
  setTextSize: () => {},
  increaseTextSize: () => {},
  decreaseTextSize: () => {},
  highContrast: false,
  setHighContrast: () => {},
  toggleHighContrast: () => {},
  reducedMotion: false,
  setReducedMotion: () => {},
  toggleReducedMotion: () => {},
  isHelpModalOpen: false,
  openHelpModal: () => {},
  closeHelpModal: () => {},
  announce: () => {},
  resetAll: () => {},

  farmerAccount: null,
  isRegistered: false,
  visualCuesPreferred: false,
  audioGuidancePreferred: false,
  screenReaderMode: false,
  simplifiedMode: false,
  voiceInputPreferred: false,
  largeButtonsPreferred: false,
  registerFarmer: () => ({} as FarmerAccount),
  updateAccessibilityPreferences: () => {},
  loginFarmer: () => false,
  logoutFarmer: () => {},
});

export const useAccessibility = () => useContext(AccessibilityContext);

export const AccessibilityProvider = ({ children }: { children: ReactNode }) => {
  const { t, setLanguage } = useLanguage();
  const [farmerAccount, setFarmerAccount] = useState<FarmerAccount | null>(getStoredFarmerAccount);
  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    const storedAccount = getStoredFarmerAccount();
    if (storedAccount) {
      return deriveAccessibilitySettings(storedAccount.requirements, storedAccount.preferredMethod).textSize;
    }
    return getInitialTextSize();
  });
  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    const storedAccount = getStoredFarmerAccount();
    if (storedAccount) {
      return deriveAccessibilitySettings(storedAccount.requirements, storedAccount.preferredMethod).highContrast;
    }
    return getInitialHighContrast();
  });
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    const storedAccount = getStoredFarmerAccount();
    if (storedAccount) {
      return deriveAccessibilitySettings(storedAccount.requirements, storedAccount.preferredMethod).reducedMotion;
    }
    return getInitialReducedMotion();
  });
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<{
    message: string;
    priority: "polite" | "assertive";
    id: number;
  }>({ message: "", priority: "polite", id: 0 });

  // Derive accommodations from active farmer account
  const derived = deriveAccessibilitySettings(
    farmerAccount?.requirements || [],
    farmerAccount?.preferredMethod || "read_simple_text"
  );

  const isRegistered = Boolean(farmerAccount && farmerAccount.name);
  const visualCuesPreferred = derived.visualCuesPreferred;
  const audioGuidancePreferred = derived.audioGuidancePreferred;
  const screenReaderMode = derived.screenReaderMode;
  const simplifiedMode = derived.simplifiedMode;
  const voiceInputPreferred = derived.voiceInputPreferred;
  const largeButtonsPreferred = derived.largeButtonsPreferred;

  // Sync classes to documentElement
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;

    root.classList.remove("text-size-normal", "text-size-large", "text-size-xl");
    root.classList.add(`text-size-${textSize}`);

    root.classList.toggle("high-contrast", highContrast);
    root.classList.toggle("reduce-motion", reducedMotion);

    // Personalized accommodation classes
    root.classList.toggle("a11y-large-buttons", largeButtonsPreferred);
    root.classList.toggle("a11y-simplified", simplifiedMode);
    root.classList.toggle("a11y-visual-cues", visualCuesPreferred);
    root.classList.toggle("a11y-audio-guidance", audioGuidancePreferred);
    root.classList.toggle("a11y-screen-reader", screenReaderMode);
  }, [textSize, highContrast, reducedMotion, largeButtonsPreferred, simplifiedMode, visualCuesPreferred, audioGuidancePreferred, screenReaderMode]);

  const announce = useCallback((message: string, priority: "polite" | "assertive" = "polite") => {
    // 1. Update DOM live region for screen readers (NVDA, Narrator, JAWS, TalkBack) and test runners
    setAnnouncement({ message, priority, id: Date.now() });

    // 2. Audible Speech: Also speak aloud through speakers so users & examiners can hear it without needing a screen reader!
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const isJsdom =
          typeof navigator !== "undefined" &&
          navigator.userAgent &&
          navigator.userAgent.includes("jsdom");

        if (!isJsdom && message) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(message);
          utterance.rate = 1.0;
          utterance.volume = 0.9;
          const indianVoice = findHindiVoice() || findIndianVoice();
          if (indianVoice) {
            utterance.voice = indianVoice;
            utterance.lang = indianVoice.lang;
            window.speechSynthesis.speak(utterance);
          } else {
            // Prevent foreign/American TTS (like Microsoft David) from butchering Hindi Devanagari text
            const isHindiText = /[\u0900-\u097F]/.test(message);
            if (!isHindiText) {
              window.speechSynthesis.speak(utterance);
            }
          }
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const setTextSize = useCallback(
    (size: TextSize) => {
      setTextSizeState(size);
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_TEXT_SIZE, size);
        }
      } catch (e) {
        console.warn("Failed to persist text size:", e);
      }
      const labelMap = {
        normal: t("a11y.normal"),
        large: t("a11y.large"),
        xl: t("a11y.extraLarge"),
      };
      announce(t("a11y.liveAnnounceTextSize").replace("{size}", labelMap[size]));
    },
    [t, announce]
  );

  const increaseTextSize = useCallback(() => {
    if (textSize === "normal") setTextSize("large");
    else if (textSize === "large") setTextSize("xl");
  }, [textSize, setTextSize]);

  const decreaseTextSize = useCallback(() => {
    if (textSize === "xl") setTextSize("large");
    else if (textSize === "large") setTextSize("normal");
  }, [textSize, setTextSize]);

  const setHighContrast = useCallback(
    (enabled: boolean) => {
      setHighContrastState(enabled);
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, String(enabled));
        }
      } catch (e) {
        console.warn("Failed to persist high contrast:", e);
      }
      announce(enabled ? t("a11y.liveAnnounceContrastOn") : t("a11y.liveAnnounceContrastOff"));
    },
    [t, announce]
  );

  const toggleHighContrast = useCallback(() => {
    setHighContrast(!highContrast);
  }, [highContrast, setHighContrast]);

  const setReducedMotion = useCallback(
    (enabled: boolean) => {
      setReducedMotionState(enabled);
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, String(enabled));
        }
      } catch (e) {
        console.warn("Failed to persist reduced motion:", e);
      }
      announce(enabled ? t("a11y.liveAnnounceMotionOn") : t("a11y.liveAnnounceMotionOff"));
    },
    [t, announce]
  );

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion(!reducedMotion);
  }, [reducedMotion, setReducedMotion]);

  const openHelpModal = useCallback(() => {
    setIsHelpModalOpen(true);
  }, []);

  const closeHelpModal = useCallback(() => {
    setIsHelpModalOpen(false);
  }, []);

  const resetAll = useCallback(() => {
    setTextSizeState("normal");
    setHighContrastState(false);
    setReducedMotionState(false);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY_TEXT_SIZE);
        localStorage.removeItem(STORAGE_KEY_HIGH_CONTRAST);
        localStorage.removeItem(STORAGE_KEY_REDUCED_MOTION);
      }
    } catch (e) {
      console.warn("Failed to clear accessibility storage:", e);
    }
    announce(t("a11y.liveAnnounceReset"));
  }, [t, announce]);

  const registerFarmer = useCallback(
    (accountData: Omit<FarmerAccount, "id" | "registeredAt" | "updatedAt">): FarmerAccount => {
      const now = new Date().toISOString();
      const account: FarmerAccount = {
        ...accountData,
        id: "farmer_" + Date.now(),
        registeredAt: now,
        updatedAt: now,
      };

      saveFarmerAccount(account);
      setFarmerAccount(account);

      // Automatically configure application according to farmer's needs
      const settings = deriveAccessibilitySettings(account.requirements, account.preferredMethod);
      setTextSizeState(settings.textSize);
      setHighContrastState(settings.highContrast);
      setReducedMotionState(settings.reducedMotion);

      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_TEXT_SIZE, settings.textSize);
          localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, String(settings.highContrast));
          localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, String(settings.reducedMotion));
        }
      } catch (e) {
        console.warn("Error persisting derived accessibility settings:", e);
      }

      if (account.preferredLanguage) {
        setLanguage(account.preferredLanguage);
      }

      announce(
        `${account.name}: ${settings.summaryEn.join(". ")}`,
        "polite"
      );

      return account;
    },
    [setLanguage, announce]
  );

  const updateAccessibilityPreferences = useCallback(
    (
      requirements: AccessibilityRequirementId[],
      preferredMethod?: PreferredInteractionMethod
    ) => {
      if (!farmerAccount) return;
      const updatedAccount: FarmerAccount = {
        ...farmerAccount,
        requirements,
        preferredMethod: preferredMethod || farmerAccount.preferredMethod,
        updatedAt: new Date().toISOString(),
      };

      saveFarmerAccount(updatedAccount);
      setFarmerAccount(updatedAccount);

      const settings = deriveAccessibilitySettings(
        updatedAccount.requirements,
        updatedAccount.preferredMethod
      );
      setTextSizeState(settings.textSize);
      setHighContrastState(settings.highContrast);
      setReducedMotionState(settings.reducedMotion);

      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_TEXT_SIZE, settings.textSize);
          localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, String(settings.highContrast));
          localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, String(settings.reducedMotion));
        }
      } catch (e) {
        console.warn("Error updating settings:", e);
      }

      announce(t("reg.preferencesApplied"));
    },
    [farmerAccount, t, announce]
  );

  const loginFarmer = useCallback(
    (identifier: string): boolean => {
      const found = findFarmerByIdentifier(identifier);
      if (found) {
        setFarmerAccount(found);
        saveFarmerAccount(found);

        const settings = deriveAccessibilitySettings(found.requirements, found.preferredMethod);
        setTextSizeState(settings.textSize);
        setHighContrastState(settings.highContrast);
        setReducedMotionState(settings.reducedMotion);
        setLanguage(found.preferredLanguage);

        announce(`${t("dash.welcome")}, ${found.name}`);
        return true;
      }

      // If farmer not previously saved, create a quick active session
      const now = new Date().toISOString();
      const guestAccount: FarmerAccount = {
        id: "farmer_" + Date.now(),
        name: identifier.trim() || "Kisaan",
        preferredLanguage: "hi",
        mobileNumber: /^\d{10}$/.test(identifier.trim()) ? identifier.trim() : undefined,
        isAssisted: false,
        requirements: ["reading_simple_hindi", "visual_tts"],
        preferredMethod: "listen_audio",
        registeredAt: now,
        updatedAt: now,
      };

      setFarmerAccount(guestAccount);
      saveFarmerAccount(guestAccount);
      const settings = deriveAccessibilitySettings(guestAccount.requirements, guestAccount.preferredMethod);
      setTextSizeState(settings.textSize);
      setHighContrastState(settings.highContrast);
      announce(`${t("dash.welcome")}, ${guestAccount.name}`);
      return true;
    },
    [setLanguage, t, announce]
  );

  const logoutFarmer = useCallback(() => {
    clearFarmerAccount();
    setFarmerAccount(null);
    announce(t("a11y.liveAnnounceReset"));
  }, [t, announce]);

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        increaseTextSize,
        decreaseTextSize,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        reducedMotion,
        setReducedMotion,
        toggleReducedMotion,
        isHelpModalOpen,
        openHelpModal,
        closeHelpModal,
        announce,
        resetAll,

        // Farmer Account & Accommodations
        farmerAccount,
        isRegistered,
        visualCuesPreferred,
        audioGuidancePreferred,
        screenReaderMode,
        simplifiedMode,
        voiceInputPreferred,
        largeButtonsPreferred,
        registerFarmer,
        updateAccessibilityPreferences,
        loginFarmer,
        logoutFarmer,
      }}
    >
      {/* Live Region for Screen Reader Announcements */}
      <div
        id="a11y-live-announcer"
        role="status"
        aria-live={announcement.priority}
        aria-atomic="true"
        className="sr-only"
      >
        {announcement.message}
      </div>

      {children}
    </AccessibilityContext.Provider>
  );
};
