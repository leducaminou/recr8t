"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, Check, X, Plus, Pencil } from "lucide-react";
import { upsertPlan } from "@/actions/admin";
import { cn } from "@/lib/utils";

interface Plan {
  id: string; name: string; maxActiveJobs: number;
  hasCvtheque: boolean; hasAdvancedAnalytics: boolean; hasPriorityAlert: boolean;
  priceMonthly: number; priceYearly: number; activeSubscriptions: number;
}

interface Props { plans: Plan[]; isSuperAdmin: boolean; }

function fmtPrice(n: number) {
  return n === 0 ? "Gratuit" : n.toLocaleString("fr-FR") + " XAF";
}

const EMPTY_FORM = {
  name: "", maxActiveJobs: 3, hasCvtheque: false, hasAdvancedAnalytics: false,
  hasPriorityAlert: false, priceMonthly: 0, priceYearly: 0,
};

export function PlansClient({ plans, isSuperAdmin }: Props) {
  const router = useRouter();
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setEditId(null);
    setForm(EMPTY_FORM);
  }

  function openEdit(p: Plan) {
    setEditId(p.id);
    setForm({
      name: p.name, maxActiveJobs: p.maxActiveJobs,
      hasCvtheque: p.hasCvtheque, hasAdvancedAnalytics: p.hasAdvancedAnalytics,
      hasPriorityAlert: p.hasPriorityAlert,
      priceMonthly: p.priceMonthly, priceYearly: p.priceYearly,
    });
  }

  async function save() {
    setSaving(true); setError(null);
    try {
      const res = await upsertPlan(editId, form as any);
      if (!res.success) { setError(res.error ?? "Erreur"); return; }
      setEditId(null);
      router.refresh();
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Plans tarifaires</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{plans.length} plan{plans.length !== 1 ? "s" : ""} configuré{plans.length !== 1 ? "s" : ""}</p>
        </div>
        {isSuperAdmin && (
          <button onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition">
            <Plus size={15} /> Nouveau plan
          </button>
        )}
      </div>

      {/* Edit form */}
      {(editId !== undefined && (editId !== null || form.name !== "")) && isSuperAdmin && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">{editId ? "Modifier le plan" : "Nouveau plan"}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Nom du plan</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Offres actives max</label>
              <input type="number" min={0} value={form.maxActiveJobs} onChange={(e) => setForm({ ...form, maxActiveJobs: parseInt(e.target.value) || 0 })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Prix mensuel (XAF)</label>
              <input type="number" min={0} value={form.priceMonthly} onChange={(e) => setForm({ ...form, priceMonthly: parseFloat(e.target.value) || 0 })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">Prix annuel (XAF)</label>
              <input type="number" min={0} value={form.priceYearly} onChange={(e) => setForm({ ...form, priceYearly: parseFloat(e.target.value) || 0 })}
                className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-accent" />
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            {[
              { key: "hasCvtheque", label: "CVthèque" },
              { key: "hasAdvancedAnalytics", label: "Analytics avancés" },
              { key: "hasPriorityAlert", label: "Alertes prioritaires" },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  className="rounded" />
                <span className="text-sm text-foreground">{label}</span>
              </label>
            ))}
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || !form.name.trim()}
              className="px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition disabled:opacity-60">
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
            <button onClick={() => { setEditId(null); setForm(EMPTY_FORM); }}
              className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-xl border border-border bg-card p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-bold text-foreground">{plan.name}</p>
                <p className="text-sm text-muted-foreground">{fmtPrice(plan.priceMonthly)} / mois</p>
              </div>
              {isSuperAdmin && (
                <button onClick={() => openEdit(plan)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition">
                  <Pencil size={14} />
                </button>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Offres actives max</span>
                <span className="font-medium text-foreground">{plan.maxActiveJobs}</span>
              </div>
              {[
                { key: plan.hasCvtheque, label: "CVthèque" },
                { key: plan.hasAdvancedAnalytics, label: "Analytics avancés" },
                { key: plan.hasPriorityAlert, label: "Alertes prioritaires" },
              ].map(({ key, label }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{label}</span>
                  {key ? <Check size={14} className="text-emerald-600" /> : <X size={14} className="text-muted-foreground" />}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{plan.activeSubscriptions}</span> abonnement{plan.activeSubscriptions !== 1 ? "s" : ""} actif{plan.activeSubscriptions !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <Layers size={32} className="text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground">Aucun plan configuré</p>
          </div>
        )}
      </div>
    </div>
  );
}
