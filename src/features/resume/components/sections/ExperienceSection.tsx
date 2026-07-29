"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronRight } from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { ExperienceData, ExperienceItem } from "../../types/section-data";
import type { SectionFormProps } from "./index";
import { cn } from "@/lib/utils";

function ExperienceItemForm({
  item,
  onChange,
  onDelete,
}: {
  item: ExperienceItem;
  onChange: (patch: Partial<ExperienceItem>) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("builder.experience");
  const [expanded, setExpanded] = useState(true);

  const editor = useEditor({
    extensions: [StarterKit],
    content: item.description,
    onUpdate: ({ editor }) => onChange({ description: editor.getHTML() }),
    editorProps: {
      attributes: { class: "prose prose-sm max-w-none focus:outline-none min-h-[80px] px-3 py-2 text-sm" },
    },
  });

  const title = item.position || item.company
    ? `${item.position}${item.position && item.company ? " · " : ""}${item.company}`
    : t("newItem");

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
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">{t("company")}</Label>
              <Input value={item.company} onChange={(e) => onChange({ company: e.target.value })} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{t("position")}</Label>
              <Input value={item.position} onChange={(e) => onChange({ position: e.target.value })} className="h-8 text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">{t("location")}</Label>
            <Input value={item.location} onChange={(e) => onChange({ location: e.target.value })} placeholder="Paris, France" className="h-8 text-sm" />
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
            <Checkbox
              id={`current-${item.id}`}
              checked={item.isCurrent}
              onCheckedChange={(v) => onChange({ isCurrent: Boolean(v), endDate: v ? "" : item.endDate })}
            />
            <Label htmlFor={`current-${item.id}`} className="text-xs cursor-pointer">{t("currentlyWorking")}</Label>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">{t("description")}</Label>
            <div className="rounded-md border focus-within:ring-1 focus-within:ring-ring">
              <EditorContent editor={editor} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExperienceSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.experience");
  const { data: form, update } = useSectionForm<ExperienceData>(sectionType, instanceIndex, data as ExperienceData);

  const addItem = () => {
    const newItem: ExperienceItem = {
      id: uuidv4(),
      company: "",
      position: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
    };
    update((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    update((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteItem = (id: string) => {
    update((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }));
  };

  return (
    <div className="space-y-2 pt-3">
      {form.items.map((item) => (
        <ExperienceItemForm
          key={item.id}
          item={item}
          onChange={(patch) => updateItem(item.id, patch)}
          onDelete={() => deleteItem(item.id)}
        />
      ))}
      <Button variant="outline" size="sm" className="w-full" onClick={addItem}>
        <Plus className="h-3.5 w-3.5 mr-1.5" />
        {t("addItem")}
      </Button>
    </div>
  );
}
