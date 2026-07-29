"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { ReferencesData, ReferenceItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function ReferencesSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.references");
  const { data: form, update } = useSectionForm<ReferencesData>(sectionType, instanceIndex, data as ReferencesData);
  const upd = (id: string, p: Partial<ReferenceItem>) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === id ? { ...i, ...p } : i) }));
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), name: "", position: "", company: "", email: "", phone: "", relationship: "" }] }));
  return (
    <div className="space-y-3 pt-3">
      <div className="space-y-1">
        <Label className="text-xs">{t("displayMode")}</Label>
        <Select value={form.displayMode} onValueChange={(v) => update((prev) => ({ ...prev, displayMode: v as ReferencesData["displayMode"] }))}>
          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="full">{t("displayFull")}</SelectItem>
            <SelectItem value="available_on_request">{t("displayOnRequest")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {form.displayMode === "full" && form.items.map((item, idx) => (
        <div key={item.id} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">#{idx + 1}</span><Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}><Trash2 className="h-3.5 w-3.5" /></Button></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("name")}</Label><Input value={item.name} onChange={(e) => upd(item.id, { name: e.target.value })} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("position")}</Label><Input value={item.position} onChange={(e) => upd(item.id, { position: e.target.value })} className="h-8 text-sm" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("company")}</Label><Input value={item.company} onChange={(e) => upd(item.id, { company: e.target.value })} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("email")}</Label><Input type="email" value={item.email} onChange={(e) => upd(item.id, { email: e.target.value })} className="h-8 text-sm" /></div>
          </div>
        </div>
      ))}
      {form.displayMode === "full" && <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>}
    </div>
  );
}
