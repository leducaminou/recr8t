"use client";

import { useReducer, useCallback } from "react";
import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import type { SectionType, AnySectionData } from "../types/section-data";
import type { ReadinessResult } from "../lib/resume-engine";

// ─── State ─────────────────────────────────────────────────────────────────────

export interface BuilderState {
  resume: ResumeVersion & { sections: ResumeSection[] };
  readiness: ReadinessResult;
  activeSectionId: string | null;
  isDirty: boolean;
  saveStatus: "idle" | "saving" | "saved" | "error";
  saveError: string | null;
}

// ─── Actions ───────────────────────────────────────────────────────────────────

type BuilderAction =
  | { type: "SET_ACTIVE_SECTION"; id: string | null }
  | { type: "UPDATE_SECTION_DATA"; sectionId: string; data: AnySectionData }
  | { type: "UPSERT_SECTION_OPTIMISTIC"; sectionType: SectionType; instanceIndex: number; data: AnySectionData; tempId: string }
  | { type: "CONFIRM_SECTION_SAVE"; tempId: string; realId: string; score: number }
  | { type: "ROLLBACK_SECTION_SAVE"; tempId: string; previousData: AnySectionData | null }
  | { type: "DELETE_SECTION_OPTIMISTIC"; sectionId: string }
  | { type: "ROLLBACK_DELETE_SECTION"; section: ResumeSection }
  | { type: "TOGGLE_VISIBILITY_OPTIMISTIC"; sectionId: string }
  | { type: "ROLLBACK_TOGGLE_VISIBILITY"; sectionId: string }
  | { type: "REORDER_SECTIONS"; orderedIds: string[] }
  | { type: "ROLLBACK_REORDER"; previousSections: ResumeSection[] }
  | { type: "SET_SAVE_STATUS"; status: BuilderState["saveStatus"]; error?: string }
  | { type: "SET_READINESS"; readiness: ReadinessResult }
  | { type: "SET_RESUME_STATUS"; status: ResumeVersion["status"] }
  | { type: "UPDATE_METADATA"; payload: Partial<Pick<ResumeVersion, "label" | "templateKey" | "lang" | "themeJson">> };

// ─── Reducer ───────────────────────────────────────────────────────────────────

function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
  switch (action.type) {
    case "SET_ACTIVE_SECTION":
      return { ...state, activeSectionId: action.id };

    case "UPDATE_SECTION_DATA":
      return {
        ...state,
        isDirty: true,
        resume: {
          ...state.resume,
          sections: state.resume.sections.map((s) =>
            s.id === action.sectionId ? { ...s, data: action.data as object } : s
          ),
        },
      };

    case "UPSERT_SECTION_OPTIMISTIC": {
      const existing = state.resume.sections.find(
        (s) => s.type === action.sectionType && s.instanceIndex === action.instanceIndex
      );
      if (existing) {
        return {
          ...state,
          isDirty: true,
          resume: {
            ...state.resume,
            sections: state.resume.sections.map((s) =>
              s.id === existing.id ? { ...s, data: action.data as object } : s
            ),
          },
        };
      }
      const maxOrder = Math.max(-1, ...state.resume.sections.map((s) => s.order));
      const newSection: ResumeSection = {
        id: action.tempId,
        resumeVersionId: state.resume.id,
        type: action.sectionType,
        instanceIndex: action.instanceIndex,
        order: maxOrder + 1,
        isVisible: true,
        data: action.data as object,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return {
        ...state,
        isDirty: true,
        resume: { ...state.resume, sections: [...state.resume.sections, newSection] },
      };
    }

    case "CONFIRM_SECTION_SAVE":
      return {
        ...state,
        isDirty: false,
        resume: {
          ...state.resume,
          cvScore: action.score,
          sections: state.resume.sections.map((s) =>
            s.id === action.tempId ? { ...s, id: action.realId } : s
          ),
        },
      };

    case "ROLLBACK_SECTION_SAVE":
      if (action.previousData === null) {
        return {
          ...state,
          resume: {
            ...state.resume,
            sections: state.resume.sections.filter((s) => s.id !== action.tempId),
          },
        };
      }
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: state.resume.sections.map((s) =>
            s.id === action.tempId ? { ...s, data: action.previousData as object } : s
          ),
        },
      };

    case "DELETE_SECTION_OPTIMISTIC":
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: state.resume.sections.filter((s) => s.id !== action.sectionId),
        },
      };

    case "ROLLBACK_DELETE_SECTION":
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: [...state.resume.sections, action.section].sort(
            (a, b) => a.order - b.order
          ),
        },
      };

    case "TOGGLE_VISIBILITY_OPTIMISTIC":
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: state.resume.sections.map((s) =>
            s.id === action.sectionId ? { ...s, isVisible: !s.isVisible } : s
          ),
        },
      };

    case "ROLLBACK_TOGGLE_VISIBILITY":
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: state.resume.sections.map((s) =>
            s.id === action.sectionId ? { ...s, isVisible: !s.isVisible } : s
          ),
        },
      };

    case "REORDER_SECTIONS": {
      const idToOrder = new Map(action.orderedIds.map((id, i) => [id, i]));
      return {
        ...state,
        resume: {
          ...state.resume,
          sections: [...state.resume.sections]
            .map((s) => ({ ...s, order: idToOrder.get(s.id) ?? s.order }))
            .sort((a, b) => a.order - b.order),
        },
      };
    }

    case "ROLLBACK_REORDER":
      return {
        ...state,
        resume: { ...state.resume, sections: action.previousSections },
      };

    case "SET_SAVE_STATUS":
      return { ...state, saveStatus: action.status, saveError: action.error ?? null };

    case "SET_READINESS":
      return { ...state, readiness: action.readiness };

    case "SET_RESUME_STATUS":
      return { ...state, resume: { ...state.resume, status: action.status } };

    case "UPDATE_METADATA":
      return { ...state, resume: { ...state.resume, ...action.payload } };

    default:
      return state;
  }
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useResume(initialResume: ResumeVersion & { sections: ResumeSection[] }, initialReadiness: ReadinessResult) {
  const [state, dispatch] = useReducer(builderReducer, {
    resume: initialResume,
    readiness: initialReadiness,
    activeSectionId: null,
    isDirty: false,
    saveStatus: "idle",
    saveError: null,
  });

  const setActiveSection = useCallback((id: string | null) => {
    dispatch({ type: "SET_ACTIVE_SECTION", id });
  }, []);

  const updateSectionData = useCallback((sectionId: string, data: AnySectionData) => {
    dispatch({ type: "UPDATE_SECTION_DATA", sectionId, data });
  }, []);

  const deleteSectionOptimistic = useCallback(
    (sectionId: string) => {
      const section = state.resume.sections.find((s) => s.id === sectionId);
      dispatch({ type: "DELETE_SECTION_OPTIMISTIC", sectionId });
      return section;
    },
    [state.resume.sections]
  );

  const rollbackDelete = useCallback((section: ResumeSection) => {
    dispatch({ type: "ROLLBACK_DELETE_SECTION", section });
  }, []);

  const toggleVisibilityOptimistic = useCallback((sectionId: string) => {
    dispatch({ type: "TOGGLE_VISIBILITY_OPTIMISTIC", sectionId });
  }, []);

  const rollbackToggleVisibility = useCallback((sectionId: string) => {
    dispatch({ type: "ROLLBACK_TOGGLE_VISIBILITY", sectionId });
  }, []);

  const reorderSectionsOptimistic = useCallback(
    (orderedIds: string[]) => {
      const previous = state.resume.sections;
      dispatch({ type: "REORDER_SECTIONS", orderedIds });
      return previous;
    },
    [state.resume.sections]
  );

  const rollbackReorder = useCallback((previousSections: ResumeSection[]) => {
    dispatch({ type: "ROLLBACK_REORDER", previousSections });
  }, []);

  const setSaveStatus = useCallback((status: BuilderState["saveStatus"], error?: string) => {
    dispatch({ type: "SET_SAVE_STATUS", status, error });
  }, []);

  const confirmSectionSave = useCallback((tempId: string, realId: string, score: number) => {
    dispatch({ type: "CONFIRM_SECTION_SAVE", tempId, realId, score });
  }, []);

  const rollbackSectionSave = useCallback((tempId: string, previousData: AnySectionData | null) => {
    dispatch({ type: "ROLLBACK_SECTION_SAVE", tempId, previousData });
  }, []);

  const updateMetadata = useCallback(
    (payload: Partial<Pick<ResumeVersion, "label" | "templateKey" | "lang" | "themeJson">>) => {
      dispatch({ type: "UPDATE_METADATA", payload });
    },
    []
  );

  const setResumeStatus = useCallback((status: ResumeVersion["status"]) => {
    dispatch({ type: "SET_RESUME_STATUS", status });
  }, []);

  return {
    state,
    dispatch,
    setActiveSection,
    updateSectionData,
    deleteSectionOptimistic,
    rollbackDelete,
    toggleVisibilityOptimistic,
    rollbackToggleVisibility,
    reorderSectionsOptimistic,
    rollbackReorder,
    setSaveStatus,
    confirmSectionSave,
    rollbackSectionSave,
    updateMetadata,
    setResumeStatus,
  };
}
