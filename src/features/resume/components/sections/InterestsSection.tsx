"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { InterestsData } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function InterestsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.interests");
  const { data: form, update } = useSectionForm<InterestsData>(sectionType, instanceIndex, data as InterestsData);
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), name: "" }] }));
  return (
    <div className="space-y-2 pt-3">
      <div className="flex flex-wrap gap-2">
        {form.items.map((item) => (
          <div key={item.id} className="flex items-center gap-1 rounded-full border bg-muted px-3 py-1">
            <Input
              value={item.name}
              onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, name: e.target.value } : i) }))}
              className="h-5 border-0 bg-transparent p-0 text-xs focus-visible:ring-0 w-20"
              placeholder={t("interestName")}
            />
            <button onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addInterest")}</Button>
    </div>
  );
}
