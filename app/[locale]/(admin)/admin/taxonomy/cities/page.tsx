import { prisma } from "@/lib/prisma";
import { CitiesClient } from "./cities-client";

export default async function AdminCitiesPage() {
  const [cities, countries] = await Promise.all([
    prisma.city.findMany({
      orderBy: [{ country: { name: "asc" } }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        countryId: true,
        country: { select: { name: true, isoCode: true } },
      },
    }),
    prisma.country.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, isoCode: true },
    }),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Villes</h1>
        <p className="text-sm text-muted-foreground mt-1">Gérez les villes disponibles dans la plateforme.</p>
      </div>
      <CitiesClient initialCities={cities} countries={countries} />
    </div>
  );
}
