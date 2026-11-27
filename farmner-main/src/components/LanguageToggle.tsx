import { useLanguage, Language } from "@/contexts/LanguageContext";

interface LanguageToggleProps {
  className?: string;
  compact?: boolean;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "mr", label: "मराठी" },
];

const LanguageToggle = ({ className = "", compact = false }: LanguageToggleProps) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      className={`inline-flex items-center flex-nowrap gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-full bg-surface-container-high/80 ghost-border ${className}`}
      role="group"
      aria-label={t("common.chooseLanguage")}
    >
      <span className="sr-only">{t("common.chooseLanguage")}</span>
      {LANGUAGES.map((item) => {
        const isSelected = language === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLanguage(item.code)}
            aria-pressed={isSelected}
            aria-label={item.label}
            className={`min-h-[38px] sm:min-h-11 px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              isSelected
                ? "gradient-primary text-primary-foreground shadow-sm"
                : "text-on-surface-variant hover:text-foreground hover:bg-surface-highest/40"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageToggle;
