"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil } from "lucide-react";
import { upsertExperienceLevel, upsertEducationLevel, upsertContractType } from "@/actions/admin";
import { cn } from "@/lib/utils";

interface ExperienceLevel { id: string; name: string; nameEn: string; slug: string; order: number; minYears: number | null; maxYears: number | null; }
interface EducationLevel  { id: string; name: string; nameEn: string; slug: string; order: number; }
interface ContractType    { id: string; name: string; nameEn: string; slug: string; }

interface Props {
  experienceLevels: ExperienceLevel[];
  educationLevels: EducationLevel[];
  contractTypes: ContractType[];
}

type Section = "experience" | "education" | "contract";

function InlineEditRow({
  data, onSave, onCancel,
}: {
  data: Record<string, unknown>;
  onSave: (values: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ ...data });
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  }

  return (
    <tr className="bg-accent/5">
      {Object.entries(form).filter(([k]) => k !== "id").map(([key, val]) => (
        <td key={key} className="px-3 py-2">
          <input
            value={val as string ?? ""}
            onChange={(e) => setForm({ ...form, [key]: key === "order" || key === "minYears" || key === "maxYears" ? (parseInt(e.target.value) || null) : e.target.value })}
            className="w-full text-xs border border-border rounded px-2 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </td>
      ))}
      <td className="px-3 py-2">
        <div className="flex gap-1">
          <button onClick={submit} disabled={saving}
            className="text-xs px-2 py-1 bg-accent text-accent-foreground rounded hover:bg-accent/90 disabled:opacity-60">
            {saving ? "..." : "OK"}
          </button>
          <button onClick={onCancel} className="text-xs px-2 py-1 border border-border rounded text-muted-foreground hover:text-foreground">
            ✕
          </button>
        </div>
      </td>
    </tr>
  );
}

export function ReferenceClient({ experienceLevels, educationLevels, contractTypes }: Props) {
  const router = useRouter();
  const [editExp, setEditExp] = useState<string | null>(null);
  const [editEdu, setEditEdu] = useState<string | null>(null);
  const [editCt, setEditCt] = useState<string | null>(null);
  const [addExp, setAddExp] = useState(false);
  const [addEdu, setAddEdu] = useState(false);
  const [addCt, setAddCt] = useState(false);

  const [tab, setTab] = useState<Section>("experience");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Données de référence</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Niveaux d&apos;expérience, diplômes et types de contrat</p>
      </div>

      <div className="flex items-center gap-1 border-b border-border">
        {([
          { key: "experience", label: "Niveaux d'expérience" },
          { key: "education",  label: "Niveaux de diplôme" },
          { key: "contract",   label: "Types de contrat" },
        ] as { key: Section; label: string }[]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={cn("px-3 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap",
              tab === t.key ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Experience Levels */}
      {tab === "experience" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Niveaux d&apos;expérience ({experienceLevels.length})</h2>
            <button onClick={() => setAddExp(true)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition">
              <Plus size={12} /> Ajouter
            </button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/30 border-b border-border">
                {["Nom (FR)", "Nom (EN)", "Slug", "Ordre", "Min ans", "Max ans", ""].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border">
                {addExp && (
                  <InlineEditRow
                    data={{ name: "", nameEn: "", slug: "", order: experienceLevels.length + 1, minYears: null, maxYears: null }}
                    onSave={async (v) => {
                      await upsertExperienceLevel(null, v as any);
                      setAddExp(false); router.refresh();
                    }}
                    onCancel={() => setAddExp(false)}
                  />
                )}
                {experienceLevels.map((e) => (
                  editExp === e.id ? (
                    <InlineEditRow key={e.id}
                      data={{ name: e.name, nameEn: e.nameEn, slug: e.slug, order: e.order, minYears: e.minYears, maxYears: e.maxYears }}
                      onSave={async (v) => { await upsertExperienceLevel(e.id, v as any); setEditExp(null); router.refresh(); }}
                      onCancel={() => setEditExp(null)}
                    />
                  ) : (
                    <tr key={e.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-3 py-2.5 text-sm text-foreground">{e.name}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.nameEn}</td>
                      <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground">{e.slug}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.order}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.minYears ?? "—"}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.maxYears ?? "—"}</td>
                      <td className="px-3 py-2.5">
                        <button onClick={() => setEditExp(e.id)} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition">
                          <Pencil size={12} />
                        </button>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Education Levels */}
      {tab === "education" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Niveaux de diplôme ({educationLevels.length})</h2>
            <button onClick={() => setAddEdu(true)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition">
              <Plus size={12} /> Ajouter
            </button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/30 border-b border-border">
                {["Nom (FR)", "Nom (EN)", "Slug", "Ordre", ""].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border">
                {addEdu && (
                  <InlineEditRow
                    data={{ name: "", nameEn: "", slug: "", order: educationLevels.length + 1 }}
                    onSave={async (v) => { await upsertEducationLevel(null, v as any); setAddEdu(false); router.refresh(); }}
                    onCancel={() => setAddEdu(false)}
                  />
                )}
                {educationLevels.map((e) => (
                  editEdu === e.id ? (
                    <InlineEditRow key={e.id}
                      data={{ name: e.name, nameEn: e.nameEn, slug: e.slug, order: e.order }}
                      onSave={async (v) => { await upsertEducationLevel(e.id, v as any); setEditEdu(null); router.refresh(); }}
                      onCancel={() => setEditEdu(null)}
                    />
                  ) : (
                    <tr key={e.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-3 py-2.5 text-sm text-foreground">{e.name}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.nameEn}</td>
                      <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground">{e.slug}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{e.order}</td>
                      <td className="px-3 py-2.5">
                        <button onClick={() => setEditEdu(e.id)} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition">
                          <Pencil size={12} />
                        </button>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Contract Types */}
      {tab === "contract" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Types de contrat ({contractTypes.length})</h2>
            <button onClick={() => setAddCt(true)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition">
              <Plus size={12} /> Ajouter
            </button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/30 border-b border-border">
                {["Nom (FR)", "Nom (EN)", "Slug", ""].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-border">
                {addCt && (
                  <InlineEditRow
                    data={{ name: "", nameEn: "", slug: "" }}
                    onSave={async (v) => { await upsertContractType(null, v as any); setAddCt(false); router.refresh(); }}
                    onCancel={() => setAddCt(false)}
                  />
                )}
                {contractTypes.map((c) => (
                  editCt === c.id ? (
                    <InlineEditRow key={c.id}
                      data={{ name: c.name, nameEn: c.nameEn, slug: c.slug }}
                      onSave={async (v) => { await upsertContractType(c.id, v as any); setEditCt(null); router.refresh(); }}
                      onCancel={() => setEditCt(null)}
                    />
                  ) : (
                    <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-3 py-2.5 text-sm text-foreground">{c.name}</td>
                      <td className="px-3 py-2.5 text-sm text-muted-foreground">{c.nameEn}</td>
                      <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground">{c.slug}</td>
                      <td className="px-3 py-2.5">
                        <button onClick={() => setEditCt(c.id)} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition">
                          <Pencil size={12} />
                        </button>
                      </td>
                    </tr>
                  )
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
