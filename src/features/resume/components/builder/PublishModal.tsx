"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { publishResume } from "../../actions/resume.actions";
import type { ReadinessResult } from "../../lib/resume-engine";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resumeVersionId: string;
  readiness: ReadinessResult;
}

export function PublishModal({ open, onOpenChange, resumeVersionId, readiness }: Props) {
  const t = useTranslations("builder");
  const [isPublishing, setIsPublishing] = useState(false);

  const canPublish = readiness.status !== "INCOMPLETE";

  const handlePublish = async () => {
    setIsPublishing(true);
    const result = await publishResume(resumeVersionId);
    setIsPublishing(false);
    if (result.success) {
      toast.success(t("publish.success"));
      onOpenChange(false);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("publish.title")}</DialogTitle>
          <DialogDescription>{t("publish.description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className={cn(
            "flex items-center gap-3 rounded-lg border p-3",
            canPublish ? "border-emerald-500/30 bg-emerald-500/5" : "border-destructive/30 bg-destructive/5"
          )}>
            {canPublish
              ? <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              : <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
            }
            <div>
              <p className="text-sm font-medium">
                {canPublish ? t("publish.ready") : t("publish.incomplete")}
              </p>
              {!canPublish && readiness.missingSections.length > 0 && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t("publish.missingSections")}: {readiness.missingSections.join(", ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all", {
                  "bg-destructive": readiness.status === "INCOMPLETE",
                  "bg-amber-500": readiness.status === "PUBLISHABLE",
                  "bg-emerald-500": readiness.status === "COMPLETE",
                })}
                style={{ width: `${readiness.score}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground w-8 text-right">{readiness.score}%</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("publish.cancel")}
          </Button>
          <Button
            onClick={handlePublish}
            disabled={!canPublish || isPublishing}
          >
            {isPublishing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("publish.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
