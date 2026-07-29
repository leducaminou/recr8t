"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { SkillsData, SkillItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

const LEVELS = ["beginner", "intermediate", "advanced", "expert"] as const;

export function SkillsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.skills");
  const { data: form, update } = useSectionForm<SkillsData>(sectionType, instanceIndex, data as SkillsData);

  const addItem = () => {
    const newItem: SkillItem = { id: uuidv4(), name: "", level: "intermediate", category: "" };
    update((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateItem = (id: string, patch: Partial<SkillItem>) => {
    update((prev) => ({ ...prev, items: prev.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  };

  const deleteItem = (id: string) => {
    update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== id) }));
  };

  return (
    <div className="space-y-3 pt-3">
      <div className="space-y-2">
        {form.items.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <Input
              value={item.name}
              onChange={(e) => updateItem(item.id, { name: e.target.value })}
              placeholder={t("skillName")}
              className="h-8 text-sm flex-1"
            />
            <Select value={item.level} onValueChange={(v) => updateItem(item.id, { level: v as SkillItem["level"] })}>
              <SelectTrigger className="h-8 text-sm w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>{t(`levels.${l}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => deleteItem(item.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}>
        <Plus className="h-3.5 w-3.5 mr-1.5" />{t("addSkill")}
      </Button>
    </div>
  );
}
