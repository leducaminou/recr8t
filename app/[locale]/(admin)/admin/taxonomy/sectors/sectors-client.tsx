"use client";

import { useRouter } from "next/navigation";
import { TaxonomyTable } from "@/components/admin/taxonomy-table";
import { createSector, updateSector, deleteSector } from "@/actions/admin";

interface Sector {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export function SectorsClient({ initialSectors }: { initialSectors: Sector[] }) {
  const router = useRouter();

  async function handleAdd(data: Record<string, string>) {
    await createSector({ name: data.name!, icon: data.icon });
    router.refresh();
  }

  async function handleEdit(id: string, data: Record<string, string>) {
    await updateSector(id, { name: data.name!, icon: data.icon });
    router.refresh();
  }

  async function handleDelete(id: string) {
    await deleteSector(id);
    router.refresh();
  }

  return (
    <TaxonomyTable
      title="Secteurs"
      items={initialSectors}
      columns={[
        { key: "icon", label: "Icône" },
        { key: "name", label: "Nom" },
        { key: "slug", label: "Slug" },
      ]}
      addFields={[
        { key: "name", label: "Nom", required: true },
        { key: "icon", label: "Icône (emoji)", required: false },
      ]}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}
