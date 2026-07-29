"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { saveJobDraft, publishJob, type JobDraftInput } from "@/actions/jobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AutocompleteInput } from "@/components/ui/autocomplete-input";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { AlertCircle, ChevronRight, ChevronLeft, Plus, Trash2, GripVertical, Check, Briefcase, Loader2, MapPin } from "lucide-react";
import { sanitizeHtml } from "@/lib/sanitize-html";

type Template = {
  id: string;
  title: string;
  slug: string;
  description: string;
  suggestedSkills: string[];
};

type TaxonomyItem = { id: string; name: string; slug: string };

interface Props {
  templates: Template[];
  contractTypes: TaxonomyItem[];
  jobCategories: TaxonomyItem[];
  experienceLevels: TaxonomyItem[];
  educationLevels: TaxonomyItem[];
  countries: TaxonomyItem[];
}

type Question = {
  text: string;
  type: "TEXT" | "YES_NO" | "MULTIPLE_CHOICE";
  options: string[];
  order: number;
  isRequired: boolean;
};

const SUGGESTED_QUESTIONS = [
  "Are you immediately available?",
  "Do you accept professional travel?",
  "Are you proficient with office tools?",
  "Do you have experience in this sector?",
];

const STEP_LABELS = ["Template", "Content", "Questions", "Preview"];

// Character limits for job fields
const LIMITS = {
  title: { min: 5, max: 120 },
  description: { min: 100, max: 3000 },
  missions: { min: 50, max: 2000 },
  requirements: { min: 50, max: 2000 },
};

function CharCount({ value, min, max }: { value: string; min: number; max: number }) {
  const len = value.replace(/<[^>]*>/g, "").length;
  const over = len > max;
  const under = len < min;
  return (
    <div className={`flex justify-between text-xs mt-1 ${over ? "text-destructive" : "text-muted-foreground"}`}>
      <span>{under && len > 0 ? `Min ${min} characters` : ""}</span>
      <span className={over ? "text-destructive font-medium" : ""}>
        {len} / {max}
      </span>
    </div>
  );
}

export function JobWizardClient({ templates, contractTypes, jobCategories, experienceLevels, educationLevels, countries }: Props) {
  const router = useRouter();
  const locale = useLocale();
  const [, startTransition] = useTransition();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedJobId, setSavedJobId] = useState<string | null>(null);

  // Step 0 — template
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Step 1 — content
  const [form, setForm] = useState({
    title: "",
    description: "",
    missions: "",
    requirements: "",
    contractTypeId: "",
    jobCategoryId: "",
    experienceLevelId: "",
    educationLevelId: "",
    countryId: "",
    cityId: "",
    isRemote: false,
    salaryMin: "",
    salaryMax: "",
    salaryCurrency: "XAF",
    lang: "FR" as "FR" | "EN",
    skills: [] as { skillId: string; name: string; isRequired: boolean }[],
  });

  const [cities, setCities] = useState<TaxonomyItem[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  // Step 2 — questions
  const [questions, setQuestions] = useState<Question[]>([]);

  function applyTemplate(t: Template | null) {
    setSelectedTemplate(t);
    if (t) {
      setForm((f) => ({
        ...f,
        title: t.title,
        description: t.description,
        missions: "",
        requirements: "",
      }));
    }
  }

  async function loadCities(countryId: string) {
    if (!countryId) return;
    setLoadingCities(true);
    setCities([]);
    setForm((f) => ({ ...f, countryId, cityId: "" }));
    try {
      const res = await fetch(`/api/taxonomy/cities?countryId=${countryId}&limit=100`);
      const data = await res.json();
      setCities(data.data ?? []);
    } finally {
      setLoadingCities(false);
    }
  }

  function addQuestion(text?: string) {
    if (questions.length >= 5) return;
    setQuestions((qs) => [
      ...qs,
      { text: text ?? "", type: "TEXT", options: [], order: qs.length, isRequired: false },
    ]);
  }

  function removeQuestion(i: number) {
    setQuestions((qs) => qs.filter((_, idx) => idx !== i).map((q, idx) => ({ ...q, order: idx })));
  }

  function updateQuestion(i: number, patch: Partial<Question>) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }

  function addSkill(item: { id: string; name: string }) {
    if (form.skills.find((s) => s.skillId === item.id)) return;
    setForm((f) => ({ ...f, skills: [...f.skills, { skillId: item.id, name: item.name, isRequired: true }] }));
  }

  function removeSkill(skillId: string) {
    setForm((f) => ({ ...f, skills: f.skills.filter((s) => s.skillId !== skillId) }));
  }

  function getPlainText(html: string): string {
    return html.replace(/<[^>]*>/g, "").trim();
  }

  function buildPayload(): JobDraftInput {
    return {
      title: form.title,
      description: form.description,
      missions: form.missions,
      requirements: form.requirements,
      contractTypeId: form.contractTypeId,
      jobCategoryId: form.jobCategoryId,
      experienceLevelId: form.experienceLevelId,
      educationLevelId: form.educationLevelId || null,
      countryId: form.countryId,
      cityId: form.cityId || null,
      isRemote: form.isRemote,
      salaryMin: form.salaryMin ? parseInt(form.salaryMin) : null,
      salaryMax: form.salaryMax ? parseInt(form.salaryMax) : null,
      salaryCurrency: form.salaryCurrency,
      lang: form.lang,
      skills: form.skills.map((s) => ({ skillId: s.skillId, isRequired: s.isRequired })),
      questions: questions.map((q) => ({
        text: q.text,
        type: q.type,
        options: q.options.length > 0 ? q.options : null,
        order: q.order,
        isRequired: q.isRequired,
      })),
      templateId: selectedTemplate?.id ?? null,
    };
  }

  async function handleSaveDraft() {
    setLoading(true);
    setError(null);
    const result = await saveJobDraft(buildPayload(), savedJobId ?? undefined);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Error saving draft");
      return;
    }
    if (result.jobId) setSavedJobId(result.jobId);
  }

  async function handlePublish() {
    setLoading(true);
    setError(null);

    const saved = await saveJobDraft(buildPayload(), savedJobId ?? undefined);
    if (!saved.success || !saved.jobId) {
      setError(saved.error ?? "Save error");
      setLoading(false);
      return;
    }
    setSavedJobId(saved.jobId);

    const result = await publishJob(saved.jobId);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Publication error");
      return;
    }
    startTransition(() => router.push(`/${locale}/company/jobs`));
  }

  const canNext = () => {
    if (step === 1) {
      const titleLen = form.title.length;
      const descLen = getPlainText(form.description).length;
      const missionLen = getPlainText(form.missions).length;
      const reqLen = getPlainText(form.requirements).length;
      return (
        titleLen >= LIMITS.title.min &&
        titleLen <= LIMITS.title.max &&
        descLen >= LIMITS.description.min &&
        missionLen >= LIMITS.missions.min &&
        reqLen >= LIMITS.requirements.min &&
        form.contractTypeId &&
        form.jobCategoryId &&
        form.experienceLevelId &&
        form.countryId
      );
    }
    return true;
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-10">
        {STEP_LABELS.map((label, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-all ${
                  i < step
                    ? "bg-accent text-white"
                    : i === step
                    ? "bg-accent text-white ring-4 ring-accent/20"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i === step ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div className={`flex-1 h-px ${i < step ? "bg-accent" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 flex items-start gap-3 text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <div>{error}</div>
        </div>
      )}

      {/* ── STEP 0 — Template ── */}
      {step === 0 && (
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-1">Choose a template</h2>
          <p className="text-sm text-muted-foreground mb-6">Select a template to pre-fill your listing, or start from scratch.</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            <button
              onClick={() => applyTemplate(null)}
              className={`p-4 rounded-xl border text-left transition-all ${
                !selectedTemplate ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-border hover:border-accent/50"
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center mb-3">
                <Briefcase size={18} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Start from scratch</p>
            </button>

            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => applyTemplate(t)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedTemplate?.id === t.id ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-border hover:border-accent/50"
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                  <Briefcase size={18} className="text-accent" />
                </div>
                <p className="text-sm font-medium text-foreground leading-tight">{t.title}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 1 — Content ── */}
      {step === 1 && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-foreground mb-1">Job details</h2>

          <div>
            <Label htmlFor="title">
              Job title *{" "}
              <span className="text-xs text-muted-foreground font-normal">({LIMITS.title.min}–{LIMITS.title.max} characters)</span>
            </Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Senior Full Stack Developer"
              className="mt-1"
              maxLength={LIMITS.title.max}
            />
            <CharCount value={form.title} min={LIMITS.title.min} max={LIMITS.title.max} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Job category *</Label>
              <Select value={form.jobCategoryId} onValueChange={(v) => setForm((f) => ({ ...f, jobCategoryId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Choose..." /></SelectTrigger>
                <SelectContent>
                  {jobCategories.map((jc) => (
                    <SelectItem key={jc.id} value={jc.id}>{jc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Contract type *</Label>
              <Select value={form.contractTypeId} onValueChange={(v) => setForm((f) => ({ ...f, contractTypeId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Choose..." /></SelectTrigger>
                <SelectContent>
                  {contractTypes.map((ct) => (
                    <SelectItem key={ct.id} value={ct.id}>{ct.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Experience level *</Label>
              <Select value={form.experienceLevelId} onValueChange={(v) => setForm((f) => ({ ...f, experienceLevelId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Choose..." /></SelectTrigger>
                <SelectContent>
                  {experienceLevels.map((el) => (
                    <SelectItem key={el.id} value={el.id}>{el.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Education level</Label>
              <Select value={form.educationLevelId} onValueChange={(v) => setForm((f) => ({ ...f, educationLevelId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Optional..." /></SelectTrigger>
                <SelectContent>
                  {educationLevels.map((el) => (
                    <SelectItem key={el.id} value={el.id}>{el.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Country *</Label>
              <Select value={form.countryId} onValueChange={loadCities} disabled={loadingCities}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Choose..." /></SelectTrigger>
                <SelectContent>
                  {countries.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>City</Label>
              {loadingCities ? (
                <div className="mt-1 flex items-center gap-2 h-10 px-3 rounded-md border border-border text-sm text-muted-foreground">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Loading cities...</span>
                </div>
              ) : (
                <Select value={form.cityId} onValueChange={(v) => setForm((f) => ({ ...f, cityId: v }))} disabled={cities.length === 0}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder={form.countryId ? (cities.length === 0 ? "No cities available" : "Optional...") : "Select a country first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {form.countryId && !loadingCities && cities.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin size={11} />
                  {cities.length} cities available
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
            <Switch
              checked={form.isRemote}
              onCheckedChange={(v) => setForm((f) => ({ ...f, isRemote: v }))}
            />
            <Label className="cursor-pointer">Remote work possible</Label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Min salary</Label>
              <Input
                type="number"
                value={form.salaryMin}
                onChange={(e) => setForm((f) => ({ ...f, salaryMin: e.target.value }))}
                placeholder="Optional"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Max salary</Label>
              <Input
                type="number"
                value={form.salaryMax}
                onChange={(e) => setForm((f) => ({ ...f, salaryMax: e.target.value }))}
                placeholder="Optional"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Currency</Label>
              <Select value={form.salaryCurrency} onValueChange={(v) => setForm((f) => ({ ...f, salaryCurrency: v }))}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["XAF", "XOF", "NGN", "GHS", "EUR", "USD"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Job language</Label>
            <Select value={form.lang} onValueChange={(v) => setForm((f) => ({ ...f, lang: v as "FR" | "EN" }))}>
              <SelectTrigger className="mt-1 w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="FR">Français</SelectItem>
                <SelectItem value="EN">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">
              General description *{" "}
              <span className="text-xs text-muted-foreground font-normal">({LIMITS.description.min}–{LIMITS.description.max} characters)</span>
            </Label>
            <div className="mt-1">
              <RichTextEditor
                value={form.description}
                onChange={(v) => setForm((f) => ({ ...f, description: v }))}
                placeholder="Describe the role context, the company..."
                minLength={LIMITS.description.min}
                maxLength={LIMITS.description.max}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="missions">
              Missions / Responsibilities *{" "}
              <span className="text-xs text-muted-foreground font-normal">({LIMITS.missions.min}–{LIMITS.missions.max} characters)</span>
            </Label>
            <div className="mt-1">
              <RichTextEditor
                value={form.missions}
                onChange={(v) => setForm((f) => ({ ...f, missions: v }))}
                placeholder="- Develop and maintain applications...&#10;- Collaborate with the team..."
                minLength={LIMITS.missions.min}
                maxLength={LIMITS.missions.max}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="requirements">
              Requirements *{" "}
              <span className="text-xs text-muted-foreground font-normal">({LIMITS.requirements.min}–{LIMITS.requirements.max} characters)</span>
            </Label>
            <div className="mt-1">
              <RichTextEditor
                value={form.requirements}
                onChange={(v) => setForm((f) => ({ ...f, requirements: v }))}
                placeholder="- Bachelor's degree minimum...&#10;- 3 years of experience..."
                minLength={LIMITS.requirements.min}
                maxLength={LIMITS.requirements.max}
              />
            </div>
          </div>

          <div>
            <Label>Required skills</Label>
            <div className="mt-1">
              <AutocompleteInput
                resource="skills"
                placeholder="Search a skill..."
                onChange={(item) => item && addSkill(item)}
              />
            </div>
            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.skills.map((s) => (
                  <Badge key={s.skillId} variant="secondary" className="gap-1 pr-1">
                    {s.name}
                    <button onClick={() => removeSkill(s.skillId)} className="hover:text-destructive">
                      <Trash2 size={11} />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 2 — Questions ── */}
      {step === 2 && (
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-1">Questions for candidates</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Add up to 5 questions to better qualify candidates (optional).
          </p>

          {questions.length < 5 && (
            <div className="mb-5">
              <p className="text-xs font-medium text-muted-foreground mb-2">Suggested questions</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => addQuestion(q)}
                    disabled={questions.length >= 5}
                    className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-accent hover:text-accent transition disabled:opacity-40"
                  >
                    {q}
                  </button>
                ))}
                <button
                  onClick={() => addQuestion()}
                  disabled={questions.length >= 5}
                  className="text-xs px-3 py-1.5 rounded-full border border-dashed border-accent text-accent hover:bg-accent/5 transition disabled:opacity-40"
                >
                  <Plus size={12} className="inline mr-1" />
                  Free question
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, i) => (
              <div key={i} className="p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-start gap-3">
                  <GripVertical size={16} className="text-muted-foreground mt-2 shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-2">
                      <Input
                        value={q.text}
                        onChange={(e) => updateQuestion(i, { text: e.target.value })}
                        placeholder="Your question..."
                        className="flex-1"
                      />
                      <button onClick={() => removeQuestion(i)} className="text-muted-foreground hover:text-destructive mt-2">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <Select value={q.type} onValueChange={(v) => updateQuestion(i, { type: v as Question["type"] })}>
                        <SelectTrigger className="w-44 h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TEXT">Free text</SelectItem>
                          <SelectItem value="YES_NO">Yes / No</SelectItem>
                          <SelectItem value="MULTIPLE_CHOICE">Multiple choice</SelectItem>
                        </SelectContent>
                      </Select>
                      <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                        <Switch
                          checked={q.isRequired}
                          onCheckedChange={(v) => updateQuestion(i, { isRequired: v })}
                          className="scale-75"
                        />
                        Required
                      </label>
                    </div>
                    {q.type === "MULTIPLE_CHOICE" && (
                      <div className="space-y-1">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex gap-2">
                            <Input
                              value={opt}
                              onChange={(e) => {
                                const opts = [...q.options];
                                opts[oi] = e.target.value;
                                updateQuestion(i, { options: opts });
                              }}
                              placeholder={`Option ${oi + 1}`}
                              className="h-8 text-xs"
                            />
                            <button
                              onClick={() => updateQuestion(i, { options: q.options.filter((_, j) => j !== oi) })}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                        {q.options.length < 4 && (
                          <button
                            onClick={() => updateQuestion(i, { options: [...q.options, ""] })}
                            className="text-xs text-accent hover:underline"
                          >
                            + Add option
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {questions.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">
                No questions added — you can skip this step.
              </p>
            )}
          </div>

          <p className="text-xs text-muted-foreground mt-4">{questions.length}/5 questions</p>
        </div>
      )}

      {/* ── STEP 3 — Preview ── */}
      {step === 3 && (
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-1">Preview & Publish</h2>
          <p className="text-sm text-muted-foreground mb-6">Review your listing before publishing.</p>

          <div className="p-6 rounded-xl border border-border bg-background space-y-4">
            <h3 className="text-lg font-semibold text-foreground">{form.title || "(No title)"}</h3>
            <div className="flex flex-wrap gap-2">
              {contractTypes.find((ct) => ct.id === form.contractTypeId)?.name && (
                <Badge variant="secondary">{contractTypes.find((ct) => ct.id === form.contractTypeId)?.name}</Badge>
              )}
              {form.isRemote && <Badge variant="secondary">Remote</Badge>}
              {countries.find((c) => c.id === form.countryId)?.name && (
                <Badge variant="outline">{countries.find((c) => c.id === form.countryId)?.name}</Badge>
              )}
              {form.salaryMin && (
                <Badge variant="outline">{parseInt(form.salaryMin).toLocaleString()} {form.salaryCurrency}</Badge>
              )}
            </div>

            {form.description && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Description</p>
                <div className="prose prose-sm dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.description) }} />
              </div>
            )}
            {form.missions && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Missions</p>
                <div className="prose prose-sm dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.missions) }} />
              </div>
            )}
            {form.requirements && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Requirements</p>
                <div className="prose prose-sm dark:prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.requirements) }} />
              </div>
            )}
            {form.skills.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {form.skills.map((s) => (
                    <Badge key={s.skillId} variant="secondary">{s.name}</Badge>
                  ))}
                </div>
              </div>
            )}
            {questions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                  Questions ({questions.length})
                </p>
                <ul className="space-y-1">
                  {questions.map((q, i) => (
                    <li key={i} className="text-sm text-foreground">• {q.text}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={loading}>
              <ChevronLeft size={16} className="mr-1" />
              Back
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          {step === 3 ? (
            <>
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                disabled={loading}
              >
                {loading ? <><Loader2 size={14} className="animate-spin mr-1.5" />Saving...</> : "Save as draft"}
              </Button>
              <Button
                onClick={handlePublish}
                disabled={loading}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {loading ? <><Loader2 size={14} className="animate-spin mr-1.5" />Publishing...</> : "Publish listing"}
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext() || loading}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Continue
              <ChevronRight size={16} className="ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
