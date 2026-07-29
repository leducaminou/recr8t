import { prisma } from "@/lib/prisma";
import { SkillsClient } from "./skills-client";

export default async function AdminSkillsPage() {
  const skills = await prisma.skill.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, category: true },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Compétences</h1>
        <p className="text-sm text-muted-foreground mt-1">Gérez le référentiel de compétences disponibles dans la plateforme.</p>
      </div>
      <SkillsClient initialSkills={skills} />
    </div>
  );
}
