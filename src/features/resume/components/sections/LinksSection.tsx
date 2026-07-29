"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { LinksData, LinkItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function LinksSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.links");
  const { data: form, update } = useSectionForm<LinksData>(sectionType, instanceIndex, data as LinksData);
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), label: "", url: "" }] }));
  const upd = (id: string, p: Partial<LinkItem>) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === id ? { ...i, ...p } : i) }));
  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <Input value={item.label} onChange={(e) => upd(item.id, { label: e.target.value })} placeholder={t("label")} className="h-8 text-sm w-28 shrink-0" />
          <Input value={item.url} onChange={(e) => upd(item.id, { url: e.target.value })} placeholder="https://..." className="h-8 text-sm flex-1" />
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addLink")}</Button>
    </div>
  );
}
