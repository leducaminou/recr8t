"use client";

import { useTranslations } from "next-intl";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toggle } from "@/components/ui/toggle";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { CustomData } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function CustomSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.custom");
  const { data: form, update } = useSectionForm<CustomData>(sectionType, instanceIndex, data as CustomData);

  const editor = useEditor({
    extensions: [StarterKit],
    content: form.content,
    onUpdate: ({ editor }) => update({ content: editor.getHTML() }),
    editorProps: {
      attributes: { class: "prose prose-sm max-w-none focus:outline-none min-h-[100px] px-3 py-2 text-sm" },
    },
  });

  return (
    <div className="space-y-3 pt-3">
      <div className="space-y-1">
        <Label className="text-xs">{t("title")}</Label>
        <Input value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder={t("titlePlaceholder")} className="h-8 text-sm" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("content")}</Label>
        {editor && (
          <div className="flex items-center gap-0.5 rounded-md border bg-muted/50 p-1 mb-1">
            <Toggle size="sm" pressed={editor.isActive("bold")} onPressedChange={() => editor.chain().focus().toggleBold().run()}><Bold className="h-3.5 w-3.5" /></Toggle>
            <Toggle size="sm" pressed={editor.isActive("italic")} onPressedChange={() => editor.chain().focus().toggleItalic().run()}><Italic className="h-3.5 w-3.5" /></Toggle>
            <Toggle size="sm" pressed={editor.isActive("bulletList")} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}><List className="h-3.5 w-3.5" /></Toggle>
          </div>
        )}
        <div className="rounded-md border focus-within:ring-1 focus-within:ring-ring"><EditorContent editor={editor} /></div>
      </div>
    </div>
  );
}
