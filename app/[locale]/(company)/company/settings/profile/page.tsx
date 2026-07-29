import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { CompanyProfileForm } from "./company-profile-form";

export default async function CompanySettingsProfilePage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: {
      company: {
        include: {
          members: { include: { user: { select: { id: true, name: true, email: true } } } },
        },
      },
    },
  });

  if (!membership) redirect(`/${locale}/login`);

  const company = membership.company;

  const [sectors, countries, cities] = await Promise.all([
    prisma.sector.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true, icon: true } }),
    prisma.country.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, isoCode: true } }),
    company.countryId
      ? prisma.city.findMany({ where: { countryId: company.countryId }, orderBy: { name: "asc" }, select: { id: true, name: true } })
      : Promise.resolve([]),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Profil de l&apos;entreprise</h1>
        <p className="text-sm text-muted-foreground mt-1">Informations publiques de votre organisation.</p>
      </div>
      <CompanyProfileForm
        company={{
          id: company.id,
          name: company.name,
          description: company.description ?? "",
          phone: company.phone ?? "",
          website: company.website ?? "",
          logo: company.logo ?? "",
          size: company.size ?? "",
          sectorId: company.sectorId ?? "",
          countryId: company.countryId ?? "",
          cityId: company.cityId ?? "",
        }}
        canEdit={membership.role === "OWNER" || membership.role === "ADMIN"}
        sectors={sectors}
        countries={countries}
        initialCities={cities}
      />
    </div>
  );
}
