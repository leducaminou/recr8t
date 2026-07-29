"use client";

import { useState, useCallback, useRef } from "react";
import { useBuilderContext } from "../components/builder/BuilderContext";
import type { SectionType, AnySectionData } from "../types/section-data";

export function useSectionForm<T extends AnySectionData>(
  sectionType: SectionType,
  instanceIndex: number,
  initialData: T
) {
  const { saveSection } = useBuilderContext();
  const [data, setData] = useState<T>(initialData);
  const dataRef = useRef<T>(data);
  dataRef.current = data;

  const update = useCallback(
    (patch: Partial<T> | ((prev: T) => T)) => {
      setData((prev) => {
        const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
        dataRef.current = next;
        saveSection(sectionType, instanceIndex, next);
        return next;
      });
    },
    [saveSection, sectionType, instanceIndex]
  );

  return { data, update };
}
