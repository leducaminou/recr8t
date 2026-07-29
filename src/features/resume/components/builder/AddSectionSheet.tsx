"use client";

import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useBuilderContext } from "./BuilderContext";
import { SECTION_REGISTRY } from "../../lib/section-registry";
import type { SectionType } from "../../types/section-data";
import { getDefaultSectionData } from "../sections";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSectionSheet({ open, onOpenChange }: Props) {
  const t = useTranslations("builder");
  const { state, saveSection } = useBuilderContext();

  const existingTypes = new Set(state.resume.sections.map((s) => s.type as SectionType));

  const availableSections = Object.values(SECTION_REGISTRY).filter(
    (config) => !config.required && (!existingTypes.has(config.type) || config.multiInstance)
  );

  const handleAdd = (type: SectionType) => {
    const config = SECTION_REGISTRY[type];
    const existingCount = state.resume.sections.filter((s) => s.type === type).length;
    if (!config.multiInstance && existingCount > 0) return;
    if (config.multiInstance && existingCount >= 5) return;

    const instanceIndex = config.multiInstance ? existingCount : 0;
    const defaultData = getDefaultSectionData(type);
    saveSection(type, instanceIndex, defaultData);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>{t("addSection")}</SheetTitle>
          <SheetDescription>{t("addSectionDescription")}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-1">
          {availableSections.map((config) => {
            const Icon = (LucideIcons as Record<string, React.ComponentType<{ className?: string }>>)[config.icon];
            const alreadyAdded = existingTypes.has(config.type) && !config.multiInstance;

            return (
              <Button
                key={config.type}
                variant="ghost"
                className={cn("w-full justify-start gap-3", alreadyAdded && "opacity-40")}
                disabled={alreadyAdded}
                onClick={() => handleAdd(config.type)}
              >
                {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                <span>{t(config.labelKey as Parameters<typeof t>[0])}</span>
              </Button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
