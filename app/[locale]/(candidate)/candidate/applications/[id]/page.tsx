import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  SUBMITTED:   { label: "Soumise",         color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  SHORTLISTED: { label: "Présélectionnée", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  INTERVIEW:   { label: "Entretien",       color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  REJECTED:    { label: "Refusée",         color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  HIRED:       { label: "Recruté(e)",      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ApplicationDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const candidate = await prisma.candidate.findUnique({ where: { userId: session.user.id } });
  if (!candidate) redirect(`/${locale}/candidate/dashboard`);

  const app = await prisma.application.findFirst({
    where: { id, candidateId: candidate.id },
    include: {
      job: { include: { company: true, contractType: true, country: true } },
      answers: { include: { question: true } },
      statusHistory: { orderBy: { changedAt: "asc" } },
      resumeVersion: true,
    },
  });

  if (!app) notFound();

  const st = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.SUBMITTED;

  return (
    <div className="max-w-2xl">
      <Link href={`/${locale}/candidate/applications`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft size={14} />
        Retour aux candidatures
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">{app.job.title}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{app.job.company.name} · {app.job.country.name}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
            {st.label}
          </span>
          <span className="text-xs text-muted-foreground">
            Postulé le {new Date(app.submittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
          </span>
        </div>
      </div>

      {/* Historique des statuts */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">Historique</h2>
        <div className="space-y-3">
          {app.statusHistory.map((h, i) => {
            const hSt = STATUS_CONFIG[h.toStatus];
            const isLast = i === app.statusHistory.length - 1;
            return (
              <div key={h.id} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isLast ? "bg-accent" : "bg-muted border border-border"}`}>
                    {isLast ? <CheckCircle2 size={14} className="text-white" /> : <Clock size={11} className="text-muted-foreground" />}
                  </div>
                  {i < app.statusHistory.length - 1 && <div className="w-px h-6 bg-border mt-1" />}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${hSt?.color ?? ""}`}>
                      {hSt?.label ?? h.toStatus}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(h.changedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CV utilisé */}
      <div className="mb-8 p-4 rounded-xl border border-border">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">CV envoyé</p>
        <p className="text-sm text-foreground">{app.resumeVersion.label ?? `CV v${app.resumeVersion.versionNumber}`}</p>
      </div>

      {/* Réponses aux questions */}
      {app.answers.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">Vos réponses</h2>
          <div className="space-y-4">
            {app.answers.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-border">
                <p className="text-xs font-medium text-muted-foreground mb-1">{a.question.text}</p>
                <p className="text-sm text-foreground">{a.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
