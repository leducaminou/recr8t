"use client";

import { useEffect, useRef, useCallback } from "react";
import { AUTOSAVE_DEBOUNCE_MS } from "../lib/cv-config";
import type { AnySectionData } from "../types/section-data";
import type { SectionType } from "../types/section-data";
import { upsertSection } from "../actions/resume.actions";

interface AutosaveTarget {
  resumeVersionId: string;
  type: SectionType;
  instanceIndex: number;
  data: AnySectionData;
}

interface UseBuilderAutosaveOptions {
  onSaveStart: () => void;
  onSaveSuccess: (sectionId: string, score: number) => void;
  onSaveError: (error: string) => void;
}

export function useBuilderAutosave({
  onSaveStart,
  onSaveSuccess,
  onSaveError,
}: UseBuilderAutosaveOptions) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<AutosaveTarget | null>(null);
  const isSavingRef = useRef(false);

  const flush = useCallback(async () => {
    if (!pendingRef.current || isSavingRef.current) return;

    const target = pendingRef.current;
    pendingRef.current = null;
    isSavingRef.current = true;
    onSaveStart();

    const result = await upsertSection({
      resumeVersionId: target.resumeVersionId,
      type: target.type,
      instanceIndex: target.instanceIndex,
      data: target.data,
    });

    isSavingRef.current = false;

    if (result.success) {
      onSaveSuccess(result.data.id, result.data.score);
    } else {
      onSaveError(result.error);
    }

    // Drain any queued save that arrived during the network call
    if (pendingRef.current) {
      void flush();
    }
  }, [onSaveStart, onSaveSuccess, onSaveError]);

  const schedule = useCallback(
    (target: AutosaveTarget) => {
      pendingRef.current = target;

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void flush();
      }, AUTOSAVE_DEBOUNCE_MS);
    },
    [flush]
  );

  const flushNow = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    await flush();
  }, [flush]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { schedule, flushNow };
}
