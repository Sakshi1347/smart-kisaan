import React from "react";
import { CheckCircle2, AlertTriangle, Info, X, FileCheck, UploadCloud, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export type VisualNotificationType =
  | "upload_success"
  | "detection_complete"
  | "eligibility_complete"
  | "form_saved"
  | "dossier_ready"
  | "warning"
  | "error"
  | "info";

export interface VisualNotificationBannerProps {
  type: VisualNotificationType;
  title?: string;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export const VisualNotificationBanner: React.FC<VisualNotificationBannerProps> = ({
  type,
  title,
  message,
  onDismiss,
  className = "",
}) => {
  const { t } = useLanguage();

  const getVariantConfig = () => {
    switch (type) {
      case "upload_success":
        return {
          icon: UploadCloud,
          border: "border-emerald-500/50",
          bg: "bg-emerald-950/40",
          text: "text-emerald-300",
          iconColor: "text-emerald-400",
          defaultTitle: t("notify.uploadSuccess"),
          role: "status" as const,
        };
      case "detection_complete":
        return {
          icon: CheckCircle2,
          border: "border-emerald-500/50",
          bg: "bg-emerald-950/40",
          text: "text-emerald-300",
          iconColor: "text-emerald-400",
          defaultTitle: t("notify.detectionComplete"),
          role: "status" as const,
        };
      case "eligibility_complete":
        return {
          icon: ShieldCheck,
          border: "border-blue-500/50",
          bg: "bg-blue-950/40",
          text: "text-blue-300",
          iconColor: "text-blue-400",
          defaultTitle: t("notify.eligibilityComplete"),
          role: "status" as const,
        };
      case "form_saved":
        return {
          icon: CheckCircle2,
          border: "border-emerald-500/50",
          bg: "bg-emerald-950/40",
          text: "text-emerald-300",
          iconColor: "text-emerald-400",
          defaultTitle: t("notify.formSaved"),
          role: "status" as const,
        };
      case "dossier_ready":
        return {
          icon: FileCheck,
          border: "border-teal-500/50",
          bg: "bg-teal-950/40",
          text: "text-teal-300",
          iconColor: "text-teal-400",
          defaultTitle: t("notify.dossierReady"),
          role: "status" as const,
        };
      case "warning":
        return {
          icon: AlertTriangle,
          border: "border-amber-500/50",
          bg: "bg-amber-950/40",
          text: "text-amber-300",
          iconColor: "text-amber-400",
          defaultTitle: "Notice",
          role: "alert" as const,
        };
      case "error":
        return {
          icon: AlertTriangle,
          border: "border-rose-500/50",
          bg: "bg-rose-950/40",
          text: "text-rose-300",
          iconColor: "text-rose-400",
          defaultTitle: "Error",
          role: "alert" as const,
        };
      case "info":
      default:
        return {
          icon: Info,
          border: "border-primary/50",
          bg: "bg-primary/10",
          text: "text-foreground",
          iconColor: "text-primary",
          defaultTitle: "Update",
          role: "status" as const,
        };
    }
  };

  const config = getVariantConfig();
  const Icon = config.icon;
  const displayTitle = title || config.defaultTitle;

  return (
    <div
      role={config.role}
      aria-live={config.role === "alert" ? "assertive" : "polite"}
      className={`rounded-2xl border-2 ${config.border} ${config.bg} p-4 shadow-md transition-all flex items-start justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-high border border-outline-variant/20 ${config.iconColor}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h4 className={`font-headline text-sm font-bold ${config.text}`}>
            {displayTitle}
          </h4>
          <p className="text-xs sm:text-sm text-foreground/90 mt-0.5 leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("notify.dismiss")}
          className="min-h-[44px] min-w-[44px] -mr-1 -mt-1 p-2 rounded-xl text-on-surface-variant hover:text-foreground hover:bg-surface-high/60 inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default VisualNotificationBanner;
