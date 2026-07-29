"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Loader2 } from "lucide-react";
import { registerCompany } from "@/actions/companies";
import { signIn } from "next-auth/react";
import { AutocompleteInput } from "@/components/ui/autocomplete-input";

const COMPANY_SIZES = [
  { value: "SIZE_1_10", label: "1 – 10 employés" },
  { value: "SIZE_11_50", label: "11 – 50 employés" },
  { value: "SIZE_51_200", label: "51 – 200 employés" },
  { value: "SIZE_201_1000", label: "201 – 1 000 employés" },
  { value: "SIZE_1000_PLUS", label: "1 000+ employés" },
];

const COMPANY_TYPES = [
  { value: "PME", label: "PME" },
  { value: "GRANDE_ENTREPRISE", label: "Grande entreprise" },
  { value: "ONG", label: "ONG / Association" },
  { value: "ECOLE", label: "École / Université" },
  { value: "ADMINISTRATION", label: "Administration publique" },
  { value: "CABINET_RH", label: "Cabinet RH / Recrutement" },
  { value: "FREELANCE", label: "Freelance recruteur" },
];

export default function RegisterCompanyPage() {
  const router = useRouter();
  const locale = useLocale();

  const [form, setForm] = useState({
    companyName: "",
    email: "",
    password: "",
    confirmPassword: "",
    size: "",
    type: "",
    sectorId: "",
    countryId: "",
    cityId: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }
    if (form.password.length < 8) {
      setError("Mot de passe : 8 caractères minimum");
      return;
    }
    if (!form.size || !form.type) {
      setError("Veuillez sélectionner la taille et le type");
      return;
    }
    setLoading(true);
    const result = await registerCompany({
      companyName: form.companyName,
      email: form.email,
      password: form.password,
      size: form.size as "SIZE_1_10",
      type: form.type as "PME",
      sectorId: form.sectorId || undefined,
      countryId: form.countryId || undefined,
      cityId: form.cityId || undefined,
    });
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Une erreur est survenue");
      return;
    }
    await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    startTransition(() => router.push(`/${locale}/company/onboarding/verify-email`));
  }

  const inputCls = "w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent transition";

  return (
    <div className="rounded-xl border bg-card shadow-sm p-8">
      <h1 className="text-2xl font-bold text-foreground mb-1">Créer un compte recruteur</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Publiez vos offres et accédez à notre CVthèque.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nom entreprise */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Nom de l&apos;entreprise *</label>
          <input type="text" required value={form.companyName}
            onChange={(e) => set("companyName", e.target.value)}
            className={inputCls} placeholder="Mon Entreprise SARL" />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1.5">Email professionnel *</label>
          <input type="email" required value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputCls} placeholder="contact@entreprise.com" />
        </div>

        {/* Mot de passe */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1.5">Mot de passe *</label>
            <input type="password" required value={form.password}
              onChange={(e) => set("password", e.target.value)}
              className={inputCls} placeholder="••••••••" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Confirmation *</label>
            <input type="password" required value={form.confirmPassword}
              onChange={(e) => set("confirmPassword", e.target.value)}
              className={inputCls} placeholder="••••••••" />
          </div>
        </div>

        {/* Taille & Type */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1.5">Taille *</label>
            <select required value={form.size} onChange={(e) => set("size", e.target.value)} className={inputCls}>
              <option value="">Sélectionner...</option>
              {COMPANY_SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Type *</label>
            <select required value={form.type} onChange={(e) => set("type", e.target.value)} className={inputCls}>
              <option value="">Sélectionner...</option>
              {COMPANY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>

        {/* Secteur */}
        <AutocompleteInput
          resource="sectors"
          label="Secteur d'activité"
          placeholder="Ex : Technologie & Numérique"
          onChange={(opt) => set("sectorId", opt?.id ?? "")}
          renderOption={(opt) => (
            <span className="flex items-center gap-2">
              {opt.icon != null && <span>{String(opt.icon)}</span>}
              <span>{opt.name}</span>
            </span>
          )}
        />

        {/* Pays */}
        <AutocompleteInput
          resource="countries"
          label="Pays"
          placeholder="Ex : Cameroun"
          onChange={(opt) => { set("countryId", opt?.id ?? ""); set("cityId", ""); }}
        />

        {/* Ville */}
        <AutocompleteInput
          resource="cities"
          label="Ville"
          placeholder={form.countryId ? "Ex : Douala" : "Sélectionnez d'abord un pays"}
          extraParams={form.countryId ? { countryId: form.countryId } : {}}
          onChange={(opt) => set("cityId", opt?.id ?? "")}
        />

        {error && (
          <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading || isPending}
          className="w-full flex items-center justify-center gap-2 rounded-md bg-accent text-accent-foreground px-4 py-2.5 text-sm font-medium hover:bg-accent/90 disabled:opacity-60 transition">
          {(loading || isPending) && <Loader2 size={15} className="animate-spin" />}
          Créer mon compte recruteur
        </button>
      </form>

      <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <Link href={`/${locale}/login`} className="text-accent hover:underline font-medium">
          Se connecter
        </Link>
      </div>
    </div>
  );
}
