/**
 * Farmer Account & Accessibility Preferences Model
 *
 * Implements Accessible Farmer Registration, Accommodation Derivation,
 * and Persistent Preference Management for Smart Kisaan / Samarth Shayak.
 */

export type AccessibilityRequirementId =
  // A. Hearing assistance
  | "hearing_none"
  | "hearing_difficulty"
  | "hearing_visual_cues"
  // B. Visual assistance
  | "visual_blind"
  | "visual_low_vision"
  | "visual_tts"
  | "visual_contrast"
  // C. Reading assistance
  | "reading_illiterate"
  | "reading_difficulty"
  | "reading_pictures"
  | "reading_simple_hindi"
  | "reading_spoken"
  // D. Voice and speech assistance
  | "speech_prefer_voice"
  | "speech_difficulty"
  | "speech_prefer_text"
  // E. Physical interaction assistance
  | "motor_difficulty"
  | "motor_keyboard"
  | "motor_large_buttons";

export type PreferredInteractionMethod =
  | "listen_audio"
  | "speak_voice"
  | "view_pictures"
  | "read_simple_text"
  | "large_buttons"
  | "keyboard_nav"
  | "assisted_help";

export interface FarmerAccount {
  id: string;
  name: string;
  preferredLanguage: "hi" | "en";
  mobileNumber?: string;
  state?: string;
  district?: string;
  isAssisted: boolean;
  assistantName?: string;
  assistantRole?: string;
  requirements: AccessibilityRequirementId[];
  preferredMethod: PreferredInteractionMethod;
  registeredAt: string;
  updatedAt: string;
}

export interface DerivedAccessibilitySettings {
  textSize: "normal" | "large" | "xl";
  highContrast: boolean;
  reducedMotion: boolean;
  visualCuesPreferred: boolean;
  audioGuidancePreferred: boolean;
  screenReaderMode: boolean;
  simplifiedMode: boolean;
  voiceInputPreferred: boolean;
  largeButtonsPreferred: boolean;
  summaryEn: string[];
  summaryHi: string[];
}

export const STORAGE_KEY_CURRENT_FARMER = "smart_kisaan_current_farmer_account";
export const STORAGE_KEY_ALL_FARMERS = "smart_kisaan_registered_farmers_list";

/**
 * Automatically computes accessibility accommodations based on
 * farmer-selected requirements and preferred interaction method.
 */
export function deriveAccessibilitySettings(
  requirements: AccessibilityRequirementId[] = [],
  preferredMethod: PreferredInteractionMethod = "read_simple_text"
): DerivedAccessibilitySettings {
  const reqSet = new Set(requirements);
  const summaryEn: string[] = [];
  const summaryHi: string[] = [];

  // 1. Text Size
  let textSize: "normal" | "large" | "xl" = "normal";
  if (reqSet.has("visual_blind")) {
    textSize = "xl";
    summaryEn.push("Extra Large Text for enhanced readability / screen reader optimization");
    summaryHi.push("अति-बड़े अक्षर एवं स्क्रीन रीडर अनुकूलन सक्रिय");
  } else if (
    reqSet.has("visual_low_vision") ||
    reqSet.has("visual_contrast") ||
    reqSet.has("reading_difficulty")
  ) {
    textSize = "large";
    summaryEn.push("Large Text size enabled for effortless reading");
    summaryHi.push("आसानी से पढ़ने हेतु बड़े अक्षर सक्रिय");
  }

  // 2. High Contrast
  const highContrast =
    reqSet.has("visual_contrast") || reqSet.has("visual_low_vision");
  if (highContrast) {
    summaryEn.push("High Contrast mode activated for clear visual separation");
    summaryHi.push("स्पष्ट दृश्य हेतु उच्च कंट्रास्ट सक्रिय");
  }

  // 3. Reduced Motion
  const reducedMotion = reqSet.has("motor_difficulty");
  if (reducedMotion) {
    summaryEn.push("Reduced Motion enabled to prevent jarring visual animations");
    summaryHi.push("झटकों से बचाव हेतु शांत एनिमेशन (Reduced Motion) सक्रिय");
  }

  // 4. Hearing / Visual Cues
  const visualCuesPreferred =
    reqSet.has("hearing_none") ||
    reqSet.has("hearing_difficulty") ||
    reqSet.has("hearing_visual_cues");
  if (visualCuesPreferred) {
    summaryEn.push("Visual Notifications and Subtitles activated (no sound-only cues)");
    summaryHi.push("दृश्य सूचनाएँ और उपशीर्षक (Closed Captions) सक्रिय — कोई ध्वनि-केवल सूचना नहीं");
  }

  // 5. Blind / Audio Guidance
  const audioGuidancePreferred =
    reqSet.has("visual_blind") ||
    reqSet.has("visual_tts") ||
    reqSet.has("reading_illiterate") ||
    reqSet.has("reading_spoken") ||
    preferredMethod === "listen_audio";
  if (audioGuidancePreferred) {
    summaryEn.push("Audio Guidance & Spoken Instructions enabled");
    summaryHi.push("बोलकर समझाने वाली आवाज़ (Audio Guidance) तैयार");
  }

  // 6. Screen Reader
  const screenReaderMode =
    reqSet.has("visual_blind") || reqSet.has("motor_keyboard");
  if (screenReaderMode) {
    summaryEn.push("Full Screen Reader ARIA landmarks and live announcements prioritized");
    summaryHi.push("स्क्रीन रीडर सुगमता एवं लाइव घोषणाएँ प्राथमिकता पर");
  }

  // 7. Low Literacy / Pictorial Mode
  const simplifiedMode =
    reqSet.has("reading_illiterate") ||
    reqSet.has("reading_pictures") ||
    reqSet.has("reading_simple_hindi") ||
    preferredMethod === "view_pictures";
  if (simplifiedMode) {
    summaryEn.push("Pictorial Guided Steps and Everyday Conversational Phrasing enabled");
    summaryHi.push("चित्र-आधारित नेविगेशन और सरल बोलचाल वाले निर्देश सक्रिय");
  }

  // 8. Voice Input STT
  const voiceInputPreferred =
    reqSet.has("speech_prefer_voice") || preferredMethod === "speak_voice";
  if (voiceInputPreferred) {
    summaryEn.push("Voice Input & Microphone Search highlighted");
    summaryHi.push("बोलकर खोजना (Microphone STT) प्राथमिकता पर");
  }

  // 9. Large Controls & Mobility
  const largeButtonsPreferred =
    reqSet.has("motor_large_buttons") ||
    reqSet.has("motor_difficulty") ||
    preferredMethod === "large_buttons";
  if (largeButtonsPreferred) {
    summaryEn.push("Extra-Large 48px+ touch buttons and generous click targets");
    summaryHi.push("आसानी से दबाने योग्य अति-बड़े 48px+ बटन");
  }

  return {
    textSize,
    highContrast,
    reducedMotion,
    visualCuesPreferred,
    audioGuidancePreferred,
    screenReaderMode,
    simplifiedMode,
    voiceInputPreferred,
    largeButtonsPreferred,
    summaryEn,
    summaryHi,
  };
}

/**
 * Storage helpers for local offline persistence
 */
export function getStoredFarmerAccount(): FarmerAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT_FARMER);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.warn("Error reading stored farmer account:", err);
    return null;
  }
}

export function saveFarmerAccount(account: FarmerAccount): void {
  if (typeof window === "undefined") return;
  try {
    // 1. Save active account
    localStorage.setItem(STORAGE_KEY_CURRENT_FARMER, JSON.stringify(account));

    // 2. Add or update in list of registered farmers
    const rawList = localStorage.getItem(STORAGE_KEY_ALL_FARMERS);
    const list: FarmerAccount[] = rawList ? JSON.parse(rawList) : [];
    const existingIndex = list.findIndex(
      (a) => a.id === account.id || (a.mobileNumber && a.mobileNumber === account.mobileNumber)
    );

    if (existingIndex >= 0) {
      list[existingIndex] = account;
    } else {
      list.push(account);
    }
    localStorage.setItem(STORAGE_KEY_ALL_FARMERS, JSON.stringify(list));

    // 3. Pre-fill copilot guest farmer profile with farmer details
    const guestProfileKey = "smart-kisaan-farmer-profile:guest";
    const existingProfileRaw = localStorage.getItem(guestProfileKey);
    const existingProfile = existingProfileRaw ? JSON.parse(existingProfileRaw) : {};

    localStorage.setItem(
      guestProfileKey,
      JSON.stringify({
        ...existingProfile,
        displayName: account.name,
        state: account.state || existingProfile.state || "",
        location: account.district || existingProfile.location || "",
        preferredLanguage: account.preferredLanguage,
      })
    );
  } catch (err) {
    console.warn("Error saving farmer account:", err);
  }
}

export function clearFarmerAccount(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY_CURRENT_FARMER);
  } catch (err) {
    console.warn("Error clearing farmer account:", err);
  }
}

export function listAllFarmerAccounts(): FarmerAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const rawList = localStorage.getItem(STORAGE_KEY_ALL_FARMERS);
    return rawList ? JSON.parse(rawList) : [];
  } catch {
    return [];
  }
}

export function findFarmerByIdentifier(identifier: string): FarmerAccount | null {
  const list = listAllFarmerAccounts();
  const clean = identifier.trim().toLowerCase();
  return (
    list.find(
      (f) =>
        (f.mobileNumber && f.mobileNumber.trim() === clean) ||
        f.name.trim().toLowerCase() === clean ||
        f.id === clean
    ) || null
  );
}
