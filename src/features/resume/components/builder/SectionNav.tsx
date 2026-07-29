"use client";

import { useTranslations } from "next-intl";
import {
  DndContext,
  SortableContext,
  verticalListSortingStrategy,
  restrictToVerticalAxis,
} from "../../hooks/useSectionDrag";
import { useSectionDrag } from "../../hooks/useSectionDrag";
import { useBuilderContext } from "./BuilderContext";
import { SectionCard } from "./SectionCard";
import { getSectionForm } from "../sections";
import { SECTION_REGISTRY } from "../../lib/section-registry";
import type { SectionType } from "../../types/section-data";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { AddSectionSheet } from "./AddSectionSheet";

export function SectionNav() {
  const t = useTranslations("builder");
  const { state, moveSections } = useBuilderContext();
  const [addOpen, setAddOpen] = useState(false);

  const visibleSections = [...state.resume.sections].sort((a, b) => a.order - b.order);
  const sectionIds = visibleSections.map((s) => s.id);

  const { activeId, sensors, handleDragStart, handleDragEnd, handleDragCancel } = useSectionDrag({
    sectionIds,
    onReorder: moveSections,
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
            {visibleSections.map((section) => {
              const type = section.type as SectionType;
              const config = SECTION_REGISTRY[type];
              const SectionForm = getSectionForm(type);
              const isDeletable = type !== "PERSONAL_INFO";

              return (
                <SectionCard
                  key={section.id}
                  sectionId={section.id}
                  sectionType={type}
                  title={t(config.labelKey as Parameters<typeof t>[0])}
                  isVisible={section.isVisible}
                  isDeletable={isDeletable}
                  isActive={state.activeSectionId === section.id}
                >
                  <SectionForm
                    sectionId={section.id}
                    sectionType={type}
                    instanceIndex={section.instanceIndex}
                    data={section.data as object}
                  />
                </SectionCard>
              );
            })}
          </SortableContext>
        </DndContext>
      </div>

      <div className="p-4 border-t shrink-0">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("addSection")}
        </Button>
      </div>

      <AddSectionSheet open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
