import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Sparkles, BookOpen } from "lucide-react";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { REQUIRED_DOCS } from "@/lib/documentRequirements";
import { GuidedStepWizard } from "@/components/GuidedStepWizard";
import { DocumentAssistanceGuide } from "@/components/DocumentAssistanceGuide";
import SectionTTSPlayer from "@/components/SectionTTSPlayer";

const Help = () => {
  const location = useLocation();
  const { t, language } = useLanguage();
  const commonDocs = REQUIRED_DOCS.Agriculture ?? [];
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [showDocDirectory, setShowDocDirectory] = useState(false);

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location.hash]);

  const helpSpokenText =
    language === "pa"
      ? `${t("help.title")}। ${t("help.intro")}। ਪਹਿਲਾ ਕਦਮ: ${t("help.step1")} - ${t("help.step1Desc")}। ਦੂਜਾ ਕਦਮ: ${t("help.step2")} - ${t("help.step2Desc")}। ਤੀਜਾ ਕਦਮ: ${t("help.step3")} - ${t("help.step3Desc")}। ਚੌਥਾ ਕਦਮ: ${t("help.step4")} - ${t("help.step4Desc")}।`
      : language === "mr"
      ? `${t("help.title")}. ${t("help.intro")}. पहिली पायरी: ${t("help.step1")} - ${t("help.step1Desc")}. दुसरी पायरी: ${t("help.step2")} - ${t("help.step2Desc")}. तिसरी पायरी: ${t("help.step3")} - ${t("help.step3Desc")}. चौथी पायरी: ${t("help.step4")} - ${t("help.step4Desc")}.`
      : language === "hi"
      ? `${t("help.title")}। ${t("help.intro")}। पहला कदम: ${t("help.step1")} - ${t("help.step1Desc")}। दूसरा कदम: ${t("help.step2")} - ${t("help.step2Desc")}। तीसरा कदम: ${t("help.step3")} - ${t("help.step3Desc")}। चौथा कदम: ${t("help.step4")} - ${t("help.step4Desc")}।`
      : `${t("help.title")}. ${t("help.intro")}. Step 1: ${t("help.step1")} - ${t("help.step1Desc")}. Step 2: ${t("help.step2")} - ${t("help.step2Desc")}. Step 3: ${t("help.step3")} - ${t("help.step3Desc")}. Step 4: ${t("help.step4")} - ${t("help.step4Desc")}.`;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-24 md:pb-12">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:font-headline focus:font-bold focus:text-primary-foreground focus:shadow-2xl focus:outline-none focus:ring-4 focus:ring-primary-foreground"
      >
        {t("home.skipLink")}
      </a>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl min-w-0 px-4 py-8 md:px-8 focus:outline-none">
        <Link
          to="/"
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-primary"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
          {t("help.backHome")}
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="font-headline text-3xl font-extrabold md:text-4xl">{t("help.title")}</h1>
            <p className="mt-2 text-base md:text-lg leading-relaxed text-on-surface-variant">{t("help.intro")}</p>
          </div>

          <button
            type="button"
            onClick={() => setIsWizardOpen(true)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-headline font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary active:scale-95 shrink-0 self-start sm:self-auto"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t("wizard.openPictureGuide")}</span>
          </button>
        </div>

        {/* Section TTS Player for Help */}
        <div className="mb-8">
          <SectionTTSPlayer
            text={helpSpokenText}
            title={
              language === "pa"
                ? "ਮਦਦ ਨਿਰਦੇਸ਼ ਸੁਣੋ"
                : language === "mr"
                ? "मदत सूचना ऐका"
                : language === "hi"
                ? "मदद निर्देश सुनें"
                : "Listen to Help Instructions"
            }
          />
        </div>

        <ol className="mb-10 space-y-4">
          {[
            { title: t("help.step1"), desc: t("help.step1Desc") },
            { title: t("help.step2"), desc: t("help.step2Desc") },
            { title: t("help.step3"), desc: t("help.step3Desc") },
            { title: t("help.step4"), desc: t("help.step4Desc") },
          ].map((step) => (
            <li key={step.title} className="rounded-3xl bg-surface-container p-5 ghost-border">
              <p className="font-headline text-xl font-bold">{step.title}</p>
              <p className="mt-2 text-base leading-relaxed text-on-surface-variant">{step.desc}</p>
            </li>
          ))}
        </ol>

        <section id="documents" className="scroll-mt-28 rounded-3xl bg-surface-container p-6 ghost-border mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-headline text-2xl font-bold">{t("help.docsTitle")}</h2>
              <p className="mt-1 text-base leading-relaxed text-on-surface-variant">{t("help.docsIntro")}</p>
            </div>

            <button
              type="button"
              onClick={() => setShowDocDirectory((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-surface-high hover:bg-surface-highest ghost-border px-4 py-2 text-xs sm:text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0 self-start sm:self-auto"
              aria-expanded={showDocDirectory}
            >
              <BookOpen className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>
                {showDocDirectory
                  ? language === "pa"
                    ? "ਦਸਤਾਵੇਜ਼ ਗਾਈਡ ਛੁਪਾਓ"
                    : language === "mr"
                    ? "कागदपत्र मार्गदर्शक लपवा"
                    : language === "hi"
                    ? "दस्तावेज़ गाइड छिपाएँ"
                    : "Hide Document Guide"
                  : language === "pa"
                  ? "ਦਸਤਾਵੇਜ਼ ਗਾਈਡ ਅਤੇ ਜਾਂਚ"
                  : language === "mr"
                  ? "कागदपत्र मार्गदर्शक आणि पडताळणी"
                  : language === "hi"
                  ? "दस्तावेज़ गाइड व सत्यापन"
                  : "Document Guide & Validation"}
              </span>
            </button>
          </div>

          <ul className="mb-6 list-disc space-y-2 pl-6 text-base sm:text-lg">
            {commonDocs.map((doc) => (
              <li key={doc.en}>
                {language === "pa" && doc.pa
                  ? doc.pa
                  : language === "mr" && doc.mr
                  ? doc.mr
                  : language === "hi"
                  ? doc.hi
                  : doc.en}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/documents"
              className="inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 font-headline font-bold gradient-primary text-primary-foreground"
            >
              {language === "pa"
                ? "ਦਸਤਾਵੇਜ਼ ਚੈੱਕਲਿਸਟ ਖੋਲ੍ਹੋ"
                : language === "mr"
                ? "कागदपत्रे तपासणी यादी उघडा"
                : language === "hi"
                ? "इंटरैक्टिव दस्तावेज़ चेकलिस्ट खोलें"
                : "Open Interactive Document Checklist"}
            </Link>
            <Link
              to="/schemes"
              className="inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 font-headline font-bold bg-surface-high hover:bg-surface-highest ghost-border text-foreground"
            >
              {t("help.openSchemes")}
            </Link>
          </div>

          {/* Educational Document Assistance Directory (Feature 12) */}
          {showDocDirectory && (
            <div className="mt-6 pt-6 border-t border-outline-variant/15">
              <DocumentAssistanceGuide />
            </div>
          )}
        </section>

        {/* 6-Step Visual Wizard Modal */}
        <GuidedStepWizard
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
        />
      </main>
      <Footer />
    </div>
  );
};

export default Help;
