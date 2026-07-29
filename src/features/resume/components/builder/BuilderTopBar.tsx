"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { ChevronLeft, Download, Eye, MoreHorizontal, Copy, Archive, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBuilderContext } from "./BuilderContext";
import { BuilderAutoSaveIndicator } from "./BuilderAutoSaveIndicator";
import { ReadinessIndicator } from "./ReadinessIndicator";
import { PublishModal } from "./PublishModal";
import { createNewVersion, archiveResume, setDefaultResume } from "../../actions/resume.actions";
import { useRouter } from "next/navigation";

interface Props {
  onPreviewToggle: () => void;
  isPreviewVisible: boolean;
}

export function BuilderTopBar({ onPreviewToggle, isPreviewVisible }: Props) {
  const t = useTranslations("builder");
  const locale = useLocale();
  const router = useRouter();
  const { state } = useBuilderContext();
  const [publishOpen, setPublishOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDuplicate = async () => {
    setIsLoading(true);
    const result = await createNewVersion(state.resume.id);
    setIsLoading(false);
    if (result.success) {
      toast.success(t("actions.duplicated"));
      router.push(`/${locale}/candidate/resume/${result.data.id}/edit`);
    } else {
      toast.error(result.error);
    }
  };

  const handleArchive = async () => {
    setIsLoading(true);
    const result = await archiveResume(state.resume.id);
    setIsLoading(false);
    if (result.success) {
      toast.success(t("actions.archived"));
      router.push(`/${locale}/candidate/resume`);
    } else {
      toast.error(result.error);
    }
  };

  const handleSetDefault = async () => {
    setIsLoading(true);
    const result = await setDefaultResume(state.resume.id);
    setIsLoading(false);
    if (result.success) {
      toast.success(t("actions.setDefault"));
    } else {
      toast.error(result.error);
    }
  };

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b bg-background/95 backdrop-blur px-4 z-20">
        {/* Left */}
        <div className="flex items-center gap-3">
          <Link
            href={`/${locale}/candidate/resume`}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("topBar.back")}
          </Link>
          <div className="h-4 w-px bg-border" />
          <span className="text-sm font-medium truncate max-w-[200px]">
            {state.resume.label ?? t("topBar.untitled")}
          </span>
          <ReadinessIndicator readiness={state.readiness} />
        </div>

        {/* Center — autosave */}
        <BuilderAutoSaveIndicator status={state.saveStatus} error={state.saveError} />

        {/* Right */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="hidden md:flex"
            onClick={onPreviewToggle}
          >
            <Eye className="h-4 w-4 mr-1.5" />
            {isPreviewVisible ? t("topBar.hidePreview") : t("topBar.showPreview")}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            asChild
          >
            <Link href={`/api/resume/${state.resume.id}/pdf`} target="_blank">
              <Download className="h-4 w-4" />
            </Link>
          </Button>

          {state.resume.status !== "PUBLISHED" && (
            <Button size="sm" onClick={() => setPublishOpen(true)}>
              {t("topBar.publish")}
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" disabled={isLoading}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleSetDefault}>
                <Star className="h-4 w-4 mr-2" />
                {t("actions.setDefault")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDuplicate}>
                <Copy className="h-4 w-4 mr-2" />
                {t("actions.duplicate")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleArchive}
                className="text-destructive focus:text-destructive"
              >
                <Archive className="h-4 w-4 mr-2" />
                {t("actions.archive")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <PublishModal
        open={publishOpen}
        onOpenChange={setPublishOpen}
        resumeVersionId={state.resume.id}
        readiness={state.readiness}
      />
    </>
  );
}
