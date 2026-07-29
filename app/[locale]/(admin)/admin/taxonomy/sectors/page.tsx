import { prisma } from "@/lib/prisma";
import { SectorsClient } from "./sectors-client";

export default async function AdminSectorsPage() {
  const sectors = await prisma.sector.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, icon: true },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Secteurs d'activité</h1>
        <p className="text-sm text-muted-foreground mt-1">Gérez les secteurs d'activité disponibles dans la plateforme.</p>
      </div>
      <SectorsClient initialSectors={sectors} />
    </div>
  );
}
