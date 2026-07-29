"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { useEffect } from "react";
import {
  Bold, Italic, UnderlineIcon, List, ListOrdered,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  className?: string;
  disabled?: boolean;
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded text-xs transition-colors ${
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      } disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  return (
    <div className="flex items-center gap-0.5 p-2 border-b border-border bg-muted/30 rounded-t-md">
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title="Gras"
      >
        <Bold size={14} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title="Italique"
      >
        <Italic size={14} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title="Souligner"
      >
        <UnderlineIcon size={14} />
      </ToolbarButton>

      <div className="w-px h-5 bg-border mx-1" />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title="Liste à puces"
      >
        <List size={14} />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title="Liste numérotée"
      >
        <ListOrdered size={14} />
      </ToolbarButton>
    </div>
  );
}

// Strip URLs and contact info from pasted content
const CONTACT_PATTERNS = [
  /https?:\/\/[^\s]+/gi,
  /www\.[^\s]+/gi,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi,
  /(\+?[\d\s\-().]{7,})/g,
  /whatsapp[^\s]*/gi,
];

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  minLength,
  maxLength,
  className = "",
  disabled = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const text = editor.getText();
      if (/<a\s/i.test(html) || CONTACT_PATTERNS.some((p) => p.test(text))) {
        editor.commands.unsetAllMarks();
      }
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[120px] px-3 py-2 text-sm text-foreground",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  const charCount = editor ? editor.getText().length : 0;

  return (
    <div className={`rounded-md border border-input bg-background ${disabled ? "opacity-60" : ""} ${className}`}>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      {(minLength !== undefined || maxLength !== undefined) && (
        <div className={`flex items-center justify-between px-3 py-1.5 border-t border-border text-xs ${
          maxLength && charCount > maxLength ? "text-destructive" : "text-muted-foreground"
        }`}>
          <span>
            {minLength !== undefined && charCount < minLength && (
              <span className="text-destructive">Min {minLength} caractères</span>
            )}
          </span>
          <span>
            {charCount}
            {maxLength !== undefined && ` / ${maxLength}`}
          </span>
        </div>
      )}
    </div>
  );
}
