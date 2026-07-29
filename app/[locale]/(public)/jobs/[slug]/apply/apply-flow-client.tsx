"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import {
  Building2, MapPin, Briefcase, Monitor, ChevronRight,
  FileText, CheckCircle2, Loader2, ArrowLeft, Send,
  AlertCircle, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";

interface Question {
  id: string;
  text: string;
  type: "TEXT" | "YES_NO" | "MULTIPLE_CHOICE";
  options: string[] | null;
  isRequired: boolean;
  order: number;
}

interface ResumeVersionInfo {
  id: string;
  label: string;
  isDefault: boolean;
  versionNumber: number;
}

interface JobInfo {
  id: string;
  title: string;
  slug: string;
  companyName: string;
  companyLogo: string | null;
  companySlug: string;
  contractType: string;
  location: string;
  isRemote: boolean;
  questions: Question[];
}

interface Props {
  job: JobInfo;
  resumeVersions: ResumeVersionInfo[];
  defaultResumeId: string | null;
}

type Step = "cv" | "questions" | "confirm";

export function ApplyFlowClient({ job, resumeVersions, defaultResumeId }: Props) {
  const t = useTranslations("jobs.apply");
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const hasQuestions = job.questions.length > 0;
  const steps: Step[] = hasQuestions ? ["cv", "questions", "confirm"] : ["cv", "confirm"];

  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = steps[stepIndex];

  const [selectedResumeId, setSelectedResumeId] = useState(defaultResumeId ?? resumeVersions[0]?.id ?? "");
  const [answers, setAnswers] = useState<Record<string, string | string[]>>(
    Object.fromEntries(job.questions.map((q) => [q.id, q.type === "MULTIPLE_CHOICE" ? [] : ""]))
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function setAnswer(qId: string, value: string | string[]) {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    if (errors[qId]) setErrors((prev) => { const n = { ...prev }; delete n[qId]; return n; });
  }

  function toggleMultiChoice(qId: string, option: string) {
    const current = (answers[qId] as string[]) ?? [];
    const next = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    setAnswer(qId, next);
  }

  function validateCurrentStep(): boolean {
    if (currentStep === "cv") {
      if (!selectedResumeId) {
        toast.error(t("cv.error"));
        return false;
      }
      return true;
    }

    if (currentStep === "questions") {
      const newErrors: Record<string, string> = {};
      for (const q of job.questions) {
        if (!q.isRequired) continue;
        const val = answers[q.id];
        if (!val || (Array.isArray(val) && val.length === 0) || val === "") {
          newErrors[q.id] = t("questions.required");
        }
      }
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }

    return true;
  }

  function goNext() {
    if (!validateCurrentStep()) return;
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function handleSubmit() {
    if (!validateCurrentStep()) return;

    startTransition(async () => {
      try {
        const payload = {
          jobId: job.id,
          resumeVersionId: selectedResumeId,
          answers: job.questions.map((q) => {
            const val = answers[q.id];
            return {
              questionId: q.id,
              answer: Array.isArray(val) ? val.join(", ") : (val as string),
            };
          }),
        };

        const res = await fetch("/api/candidate/apply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json() as { applicationId?: string; error?: string };

        if (!res.ok) {
          toast.error(data.error ?? t("errorGeneric"));
          return;
        }

        toast.success(t("success"));
        router.push(`/${locale}/candidate/applications/${data.applicationId ?? ""}`);
      } catch {
        toast.error(t("errorNetwork"));
      }
    });
  }

  const selectedResume = resumeVersions.find((rv) => rv.id === selectedResumeId);

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Back link */}
        <Link
          href={`/${locale}/jobs/${job.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft size={14} /> {t("backToOffer")}
        </Link>

        {/* Job summary */}
        <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card mb-6">
          <div className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center overflow-hidden shrink-0">
            {job.companyLogo ? (
              <Image src={job.companyLogo} alt={job.companyName} width={40} height={40} className="object-contain" />
            ) : (
              <Building2 size={16} className="text-muted-foreground" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{job.title}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap mt-0.5">
              <span>{job.companyName}</span>
              <span className="flex items-center gap-1"><Briefcase size={10} />{job.contractType}</span>
              <span className="flex items-center gap-1"><MapPin size={10} />{job.location}</span>
              {job.isRemote && <span className="flex items-center gap-1 text-accent"><Monitor size={10} /> Remote</span>}
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-0 mb-8">
          {steps.map((step, i) => {
            const isDone = i < stepIndex;
            const isCurrent = i === stepIndex;
            return (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all",
                    isDone
                      ? "bg-accent border-accent text-white"
                      : isCurrent
                        ? "border-accent text-accent bg-background"
                        : "border-border text-muted-foreground bg-background"
                  )}>
                    {isDone ? <CheckCircle2 size={16} /> : i + 1}
                  </div>
                  <p className={cn(
                    "text-[11px] mt-1 text-center whitespace-nowrap",
                    isCurrent ? "text-accent font-medium" : "text-muted-foreground"
                  )}>
                    {t(`steps.${step}` as Parameters<typeof t>[0])}
                  </p>
                </div>
                {i < steps.length - 1 && (
                  <div className={cn("flex-1 h-0.5 mt-[-12px] mx-2 transition-colors", isDone ? "bg-accent" : "bg-border")} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="rounded-xl border border-border bg-card">

          {/* ── Step: CV ── */}
          {currentStep === "cv" && (
            <div className="p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">{t("cv.title")}</h2>
              <p className="text-sm text-muted-foreground mb-5">{t("cv.description")}</p>

              {resumeVersions.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-border rounded-lg">
                  <FileText size={28} className="text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-foreground font-medium mb-1">{t("cv.noCv")}</p>
                  <p className="text-xs text-muted-foreground mb-4">{t("cv.noCvDesc")}</p>
                  <Link href={`/${locale}/candidate/resume`} className="text-xs text-accent hover:underline">
                    {t("cv.createCv")}
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {resumeVersions.map((rv) => (
                    <button
                      key={rv.id}
                      onClick={() => setSelectedResumeId(rv.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-lg border text-left transition-all",
                        selectedResumeId === rv.id
                          ? "border-accent bg-accent/5"
                          : "border-border hover:border-accent/40 bg-card"
                      )}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                        selectedResumeId === rv.id ? "border-accent bg-accent" : "border-border"
                      )}>
                        {selectedResumeId === rv.id && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <FileText size={14} className="text-muted-foreground shrink-0" />
                          <span className="text-sm font-medium text-foreground truncate">{rv.label}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-medium shrink-0">
                            v{rv.versionNumber}
                          </span>
                          {rv.isDefault && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-semibold shrink-0">
                              {t("cv.defaultBadge")}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Step: Questions ── */}
          {currentStep === "questions" && (
            <div className="p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">{t("questions.title")}</h2>
              <p className="text-sm text-muted-foreground mb-5 flex items-center gap-1.5">
                <AlertCircle size={13} />
                {job.questions.filter((q) => q.isRequired).length > 0
                  ? t("questions.requiredCount", { count: job.questions.filter((q) => q.isRequired).length })
                  : t("questions.allOptional")}
              </p>

              <div className="space-y-6">
                {job.questions.map((q, i) => (
                  <div key={q.id}>
                    <Label className="block text-sm font-medium text-foreground mb-2">
                      <span className="text-muted-foreground mr-1.5">{i + 1}.</span>
                      {q.text}
                      {q.isRequired && <span className="text-destructive ml-1">*</span>}
                    </Label>

                    {q.type === "TEXT" && (
                      <Textarea
                        value={(answers[q.id] as string) ?? ""}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        placeholder={t("questions.placeholder")}
                        rows={3}
                        className={cn(
                          "resize-none text-sm",
                          errors[q.id] ? "border-destructive focus-visible:ring-destructive" : ""
                        )}
                      />
                    )}

                    {q.type === "YES_NO" && (
                      <RadioGroup
                        value={(answers[q.id] as string) ?? ""}
                        onValueChange={(v) => setAnswer(q.id, v)}
                        className="flex gap-4"
                      >
                        {([t("confirm.yes"), t("confirm.no")] as string[]).map((option) => (
                          <div key={option} className="flex items-center gap-2">
                            <RadioGroupItem
                              value={option}
                              id={`${q.id}-${option}`}
                              className={errors[q.id] ? "border-destructive" : ""}
                            />
                            <Label htmlFor={`${q.id}-${option}`} className="text-sm cursor-pointer">{option}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}

                    {q.type === "MULTIPLE_CHOICE" && q.options && (
                      <div className="space-y-2">
                        {q.options.map((option) => {
                          const checked = ((answers[q.id] as string[]) ?? []).includes(option);
                          return (
                            <div key={option} className="flex items-center gap-2.5">
                              <Checkbox
                                id={`${q.id}-${option}`}
                                checked={checked}
                                onCheckedChange={() => toggleMultiChoice(q.id, option)}
                                className={errors[q.id] ? "border-destructive" : ""}
                              />
                              <Label htmlFor={`${q.id}-${option}`} className="text-sm cursor-pointer font-normal">
                                {option}
                              </Label>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {errors[q.id] && (
                      <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
                        <AlertCircle size={11} /> {errors[q.id]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step: Confirm ── */}
          {currentStep === "confirm" && (
            <div className="p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">{t("confirm.title")}</h2>
              <p className="text-sm text-muted-foreground mb-5">{t("confirm.description")}</p>

              <div className="space-y-4">
                <div className="p-4 rounded-lg border border-border bg-muted/30">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    {t("confirm.selectedCv")}
                  </p>
                  <div className="flex items-center gap-2">
                    <FileText size={14} className="text-accent shrink-0" />
                    <span className="text-sm font-medium text-foreground">{selectedResume?.label}</span>
                    {selectedResume && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                        v{selectedResume.versionNumber}
                      </span>
                    )}
                  </div>
                </div>

                {job.questions.length > 0 && (
                  <div className="p-4 rounded-lg border border-border bg-muted/30">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      {t("confirm.answers", {
                        answered: job.questions.filter((q) => {
                          const val = answers[q.id];
                          return val && (Array.isArray(val) ? val.length > 0 : val !== "");
                        }).length,
                        total: job.questions.length,
                      })}
                    </p>
                    <div className="space-y-3">
                      {job.questions.map((q, i) => {
                        const val = answers[q.id];
                        const display = Array.isArray(val) ? val.join(", ") : val;
                        return (
                          <div key={q.id}>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">{i + 1}.</span> {q.text}
                            </p>
                            <p className={cn(
                              "text-sm mt-0.5",
                              display ? "text-foreground" : "text-muted-foreground italic"
                            )}>
                              {display || t("confirm.noAnswer")}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-accent/5 border border-accent/20">
                  <CheckCircle2 size={15} className="text-accent shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    {t("confirm.disclaimer", { company: job.companyName })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex items-center justify-between gap-3 p-5 border-t border-border">
            <Button
              variant="outline"
              onClick={stepIndex === 0 ? () => router.push(`/${locale}/jobs/${job.slug}`) : goBack}
              disabled={isPending}
              className="gap-2"
            >
              <ChevronLeft size={14} />
              {stepIndex === 0 ? t("actions.cancel") : t("actions.back")}
            </Button>

            {stepIndex < steps.length - 1 ? (
              <Button
                onClick={goNext}
                disabled={!selectedResumeId && currentStep === "cv"}
                className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2"
              >
                {t("actions.next")}
                <ChevronRight size={14} />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isPending}
                className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 min-w-[160px]"
              >
                {isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    {t("actions.submitting")}
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    {t("actions.submit")}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Progress indicator */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          {t("stepProgress", { current: stepIndex + 1, total: steps.length })}
        </p>
      </div>
    </div>
  );
}
