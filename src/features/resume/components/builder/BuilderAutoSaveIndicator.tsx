"use client";

import { useTranslations } from "next-intl";
import { CheckCircle, Loader2, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BuilderState } from "../../hooks/useResume";

interface Props {
  status: BuilderState["saveStatus"];
  error: string | null;
}

export function BuilderAutoSaveIndicator({ status, error }: Props) {
  const t = useTranslations("builder.autosave");

  return (
    <div className={cn("flex items-center gap-1.5 text-xs transition-all", {
      "text-muted-foreground": status === "idle",
      "text-blue-500": status === "saving",
      "text-emerald-500": status === "saved",
      "text-destructive": status === "error",
    })}>
      {status === "idle" && <Clock className="h-3 w-3" />}
      {status === "saving" && <Loader2 className="h-3 w-3 animate-spin" />}
      {status === "saved" && <CheckCircle className="h-3 w-3" />}
      {status === "error" && <AlertCircle className="h-3 w-3" />}
      <span>
        {status === "idle" && t("idle")}
        {status === "saving" && t("saving")}
        {status === "saved" && t("saved")}
        {status === "error" && (error ?? t("error"))}
      </span>
    </div>
  );
}
