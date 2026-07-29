"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check, Plus, Trash2, Pencil, X, Award } from "lucide-react";
import {
  updateCandidateInfo,
  addSkill, removeSkill, updateSkillLevel,
  addExperience, updateExperience, deleteExperience,
  addEducation, updateEducation, deleteEducation,
} from "@/actions/candidates";
import { AutocompleteInput } from "@/components/ui/autocomplete-input";

const LEVELS = [
  { value: "BEGINNER", label: "Débutant" },
  { value: "INTERMEDIATE", label: "Intermédiaire" },
  { value: "ADVANCED", label: "Avancé" },
  { value: "EXPERT", label: "Expert" },
];

const BADGE_LABELS: Record<string, { label: string; color: string }> = {
  PROFILE_COMPLETE: { label: "Profil Complet", color: "bg-green-100 text-green-700" },
  CV_VERIFIED: { label: "CV Vérifié", color: "bg-blue-100 text-blue-700" },
  TOP_CANDIDATE: { label: "Top Candidat", color: "bg-yellow-100 text-yellow-800" },
};

interface Props {
  candidate: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
    title: string | null;
    bio: string | null;
    birthDate: string | null;
    nationality: string | null;
    countryId: string | null;
    cityId: string | null;
    linkedinUrl: string | null;
    portfolioUrl: string | null;
    isPublic: boolean;
    completenessScore: number;
    skills: { skillId: string; level: string; skill: { id: string; name: string } }[];
    experiences: {
      id: string; title: string; company: string; location: string | null;
      startDate: string; endDate: string | null; isCurrent: boolean; description: string | null;
    }[];
    educations: {
      id: string; degree: string; institution: string; fieldOfStudy: string | null;
      startDate: string; endDate: string | null; isCurrent: boolean; description: string | null;
    }[];
    badges: { type: string }[];
  };
  countries: { id: string; name: string; isoCode: string }[];
}

const inputCls = "w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent transition";

const LIMITS = {
  firstName: { min: 2, max: 50 },
  lastName:  { min: 2, max: 80 },
  title:     { min: 5, max: 100 },
  bio:       { min: 150, max: 1500 },
  skills:    { min: 3, max: 20 },
} as const;

function validateInfoForm(info: { firstName: string; lastName: string; title: string; bio: string }) {
  const errors: Record<string, string> = {};
  const { firstName, lastName, title, bio } = info;

  if (firstName && firstName.length < LIMITS.firstName.min)
    errors.firstName = `Minimum ${LIMITS.firstName.min} caractères`;
  if (firstName.length > LIMITS.firstName.max)
    errors.firstName = `Maximum ${LIMITS.firstName.max} caractères`;

  if (lastName && lastName.length < LIMITS.lastName.min)
    errors.lastName = `Minimum ${LIMITS.lastName.min} caractères`;
  if (lastName.length > LIMITS.lastName.max)
    errors.lastName = `Maximum ${LIMITS.lastName.max} caractères`;

  if (title) {
    if (title.length < LIMITS.title.min) errors.title = `Minimum ${LIMITS.title.min} caractères`;
    if (title.length > LIMITS.title.max) errors.title = `Maximum ${LIMITS.title.max} caractères`;
    if (/^\d+$/.test(title)) errors.title = "Le titre ne peut pas être uniquement des chiffres";
    else if (!/[a-zA-ZÀ-ÿ]/.test(title)) errors.title = "Le titre doit contenir au moins une lettre";
  }

  if (bio) {
    if (bio.length < LIMITS.bio.min) errors.bio = `Minimum ${LIMITS.bio.min} caractères`;
    if (bio.length > LIMITS.bio.max) errors.bio = `Maximum ${LIMITS.bio.max} caractères`;
  }

  return errors;
}

export function CandidateProfileClient({ candidate, countries }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Info form
  const [info, setInfo] = useState({
    firstName: candidate.firstName ?? "",
    lastName: candidate.lastName ?? "",
    phone: candidate.phone ?? "",
    title: candidate.title ?? "",
    bio: candidate.bio ?? "",
    nationality: candidate.nationality ?? "",
    linkedinUrl: candidate.linkedinUrl ?? "",
    portfolioUrl: candidate.portfolioUrl ?? "",
    countryId: candidate.countryId ?? "",
    cityId: candidate.cityId ?? "",
  });

  function setInfoField(field: string, value: string) {
    setInfo((p) => {
      const next = { ...p, [field]: value };
      setFieldErrors(validateInfoForm(next));
      return next;
    });
  }

  function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    const errors = validateInfoForm(info);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateCandidateInfo(info);
      if (result.success) { setSaved(true); router.refresh(); }
      else setError(result.error ?? "Erreur");
    });
  }

  // Skills
  const [skillAdding, setSkillAdding] = useState(false);
  const [newSkillId, setNewSkillId] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT">("INTERMEDIATE");

  function handleAddSkill() {
    if (!newSkillId) return;
    if (candidate.skills.length >= LIMITS.skills.max) {
      setError(`Maximum ${LIMITS.skills.max} compétences`);
      return;
    }
    startTransition(async () => {
      const res = await addSkill(newSkillId, newSkillLevel);
      if (res.success) { setSkillAdding(false); setNewSkillId(""); router.refresh(); }
      else setError(res.error ?? "Erreur");
    });
  }

  // Experience modal
  const [expModal, setExpModal] = useState<null | "new" | string>(null);
  const expEmpty = { title: "", company: "", location: "", startDate: "", endDate: "", isCurrent: false, description: "" };
  const [expForm, setExpForm] = useState(expEmpty);

  function openNewExp() { setExpForm(expEmpty); setExpModal("new"); }
  function openEditExp(exp: Props["candidate"]["experiences"][0]) {
    setExpForm({
      title: exp.title, company: exp.company, location: exp.location ?? "",
      startDate: exp.startDate.slice(0, 7),
      endDate: exp.endDate ? exp.endDate.slice(0, 7) : "",
      isCurrent: exp.isCurrent, description: exp.description ?? "",
    });
    setExpModal(exp.id);
  }

  function handleSaveExp() {
    startTransition(async () => {
      const data = { ...expForm, startDate: expForm.startDate + "-01", endDate: expForm.endDate ? expForm.endDate + "-01" : undefined };
      const res = expModal === "new"
        ? await addExperience(data)
        : await updateExperience(expModal!, data);
      if (res.success) { setExpModal(null); router.refresh(); }
      else setError(res.error ?? "Erreur");
    });
  }

  function handleDeleteExp(id: string) {
    if (!confirm("Supprimer cette expérience ?")) return;
    startTransition(async () => {
      await deleteExperience(id);
      router.refresh();
    });
  }

  // Education modal
  const [eduModal, setEduModal] = useState<null | "new" | string>(null);
  const eduEmpty = { degree: "", institution: "", fieldOfStudy: "", startDate: "", endDate: "", isCurrent: false, description: "" };
  const [eduForm, setEduForm] = useState(eduEmpty);

  function openNewEdu() { setEduForm(eduEmpty); setEduModal("new"); }
  function openEditEdu(edu: Props["candidate"]["educations"][0]) {
    setEduForm({
      degree: edu.degree, institution: edu.institution, fieldOfStudy: edu.fieldOfStudy ?? "",
      startDate: edu.startDate.slice(0, 7),
      endDate: edu.endDate ? edu.endDate.slice(0, 7) : "",
      isCurrent: edu.isCurrent, description: edu.description ?? "",
    });
    setEduModal(edu.id);
  }

  function handleSaveEdu() {
    startTransition(async () => {
      const data = { ...eduForm, startDate: eduForm.startDate + "-01", endDate: eduForm.endDate ? eduForm.endDate + "-01" : undefined };
      const res = eduModal === "new"
        ? await addEducation(data)
        : await updateEducation(eduModal!, data);
      if (res.success) { setEduModal(null); router.refresh(); }
      else setError(res.error ?? "Erreur");
    });
  }

  function handleDeleteEdu(id: string) {
    if (!confirm("Supprimer cette formation ?")) return;
    startTransition(async () => {
      await deleteEducation(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mon profil</h1>
          <p className="text-sm text-muted-foreground">Complétude : {candidate.completenessScore}%</p>
        </div>
        {/* Badges */}
        {candidate.badges.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {candidate.badges.map((b) => {
              const conf = BADGE_LABELS[b.type];
              return conf ? (
                <span key={b.type} className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${conf.color}`}>
                  <Award size={11} />
                  {conf.label}
                </span>
              ) : null;
            })}
          </div>
        )}
      </div>

      {/* Card 1 — Informations */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold text-foreground mb-5">Informations personnelles</h2>
        <form onSubmit={handleSaveInfo} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">Prénom</label>
                <span className={`text-xs tabular-nums ${info.firstName.length > LIMITS.firstName.max ? "text-destructive" : "text-muted-foreground"}`}>
                  {info.firstName.length}/{LIMITS.firstName.max}
                </span>
              </div>
              <input
                value={info.firstName}
                onChange={(e) => setInfoField("firstName", e.target.value)}
                maxLength={LIMITS.firstName.max}
                className={`${inputCls} ${fieldErrors.firstName ? "border-destructive focus:ring-destructive" : ""}`}
                placeholder="Jean"
              />
              {fieldErrors.firstName && <p className="mt-1 text-xs text-destructive">{fieldErrors.firstName}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">Nom</label>
                <span className={`text-xs tabular-nums ${info.lastName.length > LIMITS.lastName.max ? "text-destructive" : "text-muted-foreground"}`}>
                  {info.lastName.length}/{LIMITS.lastName.max}
                </span>
              </div>
              <input
                value={info.lastName}
                onChange={(e) => setInfoField("lastName", e.target.value)}
                maxLength={LIMITS.lastName.max}
                className={`${inputCls} ${fieldErrors.lastName ? "border-destructive focus:ring-destructive" : ""}`}
                placeholder="Dupont"
              />
              {fieldErrors.lastName && <p className="mt-1 text-xs text-destructive">{fieldErrors.lastName}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Téléphone</label>
              <input value={info.phone} onChange={(e) => setInfoField("phone", e.target.value)} className={inputCls} placeholder="+237 6XX XXX XXX" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Nationalité</label>
              <input value={info.nationality} onChange={(e) => setInfoField("nationality", e.target.value)} className={inputCls} placeholder="Camerounais(e)" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Titre professionnel</label>
              <span className={`text-xs tabular-nums ${info.title.length > LIMITS.title.max ? "text-destructive" : "text-muted-foreground"}`}>
                {info.title.length}/{LIMITS.title.max}
              </span>
            </div>
            <input
              value={info.title}
              onChange={(e) => setInfoField("title", e.target.value)}
              maxLength={LIMITS.title.max}
              className={`${inputCls} ${fieldErrors.title ? "border-destructive focus:ring-destructive" : ""}`}
              placeholder="Développeur Full Stack"
            />
            {fieldErrors.title
              ? <p className="mt-1 text-xs text-destructive">{fieldErrors.title}</p>
              : <p className="mt-1 text-xs text-muted-foreground">Min. {LIMITS.title.min} caractères · lettres obligatoires</p>
            }
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium">Biographie</label>
              <span className={`text-xs tabular-nums ${
                info.bio.length > LIMITS.bio.max ? "text-destructive" :
                info.bio.length > 0 && info.bio.length < LIMITS.bio.min ? "text-amber-500" :
                "text-muted-foreground"
              }`}>
                {info.bio.length}/{LIMITS.bio.max}
                {info.bio.length > 0 && info.bio.length < LIMITS.bio.min && ` (min. ${LIMITS.bio.min})`}
              </span>
            </div>
            <textarea
              value={info.bio}
              onChange={(e) => setInfoField("bio", e.target.value)}
              rows={4}
              maxLength={LIMITS.bio.max}
              className={`${inputCls} resize-none ${fieldErrors.bio ? "border-destructive focus:ring-destructive" : ""}`}
              placeholder="Parlez de vous en quelques lignes... (minimum 150 caractères)"
            />
            {fieldErrors.bio && <p className="mt-1 text-xs text-destructive">{fieldErrors.bio}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">LinkedIn</label>
              <input value={info.linkedinUrl} onChange={(e) => setInfoField("linkedinUrl", e.target.value)} className={inputCls} placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Portfolio</label>
              <input value={info.portfolioUrl} onChange={(e) => setInfoField("portfolioUrl", e.target.value)} className={inputCls} placeholder="https://monsite.com" />
            </div>
          </div>
          <AutocompleteInput resource="countries" label="Pays" placeholder="Ex : Cameroun" onChange={(opt) => { setInfoField("countryId", opt?.id ?? ""); setInfoField("cityId", ""); }} />
          <AutocompleteInput resource="cities" label="Ville" placeholder={info.countryId ? "Ex : Douala" : "Sélectionnez un pays d'abord"} extraParams={info.countryId ? { countryId: info.countryId } : {}} onChange={(opt) => setInfoField("cityId", opt?.id ?? "")} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={isPending} className="flex items-center gap-2 px-5 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition">
            {isPending ? <Loader2 size={14} className="animate-spin" /> : saved ? <Check size={14} /> : null}
            {saved ? "Enregistré !" : "Sauvegarder"}
          </button>
        </form>
      </div>

      {/* Card 2 — Compétences */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-foreground">Compétences</h2>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium tabular-nums ${
              candidate.skills.length < LIMITS.skills.min
                ? "bg-amber-100 text-amber-700"
                : candidate.skills.length >= LIMITS.skills.max
                ? "bg-muted text-muted-foreground"
                : "bg-accent/10 text-accent"
            }`}>
              {candidate.skills.length}/{LIMITS.skills.max}
            </span>
            {candidate.skills.length < LIMITS.skills.min && (
              <span className="text-xs text-amber-600">min. {LIMITS.skills.min} requises</span>
            )}
          </div>
          <button
            onClick={() => setSkillAdding(true)}
            disabled={candidate.skills.length >= LIMITS.skills.max}
            className="flex items-center gap-1 text-sm text-accent hover:text-accent/80 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <Plus size={14} /> Ajouter
          </button>
        </div>

        {skillAdding && (
          <div className="flex gap-3 mb-4 p-3 rounded-lg border bg-muted/20 items-end">
            <div className="flex-1">
              <AutocompleteInput
                resource="skills"
                label="Compétence"
                placeholder="Ex : React"
                onChange={(opt) => setNewSkillId(opt?.id ?? "")}
              />
            </div>
            <div className="w-40">
              <label className="block text-sm font-medium mb-1.5">Niveau</label>
              <select value={newSkillLevel} onChange={(e) => setNewSkillLevel(e.target.value as typeof newSkillLevel)} className={inputCls}>
                {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
            <button onClick={handleAddSkill} disabled={!newSkillId || isPending} className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium disabled:opacity-50">
              Ajouter
            </button>
            <button onClick={() => setSkillAdding(false)} className="p-2 text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {candidate.skills.map((cs) => (
            <div key={cs.skillId} className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-background text-sm">
              <span>{cs.skill.name}</span>
              <span className="text-xs text-muted-foreground">· {LEVELS.find((l) => l.value === cs.level)?.label}</span>
              <button onClick={() => { startTransition(async () => { await removeSkill(cs.skillId); router.refresh(); }); }} className="text-muted-foreground hover:text-destructive ml-1">
                <X size={12} />
              </button>
            </div>
          ))}
          {candidate.skills.length === 0 && <p className="text-sm text-muted-foreground">Aucune compétence ajoutée</p>}
        </div>
      </div>

      {/* Card 3 — Expériences */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-foreground">Expériences professionnelles</h2>
          <button onClick={openNewExp} className="flex items-center gap-1 text-sm text-accent hover:text-accent/80 transition">
            <Plus size={14} /> Ajouter
          </button>
        </div>
        <div className="space-y-4">
          {candidate.experiences.map((exp) => (
            <div key={exp.id} className="flex gap-4">
              <div className="flex-1">
                <p className="font-medium text-foreground text-sm">{exp.title}</p>
                <p className="text-sm text-muted-foreground">{exp.company}{exp.location && ` · ${exp.location}`}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {exp.startDate.slice(0, 7)} — {exp.isCurrent ? "Présent" : exp.endDate?.slice(0, 7) ?? ""}
                </p>
                {exp.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{exp.description}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEditExp(exp)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition"><Pencil size={13} /></button>
                <button onClick={() => handleDeleteExp(exp.id)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {candidate.experiences.length === 0 && <p className="text-sm text-muted-foreground">Aucune expérience ajoutée</p>}
        </div>
      </div>

      {/* Card 4 — Formations */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-foreground">Formations</h2>
          <button onClick={openNewEdu} className="flex items-center gap-1 text-sm text-accent hover:text-accent/80 transition">
            <Plus size={14} /> Ajouter
          </button>
        </div>
        <div className="space-y-4">
          {candidate.educations.map((edu) => (
            <div key={edu.id} className="flex gap-4">
              <div className="flex-1">
                <p className="font-medium text-foreground text-sm">{edu.degree}</p>
                <p className="text-sm text-muted-foreground">{edu.institution}{edu.fieldOfStudy && ` · ${edu.fieldOfStudy}`}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {edu.startDate.slice(0, 7)} — {edu.isCurrent ? "Présent" : edu.endDate?.slice(0, 7) ?? ""}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEditEdu(edu)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition"><Pencil size={13} /></button>
                <button onClick={() => handleDeleteEdu(edu.id)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {candidate.educations.length === 0 && <p className="text-sm text-muted-foreground">Aucune formation ajoutée</p>}
        </div>
      </div>

      {/* Experience modal */}
      {expModal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-card border shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{expModal === "new" ? "Ajouter une expérience" : "Modifier l'expérience"}</h3>
              <button onClick={() => setExpModal(null)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Poste *</label>
                <input value={expForm.title} onChange={(e) => setExpForm((p) => ({ ...p, title: e.target.value }))} className={inputCls} placeholder="Développeur Frontend" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Entreprise *</label>
                <input value={expForm.company} onChange={(e) => setExpForm((p) => ({ ...p, company: e.target.value }))} className={inputCls} placeholder="Acme Corp" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lieu</label>
                <input value={expForm.location} onChange={(e) => setExpForm((p) => ({ ...p, location: e.target.value }))} className={inputCls} placeholder="Douala, Cameroun" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Début *</label>
                <input type="month" value={expForm.startDate} onChange={(e) => setExpForm((p) => ({ ...p, startDate: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fin</label>
                <input type="month" value={expForm.endDate} onChange={(e) => setExpForm((p) => ({ ...p, endDate: e.target.value }))} className={inputCls} disabled={expForm.isCurrent} />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="exp-current" checked={expForm.isCurrent} onChange={(e) => setExpForm((p) => ({ ...p, isCurrent: e.target.checked, endDate: e.target.checked ? "" : p.endDate }))} className="rounded" />
                <label htmlFor="exp-current" className="text-sm">Poste actuel</label>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={expForm.description} onChange={(e) => setExpForm((p) => ({ ...p, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setExpModal(null)} className="px-4 py-2 border rounded-lg text-sm text-muted-foreground hover:text-foreground">Annuler</button>
              <button onClick={handleSaveExp} disabled={isPending || !expForm.title || !expForm.company || !expForm.startDate} className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium disabled:opacity-50">
                {isPending ? <Loader2 size={14} className="animate-spin" /> : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Education modal */}
      {eduModal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-card border shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{eduModal === "new" ? "Ajouter une formation" : "Modifier la formation"}</h3>
              <button onClick={() => setEduModal(null)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Diplôme *</label>
                <input value={eduForm.degree} onChange={(e) => setEduForm((p) => ({ ...p, degree: e.target.value }))} className={inputCls} placeholder="Master en Informatique" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Établissement *</label>
                <input value={eduForm.institution} onChange={(e) => setEduForm((p) => ({ ...p, institution: e.target.value }))} className={inputCls} placeholder="Université de Yaoundé" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Domaine</label>
                <input value={eduForm.fieldOfStudy} onChange={(e) => setEduForm((p) => ({ ...p, fieldOfStudy: e.target.value }))} className={inputCls} placeholder="Génie Logiciel" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Début *</label>
                <input type="month" value={eduForm.startDate} onChange={(e) => setEduForm((p) => ({ ...p, startDate: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fin</label>
                <input type="month" value={eduForm.endDate} onChange={(e) => setEduForm((p) => ({ ...p, endDate: e.target.value }))} className={inputCls} disabled={eduForm.isCurrent} />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="edu-current" checked={eduForm.isCurrent} onChange={(e) => setEduForm((p) => ({ ...p, isCurrent: e.target.checked, endDate: e.target.checked ? "" : p.endDate }))} className="rounded" />
                <label htmlFor="edu-current" className="text-sm">En cours</label>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setEduModal(null)} className="px-4 py-2 border rounded-lg text-sm text-muted-foreground hover:text-foreground">Annuler</button>
              <button onClick={handleSaveEdu} disabled={isPending || !eduForm.degree || !eduForm.institution || !eduForm.startDate} className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium disabled:opacity-50">
                {isPending ? <Loader2 size={14} className="animate-spin" /> : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
