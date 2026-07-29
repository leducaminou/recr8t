import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { Plus, FileEdit, Users, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JobActionsClient } from "./job-actions-client";
import { JobStatusActionsClient } from "./job-status-actions-client";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "Brouillon", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  PUBLISHED: { label: "Publiée", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" },
  CLOSED: { label: "Clôturée", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  EXPIRED: { label: "Expirée", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  SUSPENDED: { label: "Suspendue", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
};

export default async function CompanyJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; cursor?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const params = await searchParams;

  const member = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });

  if (!member) redirect(`/${locale}/company/dashboard`);

  const statusFilter = params.status as "DRAFT" | "PUBLISHED" | "CLOSED" | "EXPIRED" | undefined;
  const PAGE_SIZE = 20;

  const jobs = await prisma.job.findMany({
    where: {
      companyId: member.companyId,
      deletedAt: null,
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    include: {
      jobCategory: true,
      contractType: true,
      country: true,
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE,
    ...(params.cursor ? { skip: 1, cursor: { id: params.cursor } } : {}),
  });

  const statusCounts = await prisma.job.groupBy({
    by: ["status"],
    where: { companyId: member.companyId, deletedAt: null },
    _count: true,
  });

  const counts = Object.fromEntries(statusCounts.map((s) => [s.status, s._count]));

  const FILTERS = [
    { key: undefined, label: "Toutes" },
    { key: "PUBLISHED", label: "Publiées" },
    { key: "DRAFT", label: "Brouillons" },
    { key: "CLOSED", label: "Clôturées" },
    { key: "EXPIRED", label: "Expirées" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mes offres</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gérez vos offres d'emploi
          </p>
        </div>
        {["OWNER", "ADMIN", "RECRUITER"].includes(member.role) && (
          <Link
            href={`/${locale}/company/jobs/new`}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
          >
            <Plus size={15} />
            Nouvelle offre
          </Link>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-border">
        {FILTERS.map((f) => (
          <Link
            key={f.key ?? "all"}
            href={f.key ? `?status=${f.key}` : "?"}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              statusFilter === f.key
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
            {f.key && counts[f.key] ? (
              <span className="ml-1.5 text-xs bg-muted rounded-full px-1.5 py-0.5">{counts[f.key]}</span>
            ) : null}
          </Link>
        ))}
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center mb-4">
            <FileEdit size={24} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">Aucune offre trouvée</p>
          <p className="text-xs text-muted-foreground">
            {statusFilter ? "Aucune offre dans ce statut." : "Créez votre première offre d'emploi."}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Offre
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                  Statut
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                  <Users size={13} className="inline" /> Candidatures
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                  <Eye size={13} className="inline" /> Vues
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">
                  Expiration
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                  Actions
                </th>
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {jobs.map((job) => {
                const st = STATUS_LABELS[job.status] ?? STATUS_LABELS.DRAFT;
                return (
                  <tr key={job.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-4 py-3">
                      <div>
                        <Link
                          href={`/${locale}/company/jobs/${job.id}`}
                          className="text-sm font-medium text-foreground hover:text-accent transition-colors"
                        >
                          {job.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">{job.jobCategory.name}</span>
                          <span className="text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">{job.contractType.name}</span>
                          <span className="text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">{job.country.name}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-foreground hidden lg:table-cell">
                      {job._count.applications}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-muted-foreground hidden lg:table-cell">
                      {job.viewCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground hidden xl:table-cell">
                      {job.expiresAt
                        ? new Date(job.expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {["OWNER", "ADMIN", "RECRUITER"].includes(member.role) && (
                        <JobStatusActionsClient
                          jobId={job.id}
                          status={job.status}
                          locale={locale}
                          size="sm"
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <JobActionsClient
                        jobId={job.id}
                        status={job.status}
                        locale={locale}
                        canEdit={["OWNER", "ADMIN", "RECRUITER"].includes(member.role)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
