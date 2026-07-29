"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { LanguagesData, LanguageItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2", "native"] as const;

export function LanguagesSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.languages");
  const { data: form, update } = useSectionForm<LanguagesData>(sectionType, instanceIndex, data as LanguagesData);

  const addItem = () => {
    update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), name: "", level: "B2" as const }] }));
  };

  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <Input
            value={item.name}
            onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, name: e.target.value } : i) }))}
            placeholder={t("languageName")}
            className="h-8 text-sm flex-1"
          />
          <Select
            value={item.level}
            onValueChange={(v) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, level: v as LanguageItem["level"] } : i) }))}
          >
            <SelectTrigger className="h-8 text-sm w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => <SelectItem key={l} value={l}>{l === "native" ? t("native") : l}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
            onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}>
        <Plus className="h-3.5 w-3.5 mr-1.5" />{t("addLanguage")}
      </Button>
    </div>
  );
}
