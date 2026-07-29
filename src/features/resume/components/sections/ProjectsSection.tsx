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
import type { ProjectsData, ProjectItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";

function ProjectItemForm({ item, onChange, onDelete }: { item: ProjectItem; onChange: (p: Partial<ProjectItem>) => void; onDelete: () => void }) {
  const t = useTranslations("builder.projects");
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
          <div className="space-y-1"><Label className="text-xs">{t("description")}</Label><Textarea value={item.description} onChange={(e) => onChange({ description: e.target.value })} rows={3} className="text-sm resize-none" /></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("url")}</Label><Input value={item.url} onChange={(e) => onChange({ url: e.target.value })} placeholder="https://..." className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("repoUrl")}</Label><Input value={item.repoUrl} onChange={(e) => onChange({ repoUrl: e.target.value })} placeholder="https://github.com/..." className="h-8 text-sm" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">{t("startDate")}</Label><Input type="month" value={item.startDate} onChange={(e) => onChange({ startDate: e.target.value })} className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">{t("endDate")}</Label><Input type="month" value={item.endDate} onChange={(e) => onChange({ endDate: e.target.value })} disabled={item.isCurrent} className="h-8 text-sm" /></div>
          </div>
          <div className="flex items-center gap-2"><Checkbox id={`cur-${item.id}`} checked={item.isCurrent} onCheckedChange={(v) => onChange({ isCurrent: Boolean(v) })} /><Label htmlFor={`cur-${item.id}`} className="text-xs cursor-pointer">{t("inProgress")}</Label></div>
          <div className="space-y-1"><Label className="text-xs">{t("technologies")}</Label><Input value={item.technologies.join(", ")} onChange={(e) => onChange({ technologies: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="React, TypeScript, ..." className="h-8 text-sm" /></div>
        </div>
      )}
    </div>
  );
}

export function ProjectsSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.projects");
  const { data: form, update } = useSectionForm<ProjectsData>(sectionType, instanceIndex, data as ProjectsData);
  const addItem = () => update((prev) => ({ ...prev, items: [...prev.items, { id: uuidv4(), name: "", description: "", url: "", repoUrl: "", technologies: [], startDate: "", endDate: "", isCurrent: false }] }));
  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <ProjectItemForm key={item.id} item={item}
          onChange={(p) => update((prev) => ({ ...prev, items: prev.items.map((i) => i.id === item.id ? { ...i, ...p } : i) }))}
          onDelete={() => update((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== item.id) }))} />
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}><Plus className="h-3.5 w-3.5 mr-1.5" />{t("addItem")}</Button>
    </div>
  );
}
