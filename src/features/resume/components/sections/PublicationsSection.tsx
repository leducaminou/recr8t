"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { PublicationsData, PublicationItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function PublicationsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.publications");
  const { data: form, update } = useSectionForm<PublicationsData>(sectionType, instanceIndex, data as PublicationsData);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setExpanded((p) => ({ ...p, [id]: !p[id] }));
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), title: "", authors: "", journal: "", date: "", url: "", doi: "", description: "" }] }));
  const upd = (id: string, p: Partial<PublicationItem>) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === id ? { ...i, ...p } : i) }));
  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <div key={item.id} className="rounded-md border bg-card">
          <div className="flex items-center gap-2 p-2.5">
            <button className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium truncate" onClick={() => toggle(item.id)}>
              {expanded[item.id] ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{item.title || t("newItem")}</span>
            </button>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
          {expanded[item.id] && (
            <div className="space-y-3 border-t p-3">
              <div className="space-y-1"><Label className="text-xs">{t("title")}</Label><Input value={item.title} onChange={(e) => upd(item.id, { title: e.target.value })} className="h-8 text-sm" /></div>
              <div className="space-y-1"><Label className="text-xs">{t("authors")}</Label><Input value={item.authors} onChange={(e) => upd(item.id, { authors: e.target.value })} className="h-8 text-sm" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1"><Label className="text-xs">{t("journal")}</Label><Input value={item.journal} onChange={(e) => upd(item.id, { journal: e.target.value })} className="h-8 text-sm" /></div>
                <div className="space-y-1"><Label className="text-xs">{t("date")}</Label><Input type="month" value={item.date} onChange={(e) => upd(item.id, { date: e.target.value })} className="h-8 text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1"><Label className="text-xs">{t("url")}</Label><Input value={item.url} onChange={(e) => upd(item.id, { url: e.target.value })} className="h-8 text-sm" /></div>
                <div className="space-y-1"><Label className="text-xs">{t("doi")}</Label><Input value={item.doi} onChange={(e) => upd(item.id, { doi: e.target.value })} className="h-8 text-sm" /></div>
              </div>
              <div className="space-y-1"><Label className="text-xs">{t("description")}</Label><Textarea value={item.description} onChange={(e) => upd(item.id, { description: e.target.value })} rows={2} className="text-sm resize-none" /></div>
            </div>
          )}
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
