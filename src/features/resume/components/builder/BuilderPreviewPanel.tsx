"use client";

import { useTranslations } from "next-intl";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBuilderContext } from "./BuilderContext";
import { CvPreview } from "../preview/CvPreview";
import { resolveCvTheme } from "../../lib/cv-theme";

const ZOOM_LEVELS = [0.5, 0.65, 0.75, 0.85, 1];

export function BuilderPreviewPanel() {
  const t = useTranslations("builder");
  const { state } = useBuilderContext();
  const [zoomIndex, setZoomIndex] = useState(2);

  const zoom = ZOOM_LEVELS[zoomIndex];
  const theme = resolveCvTheme(
    state.resume.templateKey,
    state.resume.themeJson as object | null
  );

  return (
    <div className="flex h-full flex-col bg-muted/30">
      {/* Preview toolbar */}
      <div className="flex items-center justify-between border-b bg-background px-4 py-2">
        <span className="text-xs text-muted-foreground">{t("preview.label")}</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="w-12 text-center text-xs text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            onClick={() => setZoomIndex((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1))}
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Scrollable preview area */}
      <div className="flex-1 overflow-auto p-8 flex justify-center">
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
            marginBottom: `${(zoom - 1) * 1122}px`,
          }}
        >
          <CvPreview
            resume={state.resume}
            sections={state.resume.sections}
            theme={theme}
          />
        </div>
      </div>
    </div>
  );
}
