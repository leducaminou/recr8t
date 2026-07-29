"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check } from "lucide-react";
import { updateCompanyProfile } from "@/actions/companies";
import { AutocompleteInput } from "@/components/ui/autocomplete-input";

const SIZES = [
  { value: "SIZE_1_10", label: "1 – 10 employés" },
  { value: "SIZE_11_50", label: "11 – 50 employés" },
  { value: "SIZE_51_200", label: "51 – 200 employés" },
  { value: "SIZE_201_1000", label: "201 – 1 000 employés" },
  { value: "SIZE_1000_PLUS", label: "1 000+ employés" },
];

interface Company {
  id: string;
  name: string;
  description: string;
  phone: string;
  website: string;
  logo: string;
  size: string;
  sectorId: string;
  countryId: string;
  cityId: string;
}

interface Props {
  company: Company;
  canEdit: boolean;
  sectors: { id: string; name: string; slug: string; icon: string | null }[];
  countries: { id: string; name: string; isoCode: string }[];
  initialCities: { id: string; name: string }[];
}

export function CompanyProfileForm({ company, canEdit, sectors }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ ...company });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set(field: string, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateCompanyProfile({
        companyId: company.id,
        name: form.name || undefined,
        description: form.description || undefined,
        phone: form.phone || undefined,
        website: form.website || undefined,
        size: (form.size as "SIZE_1_10") || undefined,
        sectorId: form.sectorId || undefined,
        countryId: form.countryId || undefined,
        cityId: form.cityId || undefined,
      });
      if (result.success) {
        setSaved(true);
        router.refresh();
      } else {
        setError(result.error ?? "Erreur");
      }
    });
  }

  const inputCls = "w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent transition disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <label className="block text-sm font-medium mb-1.5">Nom de l&apos;entreprise</label>
        <input disabled={!canEdit} value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Description</label>
        <textarea
          disabled={!canEdit}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          rows={4}
          className={`${inputCls} resize-none`}
          placeholder="Décrivez votre organisation..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Téléphone</label>
          <input disabled={!canEdit} value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} placeholder="+237 6XX XXX XXX" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Site web</label>
          <input disabled={!canEdit} value={form.website} onChange={(e) => set("website", e.target.value)} className={inputCls} placeholder="https://..." />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Taille</label>
        <select disabled={!canEdit} value={form.size} onChange={(e) => set("size", e.target.value)} className={inputCls}>
          <option value="">Sélectionner...</option>
          {SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <AutocompleteInput
        resource="sectors"
        label="Secteur d'activité"
        placeholder="Ex : Finance & Banque"
        value={form.sectorId ? { id: form.sectorId, name: sectors.find((s) => s.id === form.sectorId)?.name ?? "" } : null}
        onChange={(opt) => set("sectorId", opt?.id ?? "")}
        renderOption={(opt) => <span className="flex items-center gap-2">{opt.icon != null && <span>{String(opt.icon)}</span>}<span>{opt.name}</span></span>}
      />

      <AutocompleteInput
        resource="countries"
        label="Pays"
        placeholder="Ex : Cameroun"
        onChange={(opt) => { set("countryId", opt?.id ?? ""); set("cityId", ""); }}
      />

      <AutocompleteInput
        resource="cities"
        label="Ville"
        placeholder={form.countryId ? "Ex : Douala" : "Sélectionnez un pays d'abord"}
        extraParams={form.countryId ? { countryId: form.countryId } : {}}
        onChange={(opt) => set("cityId", opt?.id ?? "")}
      />

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      {canEdit && (
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-5 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : saved ? <Check size={14} /> : null}
          {saved ? "Enregistré !" : "Sauvegarder"}
        </button>
      )}
    </form>
  );
}
