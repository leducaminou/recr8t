"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { CertificationsData, CertificationItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

function CertItemForm({ item, onChange, onDelete }: { item: CertificationItem; onChange: (p: Partial<CertificationItem>) => void; onDelete: () => void }) {
  const t = useTranslations("builder.certifications");
  const [exp, setExp] = useState(true);
  return (
    <div className="rounded-md border bg-card">
      <div className="flex items-center gap-2 p-2.5">
        <button className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium truncate" onClick={() => setExp((v) => !v)}>
          {exp ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{item.name || t("newItem")}</span>
        </button>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={onDelete}><Trash2 className="h-3.5 w-3.5" /></Button>
      </div>
      {exp && (
        <div className="space-y-3 border-t p-3">
          <div className="space-y-1"><Label className="text-xs">{t("name")}</Label><Input value={item.name} onChange={(e) => onChange({ name: e.target.value })} className="h-8 text-sm" /></div>
          <div className="space-y-1"><Label className="text-xs">{t("issuer")}</Label><Input value={item.issuer} onChange={(e) => onChange({ issuer: e.target.value })} className="h-8 text-sm" /></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("date")}</Label><Input type="month" value={item.date} onChange={(e) => onChange({ date: e.target.value })} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("expiryDate")}</Label><Input type="month" value={item.expiryDate} onChange={(e) => onChange({ expiryDate: e.target.value })} className="h-8 text-sm" /></div>
          </div>
          <div className="space-y-1"><Label className="text-xs">{t("url")}</Label><Input value={item.url} onChange={(e) => onChange({ url: e.target.value })} placeholder="https://..." className="h-8 text-sm" /></div>
        </div>
      )}
    </div>
  );
}

export function CertificationsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.certifications");
  const { data: form, update } = useSectionForm<CertificationsData>(sectionType, instanceIndex, data as CertificationsData);
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), name: "", issuer: "", date: "", expiryDate: "", credentialId: "", url: "" }] }));
  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <CertItemForm key={item.id} item={item}
          onChange={(p) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, ...p } : i) }))}
          onDelete={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))} />
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
