"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutTemplate, Plus, Pencil, Search, X } from "lucide-react";
import { createJobTemplate, updateJobTemplate } from "@/actions/jobs";
import { cn } from "@/lib/utils";

interface Template {
  id: string; title: string; slug: string; description: string;
  suggestedSkills: string[]; sectorId: string | null;
}

interface Sector { id: string; name: string; }

interface Props {
  templates: Template[]; sectors: Sector[];
  query: string; nextCursor: string | null;
}

const EMPTY = { title: "", slug: "", description: "", suggestedSkills: [] as string[], sectorId: "" };

export function TemplatesClient({ templates, sectors, query, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [q, setQ] = useState(query);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function search() {
    startTransition(() => router.push(`${pathname}?q=${encodeURIComponent(q)}`));
  }

  function openNew() {
    setEditId(null); setForm(EMPTY); setShowForm(true); setError(null);
  }

  function openEdit(t: Template) {
    setEditId(t.id);
    setForm({ title: t.title, slug: t.slug, description: t.description, suggestedSkills: t.suggestedSkills, sectorId: t.sectorId ?? "" });
    setShowForm(true); setError(null);
  }

  function addSkill() {
    const s = skillInput.trim();
    if (s && !form.suggestedSkills.includes(s)) {
      setForm({ ...form, suggestedSkills: [...form.suggestedSkills, s] });
    }
    setSkillInput("");
  }

  async function save() {
    setSaving(true); setError(null);
    try {
      const payload = { ...form, sectorId: form.sectorId || null };
      let res: { success: boolean; error?: string };
      if (editId) {
        res = await updateJobTemplate(editId, payload);
      } else {
        res = await createJobTemplate(payload);
      }
      if (!res.success) { setError(res.error ?? "Erreur"); return; }
      setShowForm(false); setForm(EMPTY); setEditId(null);
      router.refresh();
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Templates d&apos;offres</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{templates.length} template{templates.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition">
          <Plus size={15} /> Nouveau template
        </button>
      </div>

      <div className="flex items-center gap-2 max-w-md">
        <div className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 py-2 bg-background">
          <Search size={14} className="text-muted-foreground shrink-0" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Rechercher un template..." className="flex-1 text-sm bg-transparent outline-none text-foreground" />
        </div>
        <button onClick={search} className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition">
          Chercher
        </button>
      </div>

      {/* Form panel */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">{editId ? "Modifier le template" : "Nouveau template"}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Titre</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Slug</label>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Secteur</label>
              <select value={form.sectorId ?? ""} onChange={(e) => setForm({ ...form, sectorId: e.target.value })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent">
                <option value="">— Aucun secteur —</option>
                {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5}
              className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent resize-none" />
          </div>
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Compétences suggérées</label>
            <div className="flex items-center gap-2 mb-2">
              <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                placeholder="Ajouter une compétence..." className="flex-1 text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
              <button onClick={addSkill} className="px-3 py-2 text-xs bg-muted rounded-lg hover:bg-muted/80 transition text-foreground">+</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.suggestedSkills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 bg-accent/10 text-accent rounded-full text-xs">
                  {s}
                  <button onClick={() => setForm({ ...form, suggestedSkills: form.suggestedSkills.filter((x) => x !== s) })} className="hover:text-red-500">
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || !form.title.trim()}
              className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition disabled:opacity-60">
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
            <button onClick={() => { setShowForm(false); setForm(EMPTY); }}
              className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
              Annuler
            </button>
          </div>
        </div>
      )}

      {templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <LayoutTemplate size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">Aucun template</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((t) => (
            <div key={t.id} className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-foreground line-clamp-2">{t.title}</p>
                <button onClick={() => openEdit(t)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0">
                  <Pencil size={13} />
                </button>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-3">{t.description}</p>
              {t.suggestedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {t.suggestedSkills.slice(0, 4).map((s) => (
                    <span key={s} className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{s}</span>
                  ))}
                  {t.suggestedSkills.length > 4 && (
                    <span className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">+{t.suggestedSkills.length - 4}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?q=${encodeURIComponent(query)}&cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Suivant →
          </Link>
        </div>
      )}
    </div>
  );
}
