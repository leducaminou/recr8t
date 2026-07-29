"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAlert, toggleAlert, deleteAlert } from "@/actions/notifications";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Bell, Plus, Trash2, BellOff } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface Alert {
  id: string;
  frequency: string;
  isActive: boolean;
  jobCategory: { name: string } | null;
  country: { name: string } | null;
  city: { name: string } | null;
  experienceLevel: { name: string } | null;
  contractType: { name: string } | null;
}

interface TaxItem { id: string; name: string }

interface Props {
  alerts: Alert[];
  jobCategories: TaxItem[];
  countries: TaxItem[];
  experienceLevels: TaxItem[];
  contractTypes: TaxItem[];
}

const FREQ_LABELS: Record<string, string> = {
  IMMEDIATE: "Immédiate",
  DAILY: "Quotidienne",
  WEEKLY: "Hebdomadaire",
};

export function AlertsClient({ alerts, jobCategories, countries, experienceLevels, contractTypes }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    jobCategoryId: "",
    countryId: "",
    experienceLevelId: "",
    contractTypeId: "",
    frequency: "IMMEDIATE" as "IMMEDIATE" | "DAILY" | "WEEKLY",
  });
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!consent) return;
    setLoading(true);
    await createAlert({
      jobCategoryId: form.jobCategoryId || null,
      countryId: form.countryId || null,
      experienceLevelId: form.experienceLevelId || null,
      contractTypeId: form.contractTypeId || null,
      frequency: form.frequency,
    });
    setLoading(false);
    setOpen(false);
    setConsent(false);
    setForm({ jobCategoryId: "", countryId: "", experienceLevelId: "", contractTypeId: "", frequency: "IMMEDIATE" });
    router.refresh();
  }

  async function handleToggle(alertId: string, current: boolean) {
    await toggleAlert(alertId, !current);
    router.refresh();
  }

  async function handleDelete(alertId: string) {
    if (!confirm("Supprimer cette alerte ?")) return;
    await deleteAlert(alertId);
    router.refresh();
  }

  function buildDescription(alert: Alert) {
    const parts = [];
    if (alert.jobCategory) parts.push(alert.jobCategory.name);
    if (alert.country) parts.push(alert.country.name);
    if (alert.city) parts.push(alert.city.name);
    if (alert.experienceLevel) parts.push(alert.experienceLevel.name);
    if (alert.contractType) parts.push(alert.contractType.name);
    return parts.length > 0 ? parts.join(" · ") : "Toutes offres";
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alertes emploi</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Recevez des emails pour les nouvelles offres correspondant à vos critères</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus size={15} className="mr-1.5" />
          Créer une alerte
        </Button>
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center mb-4">
            <Bell size={24} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">Aucune alerte configurée</p>
          <p className="text-xs text-muted-foreground">Créez une alerte pour être notifié des nouvelles offres.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className="flex items-center gap-4 p-4 rounded-xl border border-border">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${alert.isActive ? "bg-accent/10" : "bg-muted"}`}>
                {alert.isActive ? (
                  <Bell size={18} className="text-accent" />
                ) : (
                  <BellOff size={18} className="text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{buildDescription(alert)}</p>
                <p className="text-xs text-muted-foreground">{FREQ_LABELS[alert.frequency] ?? alert.frequency}</p>
              </div>
              <Switch checked={alert.isActive} onCheckedChange={() => handleToggle(alert.id, alert.isActive)} />
              <button onClick={() => handleDelete(alert.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvelle alerte emploi</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Métier</Label>
              <Select value={form.jobCategoryId} onValueChange={(v) => setForm((f) => ({ ...f, jobCategoryId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Tous les métiers" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les métiers</SelectItem>
                  {jobCategories.map((jc) => <SelectItem key={jc.id} value={jc.id}>{jc.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pays</Label>
              <Select value={form.countryId} onValueChange={(v) => setForm((f) => ({ ...f, countryId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Tous les pays" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les pays</SelectItem>
                  {countries.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Expérience</Label>
              <Select value={form.experienceLevelId} onValueChange={(v) => setForm((f) => ({ ...f, experienceLevelId: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Tous niveaux" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous niveaux</SelectItem>
                  {experienceLevels.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fréquence</Label>
              <Select value={form.frequency} onValueChange={(v) => setForm((f) => ({ ...f, frequency: v as any }))}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IMMEDIATE">Immédiate (dès la publication)</SelectItem>
                  <SelectItem value="DAILY">Quotidienne (résumé 8h)</SelectItem>
                  <SelectItem value="WEEKLY">Hebdomadaire (résumé lundi)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
              <Checkbox id="consent" checked={consent} onCheckedChange={(v) => setConsent(!!v)} />
              <Label htmlFor="consent" className="text-xs cursor-pointer leading-relaxed">
                J'accepte de recevoir des emails d'alerte emploi de la part de Recr8t. Je peux me désabonner à tout moment.
              </Label>
            </div>

            <Button onClick={handleCreate} disabled={!consent || loading} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
              {loading ? "Création..." : "Créer l'alerte"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
