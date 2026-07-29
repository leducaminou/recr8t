import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { FileText } from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  SUBMITTED:   { label: "Soumise",         color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  SHORTLISTED: { label: "Présélectionnée", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  INTERVIEW:   { label: "Entretien",       color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  REJECTED:    { label: "Refusée",         color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  HIRED:       { label: "Recruté(e)",      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
};

export default async function CandidateApplicationsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } });
  if (!candidate) redirect(`/${locale}/candidate/dashboard`);

  const applications = await prisma.application.findMany({
    where: { candidateId: candidate.id },
    include: {
      job: {
        include: {
          company: true,
          country: true,
          contractType: true,
        },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Mes candidatures</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{applications.length} candidature(s)</p>
      </div>

      {applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center mb-4">
            <FileText size={24} className="text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">Aucune candidature</p>
          <p className="text-xs text-muted-foreground mb-4">Découvrez les offres disponibles et postulez.</p>
          <Link href={`/${locale}/jobs`} className="text-sm text-accent hover:underline">
            Parcourir les offres
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Offre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Entreprise</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {applications.map((app) => {
                const st = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.SUBMITTED;
                return (
                  <tr key={app.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        href={`/${locale}/candidate/applications/${app.id}`}
                        className="text-sm font-medium text-foreground hover:text-accent transition-colors"
                      >
                        {app.job.title}
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5">{app.job.contractType.name} · {app.job.country.name}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-foreground">{app.job.company.name}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-sm text-muted-foreground">
                        {new Date(app.submittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
                        {st.label}
                      </span>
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
