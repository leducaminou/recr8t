"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { VolunteeringData, VolunteeringItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function VolunteeringSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.volunteering");
  const { data: form, update } = useSectionForm<VolunteeringData>(sectionType, instanceIndex, data as VolunteeringData);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setExpanded((p) => ({ ...p, [id]: !p[id] }));
  const upd = (id: string, p: Partial<VolunteeringItem>) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === id ? { ...i, ...p } : i) }));
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), organization: "", role: "", location: "", startDate: "", endDate: "", isCurrent: false, description: "" }] }));
  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <div key={item.id} className="rounded-md border bg-card">
          <div className="flex items-center gap-2 p-2.5">
            <button className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium truncate" onClick={() => toggle(item.id)}>
              {expanded[item.id] ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{item.organization || t("newItem")}</span>
            </button>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
          {expanded[item.id] && (
            <div className="space-y-3 border-t p-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1"><Label className="text-xs">{t("organization")}</Label><Input value={item.organization} onChange={(e) => upd(item.id, { organization: e.target.value })} className="h-8 text-sm" /></div>
                <div className="space-y-1"><Label className="text-xs">{t("role")}</Label><Input value={item.role} onChange={(e) => upd(item.id, { role: e.target.value })} className="h-8 text-sm" /></div>
              </div>
              <div className="space-y-1"><Label className="text-xs">{t("location")}</Label><Input value={item.location} onChange={(e) => upd(item.id, { location: e.target.value })} className="h-8 text-sm" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1"><Label className="text-xs">{t("startDate")}</Label><Input type="month" value={item.startDate} onChange={(e) => upd(item.id, { startDate: e.target.value })} className="h-8 text-sm" /></div>
                <div className="space-y-1"><Label className="text-xs">{t("endDate")}</Label><Input type="month" value={item.endDate} onChange={(e) => upd(item.id, { endDate: e.target.value })} disabled={item.isCurrent} className="h-8 text-sm" /></div>
              </div>
              <div className="flex items-center gap-2"><Checkbox id={`cur-${item.id}`} checked={item.isCurrent} onCheckedChange={(v) => upd(item.id, { isCurrent: Boolean(v) })} /><Label htmlFor={`cur-${item.id}`} className="text-xs cursor-pointer">{t("ongoing")}</Label></div>
              <div className="space-y-1"><Label className="text-xs">{t("description")}</Label><Textarea value={item.description} onChange={(e) => upd(item.id, { description: e.target.value })} rows={2} className="text-sm resize-none" /></div>
            </div>
          )}
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
