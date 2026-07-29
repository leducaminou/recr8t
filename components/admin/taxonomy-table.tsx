"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2, Plus, X, Check, Loader2 } from "lucide-react";

interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface TaxonomyTableProps<T extends { id: string }> {
  title: string;
  items: T[];
  columns: Column<T>[];
  onAdd: (data: Record<string, string>) => Promise<void>;
  onEdit: (id: string, data: Record<string, string>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  addFields: { key: string; label: string; type?: string; required?: boolean }[];
}

export function TaxonomyTable<T extends { id: string; name: string }>({
  title,
  items,
  columns,
  onAdd,
  onEdit,
  onDelete,
  addFields,
}: TaxonomyTableProps<T>) {
  const [isPending, startTransition] = useTransition();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  function openAdd() {
    setFormData({});
    setEditingId(null);
    setShowAddForm(true);
    setError(null);
  }

  function openEdit(item: T) {
    const data: Record<string, string> = {};
    addFields.forEach((f) => {
      data[f.key] = (item as Record<string, unknown>)[f.key] as string ?? "";
    });
    setFormData(data);
    setEditingId(item.id);
    setShowAddForm(false);
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        if (editingId) {
          await onEdit(editingId, formData);
          setEditingId(null);
        } else {
          await onAdd(formData);
          setShowAddForm(false);
        }
        setFormData({});
      } catch (err) {
        setError(err instanceof Error ? err.message : "Une erreur est survenue");
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Supprimer cet élément ?")) return;
    startTransition(async () => {
      try {
        await onDelete(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors de la suppression");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
        >
          <Plus size={15} />
          Ajouter
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Add form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Nouvel élément</span>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {addFields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs text-muted-foreground mb-1">{field.label}</label>
                <input
                  type={field.type ?? "text"}
                  required={field.required !== false}
                  value={formData[field.key] ?? ""}
                  onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full px-3 py-1.5 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition disabled:opacity-50"
          >
            {isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            Enregistrer
          </button>
        </form>
      )}

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              {columns.map((col) => (
                <th key={String(col.key)} className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {col.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-muted-foreground text-sm">
                  Aucun élément
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <>
                  <tr key={item.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                    {columns.map((col) => (
                      <td key={String(col.key)} className="px-4 py-3 text-foreground">
                        {col.render ? col.render(item) : String((item as Record<string, unknown>)[String(col.key)] ?? "")}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={isPending}
                          className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-950 text-muted-foreground hover:text-red-600 transition disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {editingId === item.id && (
                    <tr key={`edit-${item.id}`} className="bg-muted/10">
                      <td colSpan={columns.length + 1} className="px-4 py-3">
                        <form onSubmit={handleSubmit} className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {addFields.map((field) => (
                              <div key={field.key}>
                                <label className="block text-xs text-muted-foreground mb-1">{field.label}</label>
                                <input
                                  type={field.type ?? "text"}
                                  required={field.required !== false}
                                  value={formData[field.key] ?? ""}
                                  onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                  className="w-full px-3 py-1.5 text-sm border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={isPending}
                              className="flex items-center gap-2 px-4 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition disabled:opacity-50"
                            >
                              {isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                              Mettre à jour
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-4 py-1.5 border rounded-lg text-sm text-muted-foreground hover:text-foreground transition"
                            >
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

      <p className="text-xs text-muted-foreground">{items.length} élément(s)</p>
    </div>
  );
}
