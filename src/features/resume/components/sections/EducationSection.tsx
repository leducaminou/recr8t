"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronRight } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { EducationData, EducationItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

function EducationItemForm({ item, onChange, onDelete }: { item: EducationItem; onChange: (patch: Partial<EducationItem>) => void; onDelete: () => void }) {
  const t = useTranslations("builder.education");
  const [expanded, setExpanded] = useState(true);
  const title = item.institution || item.degree ? `${item.degree || ""}${item.degree && item.institution ? " · " : ""}${item.institution || ""}` : t("newItem");

  return (
    <div className="rounded-md border bg-card">
      <div className="flex items-center gap-2 p-2.5">
        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab shrink-0" />
        <button className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium truncate" onClick={() => setExpanded((v) => !v)}>
          {expanded ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{title}</span>
        </button>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
      {expanded && (
        <div className="space-y-3 border-t p-3">
          <div className="space-y-1">
            <Label className="text-xs">{t("institution")}</Label>
            <Input value={item.institution} onChange={(e) => onChange({ institution: e.target.value })} className="h-8 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">{t("degree")}</Label>
              <Input value={item.degree} onChange={(e) => onChange({ degree: e.target.value })} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{t("field")}</Label>
              <Input value={item.field} onChange={(e) => onChange({ field: e.target.value })} className="h-8 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">{t("startDate")}</Label>
              <Input type="month" value={item.startDate} onChange={(e) => onChange({ startDate: e.target.value })} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{t("endDate")}</Label>
              <Input type="month" value={item.endDate} onChange={(e) => onChange({ endDate: e.target.value })} disabled={item.isCurrent} className="h-8 text-sm" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id={`current-${item.id}`} checked={item.isCurrent} onCheckedChange={(v) => onChange({ isCurrent: Boolean(v) })} />
            <Label htmlFor={`current-${item.id}`} className="text-xs cursor-pointer">{t("ongoing")}</Label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">{t("location")}</Label>
              <Input value={item.location} onChange={(e) => onChange({ location: e.target.value })} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{t("grade")}</Label>
              <Input value={item.grade} onChange={(e) => onChange({ grade: e.target.value })} className="h-8 text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">{t("description")}</Label>
            <Textarea value={item.description} onChange={(e) => onChange({ description: e.target.value })} rows={3} className="text-sm resize-none" />
          </div>
        </div>
      )}
    </div>
  );
}

export function EducationSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.education");
  const { data: form, update } = useSectionForm<EducationData>(sectionType, instanceIndex, data as EducationData);

  const addItem = () => {
    const newItem: EducationItem = { id: uuidv4(), institution: "", degree: "", field: "", location: "", startDate: "", endDate: "", isCurrent: false, description: "", grade: "" };
    update((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <EducationItemForm
          key={item.id}
          item={item}
          onChange={(patch) => update((prev) => ({ ...prev, items: prev.items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)) }))}
          onDelete={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))}
        />
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}>
        <Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}
      </Button>
    </div>
  );
}
