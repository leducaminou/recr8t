"use client";

import { useTranslations } from "next-intl";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { SummaryData } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function SummarySection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.summary");
  const { data: form, update } = useSectionForm<SummaryData>(
    sectionType,
    instanceIndex,
    data as SummaryData
  );

  const editor = useEditor({
    extensions: [StarterKit],
    content: form.content,
    onUpdate: ({ editor }) => update({ content: editor.getHTML() }),
    editorProps: {
      attributes: { class: "prose prose-sm max-w-none focus:outline-none min-h-[120px] px-3 py-2 text-sm" },
    },
  });

  return (
    <div className="space-y-2 pt-3">
      {editor && (
        <div className="flex items-center gap-0.5 rounded-md border bg-muted/50 p-1">
          <Toggle
            size="sm"
            pressed={editor.isActive("bold")}
            onPressedChange={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="h-3.5 w-3.5" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={editor.isActive("italic")}
            onPressedChange={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-3.5 w-3.5" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={editor.isActive("bulletList")}
            onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="h-3.5 w-3.5" />
          </Toggle>
          <Toggle
            size="sm"
            pressed={editor.isActive("orderedList")}
            onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </Toggle>
        </div>
      )}
      <div className="rounded-md border focus-within:ring-1 focus-within:ring-ring">
        <EditorContent editor={editor} />
      </div>
      <p className="text-[10px] text-muted-foreground text-right">
        {form.content.replace(/<[^>]+>/g, "").length} / 300 {t("charRecommended")}
      </p>
    </div>
  );
}
