"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  GripVertical,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";
import { useSortable, CSS } from "../../hooks/useSectionDrag";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useBuilderContext } from "./BuilderContext";
import type { SectionType } from "../../types/section-data";

interface Props {
  sectionId: string;
  sectionType: SectionType;
  title: string;
  isVisible: boolean;
  isDeletable: boolean;
  isActive: boolean;
  children: React.ReactNode;
}

export function SectionCard({
  sectionId,
  sectionType,
  title,
  isVisible,
  isDeletable,
  isActive,
  children,
}: Props) {
  const t = useTranslations("builder");
  const { toggleVisibility, removeSection, setActiveSection } = useBuilderContext();
  const [isExpanded, setIsExpanded] = useState(isActive);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sectionId,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const toggle = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    setActiveSection(next ? sectionId : null);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-lg border bg-card transition-all",
        isDragging && "opacity-50 shadow-xl ring-2 ring-primary/30",
        !isVisible && "opacity-60",
        isActive && "ring-2 ring-primary/20"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing touch-none"
          aria-label={t("section.drag")}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        {/* Expand toggle */}
        <button
          onClick={toggle}
          className="flex flex-1 items-center gap-2 text-left"
        >
          {isExpanded
            ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
            : <ChevronRight className="h-4 w-4 text-muted-foreground" />
          }
          <span className={cn("text-sm font-medium", !isVisible && "line-through text-muted-foreground")}>
            {title}
          </span>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => toggleVisibility(sectionId)}
            title={isVisible ? t("section.hide") : t("section.show")}
          >
            {isVisible
              ? <Eye className="h-3.5 w-3.5" />
              : <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
            }
          </Button>

          {isDeletable && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  title={t("section.delete")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t("section.deleteConfirmTitle")}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("section.deleteConfirmDesc", { section: title })}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("section.cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => removeSection(sectionId)}
                    className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  >
                    {t("section.deleteConfirm")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-0 border-t">
          {children}
        </div>
      )}
    </div>
  );
}
