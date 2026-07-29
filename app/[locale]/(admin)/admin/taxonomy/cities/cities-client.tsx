"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, X, Check, Loader2 } from "lucide-react";
import { createCity, updateCity, deleteCity } from "@/actions/admin";

interface City {
  id: string;
  name: string;
  slug: string;
  countryId: string;
  country: { name: string; isoCode: string };
}

interface Country {
  id: string;
  name: string;
  isoCode: string;
}

export function CitiesClient({
  initialCities,
  countries,
}: {
  initialCities: City[];
  countries: Country[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", countryId: "" });
  const [error, setError] = useState<string | null>(null);
  const [filterCountry, setFilterCountry] = useState("");

  const filtered = filterCountry
    ? initialCities.filter((c) => c.countryId === filterCountry)
    : initialCities;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        if (editingId) {
          await updateCity(editingId, formData);
          setEditingId(null);
        } else {
          await createCity(formData);
          setShowAddForm(false);
        }
        setFormData({ name: "", countryId: "" });
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Une erreur est survenue");
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Supprimer cette ville ?")) return;
    startTransition(async () => {
      try {
        await deleteCity(id);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur");
      }
    });
  }

  const FormFields = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-xs text-muted-foreground mb-1">Nom de la ville</label>
        <input
          required
          value={formData.name}
          onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
          className="w-full px-3 py-1.5 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>
      <div>
        <label className="block text-xs text-muted-foreground mb-1">Pays</label>
        <select
          required
          value={formData.countryId}
          onChange={(e) => setFormData((p) => ({ ...p, countryId: e.target.value }))}
          className="w-full px-3 py-1.5 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="">Sélectionner un pays</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.isoCode})</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <select
          value={filterCountry}
          onChange={(e) => setFilterCountry(e.target.value)}
          className="px-3 py-1.5 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="">Tous les pays</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button
          onClick={() => { setShowAddForm(true); setFormData({ name: "", countryId: "" }); }}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
        >
          <Plus size={15} />
          Ajouter
        </button>
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Nouvelle ville</span>
            <button type="button" onClick={() => setShowAddForm(false)}>
              <X size={16} className="text-muted-foreground" />
            </button>
          </div>
          <FormFields />
          <button type="submit" disabled={isPending} className="flex items-center gap-2 px-4 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 disabled:opacity-50">
            {isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            Enregistrer
          </button>
        </form>
      )}

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Ville</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Pays</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Slug</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-sm">Aucune ville</td></tr>
            ) : (
              filtered.map((city) => (
                <>
                  <tr key={city.id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="px-4 py-3 text-foreground">{city.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{city.country.name} ({city.country.isoCode})</td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{city.slug}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditingId(city.id); setFormData({ name: city.name, countryId: city.countryId }); }}
                          className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(city.id)}
                          disabled={isPending}
                          className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {editingId === city.id && (
                    <tr key={`edit-${city.id}`} className="bg-muted/10">
                      <td colSpan={4} className="px-4 py-3">
                        <form onSubmit={handleSubmit} className="space-y-3">
                          <FormFields />
                          <div className="flex gap-2">
                            <button type="submit" disabled={isPending} className="flex items-center gap-2 px-4 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 disabled:opacity-50">
                              {isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                              Mettre à jour
                            </button>
                            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-1.5 border rounded-lg text-sm text-muted-foreground hover:text-foreground">
                              Annuler
                            </button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.length} ville(s)</p>
    </div>
  );
}
