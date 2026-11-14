import { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Sparkles, PhoneCall } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import AssistedFormFilling from "@/components/AssistedFormFilling";
import { getSchemeApplicationSchema } from "@/lib/assistedFormSchemas";

const SchemeApplication = () => {
  const { schemeId = "pm-kisan" } = useParams<{ schemeId: string }>();
  const { t, language } = useLanguage();

  const schema = useMemo(() => {
    return getSchemeApplicationSchema(schemeId);
  }, [schemeId]);

  if (!schema) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <h1 className="text-xl font-bold">Scheme not found</h1>
          <Link to="/schemes" className="text-primary hover:underline">
            Back to Schemes
          </Link>
        </div>
      </div>
    );
  }

  const title = language === "hi" ? schema.schemeTitleHi : schema.schemeTitleEn;
  const description = language === "hi" ? schema.descriptionHi : schema.descriptionEn;

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/schemes/${schemeId}`}
          className="text-xs sm:text-sm font-semibold text-on-surface-variant hover:text-foreground inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded p-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === "hi" ? "योजना विवरण पर वापस जाएँ" : "Back to Scheme Details"}</span>
        </Link>

        <a
          href="tel:18001801551"
          className="text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-full border border-emerald-500/25 inline-flex items-center gap-1.5"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Kisan Helpline: 1800-180-1551</span>
        </a>
      </div>

      {/* Hero Header */}
      <header className="rounded-3xl bg-surface-container p-6 sm:p-8 ghost-border shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t("apply.pageTitle")}</span>
        </div>
        <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-foreground">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-3xl leading-relaxed">
          {description}
        </p>
      </header>

      {/* Assisted Form Filling Interactive Component */}
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <AssistedFormFilling schema={schema} />
      </main>
    </div>
  );
};

export default SchemeApplication;
