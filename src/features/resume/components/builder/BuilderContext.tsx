"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import { useResume, type BuilderState } from "../../hooks/useResume";
import { useBuilderAutosave } from "../../hooks/useBuilderAutosave";
import { computeReadiness } from "../../lib/resume-engine";
import {
  toggleSectionVisibility,
  deleteSection,
  reorderSections,
} from "../../actions/resume.actions";
import type { SectionType, AnySectionData } from "../../types/section-data";

// ─── Context shape ─────────────────────────────────────────────────────────────

interface BuilderContextValue {
  state: BuilderState;
  // Section mutations
  saveSection: (type: SectionType, instanceIndex: number, data: AnySectionData) => void;
  toggleVisibility: (sectionId: string) => Promise<void>;
  removeSection: (sectionId: string) => Promise<void>;
  moveSections: (orderedIds: string[]) => Promise<void>;
  setActiveSection: (id: string | null) => void;
}

const BuilderContext = createContext<BuilderContextValue | null>(null);

export function useBuilderContext() {
  const ctx = useContext(BuilderContext);
  if (!ctx) throw new Error("useBuilderContext must be used inside BuilderProvider");
  return ctx;
}

// ─── Provider ──────────────────────────────────────────────────────────────────

interface BuilderProviderProps {
  resume: ResumeVersion & { sections: ResumeSection[] };
  children: ReactNode;
}

export function BuilderProvider({ resume, children }: BuilderProviderProps) {
  const t = useTranslations("builder");
  const initialReadiness = computeReadiness(resume.sections);

  const {
    state,
    setActiveSection,
    setSaveStatus,
    confirmSectionSave,
    rollbackSectionSave,
    deleteSectionOptimistic,
    rollbackDelete,
    toggleVisibilityOptimistic,
    rollbackToggleVisibility,
    reorderSectionsOptimistic,
    rollbackReorder,
  } = useResume(resume, initialReadiness);

  // ─── Autosave ────────────────────────────────────────────────────────────────
  const { schedule } = useBuilderAutosave({
    onSaveStart: () => setSaveStatus("saving"),
    onSaveSuccess: (id, score) => {
      // tempId is resolved inside confirm — but autosave doesn't track tempId
      // score update is applied here via setSaveStatus flow
      setSaveStatus("saved");
    },
    onSaveError: (error) => {
      setSaveStatus("error", error);
      toast.error(t("autosave.error"));
    },
  });

  const saveSection = useCallback(
    (type: SectionType, instanceIndex: number, data: AnySectionData) => {
      schedule({
        resumeVersionId: state.resume.id,
        type,
        instanceIndex,
        data,
      });
    },
    [schedule, state.resume.id]
  );

  // ─── Toggle visibility ────────────────────────────────────────────────────────
  const toggleVisibility = useCallback(
    async (sectionId: string) => {
      toggleVisibilityOptimistic(sectionId);
      const result = await toggleSectionVisibility(state.resume.id, sectionId);
      if (!result.success) {
        rollbackToggleVisibility(sectionId);
        toast.error(result.error);
      }
    },
    [state.resume.id, toggleVisibilityOptimistic, rollbackToggleVisibility]
  );

  // ─── Delete section ───────────────────────────────────────────────────────────
  const removeSection = useCallback(
    async (sectionId: string) => {
      const previous = deleteSectionOptimistic(sectionId);
      const result = await deleteSection(state.resume.id, sectionId);
      if (!result.success) {
        if (previous) rollbackDelete(previous);
        toast.error(result.error);
      }
    },
    [state.resume.id, deleteSectionOptimistic, rollbackDelete]
  );

  // ─── Reorder sections ─────────────────────────────────────────────────────────
  const moveSections = useCallback(
    async (orderedIds: string[]) => {
      const previous = reorderSectionsOptimistic(orderedIds);
      const result = await reorderSections(state.resume.id, orderedIds);
      if (!result.success) {
        rollbackReorder(previous);
        toast.error(result.error);
      }
    },
    [state.resume.id, reorderSectionsOptimistic, rollbackReorder]
  );

  return (
    <BuilderContext.Provider
      value={{
        state,
        saveSection,
        toggleVisibility,
        removeSection,
        moveSections,
        setActiveSection,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
}
