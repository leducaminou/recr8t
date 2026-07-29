"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { AchievementsData, AchievementItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function AchievementsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.achievements");
  const { data: form, update } = useSectionForm<AchievementsData>(sectionType, instanceIndex, data as AchievementsData);
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), title: "", description: "", date: "", issuer: "" }] }));
  return (
    <div className="space-y-3 pt-3">
      {form.items.map((item, idx) => (
        <div key={item.id} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">#{idx + 1}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
          <div className="space-y-1"><Label className="text-xs">{t("title")}</Label><Input value={item.title} onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, title: e.target.value } : i) }))} className="h-8 text-sm" /></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("date")}</Label><Input type="month" value={item.date} onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, date: e.target.value } : i) }))} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("issuer")}</Label><Input value={item.issuer} onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, issuer: e.target.value } : i) }))} className="h-8 text-sm" /></div>
          </div>
          <div className="space-y-1"><Label className="text-xs">{t("description")}</Label><Textarea value={item.description} onChange={(e) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, description: e.target.value } : i) }))} rows={2} className="text-sm resize-none" /></div>
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
