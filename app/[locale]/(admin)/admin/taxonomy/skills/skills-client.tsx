"use client";

import { useRouter } from "next/navigation";
import { TaxonomyTable } from "@/components/admin/taxonomy-table";
import { createSkill, updateSkill, deleteSkill } from "@/actions/admin";

interface Skill {
  id: string;
  name: string;
  slug: string;
  category: string | null;
}

export function SkillsClient({ initialSkills }: { initialSkills: Skill[] }) {
  const router = useRouter();

  async function handleAdd(data: Record<string, string>) {
    await createSkill({ name: data.name!, category: data.category });
    router.refresh();
  }

  async function handleEdit(id: string, data: Record<string, string>) {
    await updateSkill(id, { name: data.name!, category: data.category });
    router.refresh();
  }

  async function handleDelete(id: string) {
    await deleteSkill(id);
    router.refresh();
  }

  return (
    <TaxonomyTable
      title="Compétences"
      items={initialSkills.map((s) => ({ ...s, category: s.category ?? "" }))}
      columns={[
        { key: "name", label: "Nom" },
        { key: "category", label: "Catégorie" },
        { key: "slug", label: "Slug" },
      ]}
      addFields={[
        { key: "name", label: "Compétence", required: true },
        { key: "category", label: "Catégorie", required: false },
      ]}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}
