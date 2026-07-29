"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { ReadinessResult } from "../../lib/resume-engine";

interface Props {
  readiness: ReadinessResult;
}

export function ReadinessIndicator({ readiness }: Props) {
  const t = useTranslations("builder");

  const colorMap = {
    INCOMPLETE: "bg-destructive/20 text-destructive border-destructive/30",
    PUBLISHABLE: "bg-amber-500/20 text-amber-600 border-amber-500/30",
    COMPLETE: "bg-emerald-500/20 text-emerald-600 border-emerald-500/30",
  };

  const dotMap = {
    INCOMPLETE: "bg-destructive",
    PUBLISHABLE: "bg-amber-500",
    COMPLETE: "bg-emerald-500",
  };

  return (
    <div className={cn("flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium", colorMap[readiness.status])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dotMap[readiness.status])} />
      <span>{t(`readiness.${readiness.status.toLowerCase()}`)}</span>
      <span className="opacity-60">{readiness.score}%</span>
    </div>
  );
}
