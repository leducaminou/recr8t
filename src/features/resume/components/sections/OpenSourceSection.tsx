"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { OpenSourceData, OpenSourceItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function OpenSourceSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.openSource");
  const { data: form, update } = useSectionForm<OpenSourceData>(sectionType, instanceIndex, data as OpenSourceData);
  const upd = (id: string, p: Partial<OpenSourceItem>) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === id ? { ...i, ...p } : i) }));
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), project: "", role: "", url: "", description: "", technologies: [] }] }));
  return (
    <div className="space-y-3 pt-3">
      {form.items.map((item, idx) => (
        <div key={item.id} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">#{idx + 1}</span><Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("project")}</Label><Input value={item.project} onChange={(e) => upd(item.id, { project: e.target.value })} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("role")}</Label><Input value={item.role} onChange={(e) => upd(item.id, { role: e.target.value })} className="h-8 text-sm" /></div>
          </div>
          <div className="space-y-1"><Label className="text-xs">{t("url")}</Label><Input value={item.url} onChange={(e) => upd(item.id, { url: e.target.value })} className="h-8 text-sm" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("description")}</Label><Textarea value={item.description} onChange={(e) => upd(item.id, { description: e.target.value })} rows={2} className="text-sm resize-none" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("technologies")}</Label><Input value={item.technologies.join(", ")} onChange={(e) => upd(item.id, { technologies: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className="h-8 text-sm" /></div>
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
