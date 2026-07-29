"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CV_FONTS, CV_ACCENT_COLORS, CV_TEMPLATES } from "../../lib/cv-config";
import { updateResumeMetadata } from "../../actions/resume.actions";
import { useBuilderContext } from "./BuilderContext";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { resolveCvTheme } from "../../lib/cv-theme";

export function ThemePicker() {
  const t = useTranslations("builder");
  const { state } = useBuilderContext();
  const [saving, setSaving] = useState(false);

  const currentTheme = resolveCvTheme(
    state.resume.templateKey,
    state.resume.themeJson as object | null
  );

  const handleThemeChange = async (patch: Parameters<typeof updateResumeMetadata>[0]["theme"]) => {
    setSaving(true);
    const result = await updateResumeMetadata({
      resumeVersionId: state.resume.id,
      theme: patch,
    });
    setSaving(false);
    if (!result.success) toast.error(result.error);
  };

  return (
    <div className="space-y-6 p-4">
      {/* Template */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("theme.template")}
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {CV_TEMPLATES.map((key) => (
            <button
              key={key}
              onClick={() => handleThemeChange({ templateKey: key })}
              className={cn(
                "rounded-lg border-2 p-2 text-xs font-medium transition-all hover:border-primary/50",
                currentTheme.templateKey === key ? "border-primary bg-primary/5" : "border-muted"
              )}
            >
              {t(`theme.templates.${key}` as Parameters<typeof t>[0])}
              {currentTheme.templateKey === key && (
                <Check className="h-3 w-3 text-primary mx-auto mt-1" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Accent color */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("theme.accentColor")}
        </Label>
        <div className="flex flex-wrap gap-2">
          {CV_ACCENT_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => handleThemeChange({ accentColor: color })}
              className={cn(
                "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                currentTheme.accentColor === color ? "border-foreground scale-110" : "border-transparent"
              )}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Font */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("theme.font")}
        </Label>
        <div className="space-y-1">
          {CV_FONTS.map((font) => (
            <button
              key={font.key}
              onClick={() => handleThemeChange({ fontKey: font.key })}
              className={cn(
                "w-full flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted",
                currentTheme.fontKey === font.key && "bg-primary/5 text-primary"
              )}
            >
              <span style={{ fontFamily: font.family }}>{font.label}</span>
              {currentTheme.fontKey === font.key && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
        </div>
      </div>

      {/* Spacing */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("theme.spacing")}
        </Label>
        <div className="grid grid-cols-3 gap-1">
          {(["compact", "normal", "relaxed"] as const).map((val) => (
            <Button
              key={val}
              variant={currentTheme.sectionSpacing === val ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => handleThemeChange({ sectionSpacing: val })}
            >
              {t(`theme.spacings.${val}` as Parameters<typeof t>[0])}
            </Button>
          ))}
        </div>
      </div>

      {/* Font size */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("theme.fontSize")}
        </Label>
        <div className="grid grid-cols-3 gap-1">
          {(["small", "normal", "large"] as const).map((val) => (
            <Button
              key={val}
              variant={currentTheme.fontSize === val ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => handleThemeChange({ fontSize: val })}
            >
              {t(`theme.fontSizes.${val}` as Parameters<typeof t>[0])}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
