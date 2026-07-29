import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { AdminJobsClient } from "./admin-jobs-client";

export default async function AdminJobsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}/dashboard`);
  }

  const jobs = await prisma.job.findMany({
    where: { deletedAt: null },
    include: {
      company: true,
      jobCategory: true,
      country: true,
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Modération des offres</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Gérer et modérer les offres publiées</p>
      </div>
      <AdminJobsClient jobs={jobs.map((j) => ({
        id: j.id,
        title: j.title,
        slug: j.slug,
        status: j.status,
        company: { name: j.company.name },
        jobCategory: { name: j.jobCategory.name },
        country: { name: j.country.name },
        publishedAt: j.publishedAt,
        viewCount: j.viewCount,
        applicationsCount: j._count.applications,
      }))} />
    </div>
  );
}
