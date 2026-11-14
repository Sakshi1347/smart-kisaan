import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AssistedFormFilling from "@/components/AssistedFormFilling";
import { PM_KISAN_APPLICATION_SCHEMA } from "@/lib/assistedFormSchemas";
import {
  startSpeechSession,
  startAskAndListenSession,
  normalizeSpokenDigits,
  matchSpokenChoiceOption,
} from "@/lib/speechRecognitionHelper";

describe("Conversational Voice Input (Ask Question -> Listen -> Write Reply)", () => {
  let mockRecognitions: any[] = [];
  let mockUtterances: any[] = [];

  beforeEach(() => {
    localStorage.clear();
    mockRecognitions = [];
    mockUtterances = [];

    class MockSpeechRecognition {
      lang = "";
      continuous = false;
      interimResults = true;
      maxAlternatives = 1;
      onstart: any = null;
      onaudiostart: any = null;
      onsoundstart: any = null;
      onspeechstart: any = null;
      onspeechend: any = null;
      onresult: any = null;
      onerror: any = null;
      onend: any = null;
      start = vi.fn(() => {
        this.onstart?.();
      });
      stop = vi.fn(() => {
        this.onend?.();
      });
      abort = vi.fn();

      constructor() {
        mockRecognitions.push(this);
      }
    }

    (window as any).SpeechRecognition = MockSpeechRecognition;
    (window as any).webkitSpeechRecognition = MockSpeechRecognition;

    class MockUtterance {
      text = "";
      lang = "";
      rate = 1;
      pitch = 1;
      volume = 1;
      onstart: any = null;
      onend: any = null;
      onerror: any = null;
      constructor(text = "") {
        this.text = text;
        mockUtterances.push(this);
      }
    }
    (global as any).SpeechSynthesisUtterance = MockUtterance;
    (window as any).SpeechSynthesisUtterance = MockUtterance;

    Object.defineProperty(window, "speechSynthesis", {
      writable: true,
      configurable: true,
      value: {
        speak: vi.fn((utt: any) => {
          utt.onstart?.();
        }),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: vi.fn().mockReturnValue([]),
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does NOT restart in an infinite loop on fatal 'network' error", () => {
    const onError = vi.fn();
    const onEnd = vi.fn();

    startSpeechSession({
      language: "en",
      onResult: vi.fn(),
      onError,
      onEnd,
    });

    expect(mockRecognitions.length).toBe(1);
    const rec = mockRecognitions[0];

    // Simulate fatal 'network' error followed by browser's 'onend'
    rec.onerror?.({ error: "network" });
    rec.onend?.();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][1]).toBe("network");
    // Must not spawn a second recognition instance
    expect(mockRecognitions.length).toBe(1);
    expect(onEnd).not.toHaveBeenCalled();
  });

  it("asks the question aloud first, waits for TTS end, then listens and writes the reply", async () => {
    vi.useFakeTimers();

    const phases: string[] = [];
    const onResult = vi.fn();

    startAskAndListenSession({
      questionHi: "किसान का पूरा नाम क्या है?",
      questionEn: "What is your full name?",
      language: "en",
      onPhaseChange: (p) => phases.push(p),
      onResult,
    });

    // Phase 1: Website is speaking the question
    expect(phases[0]).toBe("asking");
    expect(mockRecognitions.length).toBe(0);
    expect(mockUtterances.length).toBe(1);
    expect(mockUtterances[0].text).toContain("What is your full name?");

    // Finish TTS playback -> after 220ms echo guard, recognition should start
    act(() => {
      mockUtterances[0].onend?.();
      vi.advanceTimersByTime(300);
    });

    expect(phases).toContain("listening");
    expect(mockRecognitions.length).toBe(1);

    // Farmer replies -> gets written via onResult
    const rec = mockRecognitions[0];
    act(() => {
      rec.onresult?.({
        results: [[{ transcript: "Rameshwar Dayal Patel" }]],
      });
      rec.onend?.();
    });

    expect(onResult).toHaveBeenCalledWith("Rameshwar Dayal Patel");
  });

  it("normalizes spoken phone digits and matches spoken choice card keywords in Hindi and English", () => {
    expect(normalizeSpokenDigits("987 654 3210")).toBe("9876543210");
    expect(normalizeSpokenDigits("नौ आठ सात छह पांच चार तीन दो एक शून्य")).toBe("9876543210");

    const categoryOpts = [
      { value: "GENERAL", labelEn: "General", labelHi: "सामान्य (General)" },
      { value: "OBC", labelEn: "OBC (Other Backward Class)", labelHi: "अन्य पिछड़ा वर्ग (OBC)" },
      { value: "SC", labelEn: "SC (Scheduled Caste)", labelHi: "अनुसूचित जाति (SC)" },
    ];

    expect(matchSpokenChoiceOption("ओबीसी", categoryOpts)).toBe("OBC");
    expect(matchSpokenChoiceOption("my category is OBC", categoryOpts)).toBe("OBC");
    expect(matchSpokenChoiceOption("सामान्य", categoryOpts)).toBe("GENERAL");
  });

  it("renders Ask & Speak button on AssistedFormFilling and populates input from farmer reply", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LanguageProvider>
            <AccessibilityProvider>
              <MemoryRouter>
                <AssistedFormFilling schema={PM_KISAN_APPLICATION_SCHEMA} />
              </MemoryRouter>
            </AccessibilityProvider>
          </LanguageProvider>
        </AuthProvider>
      </QueryClientProvider>
    );

    const askAndSpeakBtn = screen.getByRole("button", { name: /Ask & Speak/i });
    expect(askAndSpeakBtn).toBeInTheDocument();

    fireEvent.click(askAndSpeakBtn);

    // Simulate TTS question finishing
    await waitFor(() => {
      expect(mockUtterances.length).toBeGreaterThan(0);
    });

    act(() => {
      mockUtterances[mockUtterances.length - 1].onend?.();
    });

    await waitFor(() => {
      expect(mockRecognitions.length).toBe(1);
    });

    // Simulate farmer speaking their name
    act(() => {
      mockRecognitions[0].onresult?.({
        results: [[{ transcript: "Harish Chandra Yadav" }]],
      });
      mockRecognitions[0].onend?.();
    });

    const input = screen.getByPlaceholderText(/Enter farmer's full name/i) as HTMLInputElement;
    expect(input.value).toBe("Harish Chandra Yadav");
  });
});
