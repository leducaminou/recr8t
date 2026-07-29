import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getLocale } from "next-intl/server";
import type { Metadata } from "next";
import {
  MapPin, Briefcase, Monitor, BadgeCheck, GraduationCap,
  Clock, Banknote, Building2, Globe, Eye, Users, TrendingUp,
  Calendar, ChevronRight, CheckCircle2, AlertCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ApplyButtonClient } from "./apply-button-client";
import { AdminJobActionsClient } from "./admin-job-actions-client";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await prisma.job.findUnique({
    where: { slug },
    include: { company: { select: { name: true } } },
  });
  if (!job) return { title: "Offre introuvable" };
  return {
    title: `${job.title} — ${job.company.name} | Recr8t`,
    description: `${job.title} chez ${job.company.name}. Postulez maintenant sur Recr8t.`,
  };
}

const CONTRACT_COLORS: Record<string, string> = {
  cdi: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  cdd: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  stage: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400",
  alternance: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
  freelance: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
};

function formatSalary(min: number | null, max: number | null, currency: string | null): string {
  if (!min && !max) return "Non précisé";
  const fmt = (n: number) => n.toLocaleString("fr-FR");
  if (min && max) return `${fmt(min)} – ${fmt(max)} ${currency ?? "XAF"} / mois`;
  if (min) return `${fmt(min)}+ ${currency ?? "XAF"} / mois`;
  return `≤ ${fmt(max!)} ${currency ?? "XAF"} / mois`;
}

function daysUntilExpiry(date: Date | null): { label: string; urgent: boolean } | null {
  if (!date) return null;
  const diff = Math.ceil((date.getTime() - Date.now()) / 86400000);
  if (diff <= 0) return { label: "Expiré", urgent: true };
  if (diff <= 7) return { label: `Expire dans ${diff} jour${diff > 1 ? "s" : ""}`, urgent: true };
  return { label: `Expire le ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`, urgent: false };
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getLocale();
  const session = await getServerSession(authOptions);

  const job = await prisma.job.findUnique({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      company: {
        select: {
          id: true, name: true, slug: true, logo: true, description: true,
          website: true, size: true, type: true, status: true, countryId: true,
        },
      },
      jobCategory: { include: { sector: { select: { name: true } } } },
      contractType: { select: { name: true, slug: true } },
      experienceLevel: { select: { name: true } },
      educationLevel: { select: { name: true } },
      country: { select: { name: true } },
      city: { select: { name: true } },
      skills: { include: { skill: { select: { id: true, name: true } } }, orderBy: { isRequired: "desc" } },
      questions: { orderBy: { order: "asc" } },
      _count: { select: { applications: true } },
    },
  });

  if (!job) notFound();

  await prisma.job.update({ where: { id: job.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  const isAdminOrSuperAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";
  const isCompanyMember = session?.user?.role === "COMPANY_MEMBER";
  const isNonCandidate = isAdminOrSuperAdmin || isCompanyMember;

  let matchScore: number | null = null;
  let candidateId: string | null = null;
  let hasAlreadyApplied = false;
  let existingApplicationId: string | null = null;
  let isFavorite = false;

  if (session?.user?.id && !isNonCandidate) {
    const candidate = await prisma.candidate.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (candidate) {
      candidateId = candidate.id;

      const [score, existing, fav] = await Promise.all([
        prisma.matchScore.findUnique({
          where: { candidateId_jobId: { candidateId: candidate.id, jobId: job.id } },
          select: { score: true },
        }),
        prisma.application.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: candidate.id } },
          select: { id: true },
        }),
        prisma.candidateFavorite.findUnique({
          where: { candidateId_jobId: { candidateId: candidate.id, jobId: job.id } },
          select: { id: true },
        }),
      ]);

      matchScore = score ? Math.round(score.score) : null;
      hasAlreadyApplied = !!existing;
      existingApplicationId = existing?.id ?? null;
      isFavorite = !!fav;
    }
  }

  const relatedJobs = await prisma.job.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      jobCategoryId: job.jobCategoryId,
      NOT: { id: job.id },
    },
    take: 4,
    orderBy: { publishedAt: "desc" },
    include: {
      company: { select: { name: true, logo: true, status: true } },
      contractType: { select: { name: true } },
      country: { select: { name: true } },
      city: { select: { name: true } },
    },
  });

  const expiry = daysUntilExpiry(job.expiresAt);
  const contractColor = CONTRACT_COLORS[job.contractType.slug ?? ""] ?? "bg-accent/10 text-accent";
  const companyJobsCount = await prisma.job.count({
    where: { companyId: job.company.id, status: "PUBLISHED", deletedAt: null, NOT: { id: job.id } },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6" aria-label="Breadcrumb">
        <Link href={`/${locale}`} className="hover:text-foreground transition-colors">Accueil</Link>
        <ChevronRight size={12} />
        <Link href={`/${locale}/jobs`} className="hover:text-foreground transition-colors">Offres d&apos;emploi</Link>
        <ChevronRight size={12} />
        <span className="text-foreground truncate max-w-[200px]">{job.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Main column ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Job header card */}
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-start gap-4">
              <Link href={`/${locale}/companies/${job.company.slug}`} className="shrink-0">
                <div className="w-14 h-14 rounded-xl border border-border bg-muted flex items-center justify-center overflow-hidden hover:border-accent/40 transition-colors">
                  {job.company.logo ? (
                    <Image src={job.company.logo} alt={job.company.name} width={56} height={56} className="object-contain" />
                  ) : (
                    <Building2 size={24} className="text-muted-foreground" />
                  )}
                </div>
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h1 className="text-xl font-bold text-foreground leading-tight">{job.title}</h1>
                    <div className="flex items-center gap-2 mt-1">
                      <Link href={`/${locale}/companies/${job.company.slug}`} className="text-sm text-muted-foreground hover:text-accent transition-colors">
                        {job.company.name}
                      </Link>
                      {job.company.status === "VERIFIED" && (
                        <BadgeCheck size={14} className="text-emerald-500" />
                      )}
                    </div>
                  </div>

                  {matchScore !== null && (
                    <div className="text-center shrink-0">
                      <div className={`text-lg font-bold px-3 py-1 rounded-lg ${matchScore >= 75 ? "bg-emerald-100 text-emerald-700" : matchScore >= 50 ? "bg-accent/10 text-accent" : "bg-orange-100 text-orange-700"}`}>
                        {matchScore}%
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-0.5">compatible</p>
                    </div>
                  )}
                </div>

                {/* Quick tags */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${contractColor}`}>
                    <Briefcase size={11} />
                    {job.contractType.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                    <MapPin size={11} />
                    {job.city ? `${job.city.name}, ${job.country.name}` : job.country.name}
                  </span>
                  {job.isRemote && (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 font-medium">
                      <Monitor size={11} />
                      Télétravail
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                    <TrendingUp size={11} />
                    {job.experienceLevel.name}
                  </span>
                  {job.educationLevel && (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                      <GraduationCap size={11} />
                      {job.educationLevel.name}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t border-border">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Eye size={13} />
                <span>{job.viewCount} vues</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Users size={13} />
                <span>{job._count.applications} candidature{job._count.applications > 1 ? "s" : ""}</span>
              </div>
              {job.publishedAt && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock size={13} />
                  <span>Publié le {new Date(job.publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
                </div>
              )}
              {expiry && (
                <div className={`flex items-center gap-1.5 text-xs font-medium ${expiry.urgent ? "text-destructive" : "text-muted-foreground"}`}>
                  <Calendar size={13} />
                  <span>{expiry.label}</span>
                </div>
              )}
            </div>
          </div>

          {/* Salary */}
          {(job.salaryMin || job.salaryMax) && (
            <div className="rounded-xl border border-border bg-card p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <Banknote size={18} className="text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rémunération</p>
                <p className="text-base font-bold text-foreground">
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                </p>
              </div>
            </div>
          )}

          {/* Description */}
          {job.description && (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Description du poste</h2>
              <div
                className="prose prose-sm max-w-none text-muted-foreground prose-headings:text-foreground prose-headings:font-semibold prose-strong:text-foreground prose-ul:pl-4 prose-li:marker:text-accent"
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>
          )}

          {/* Missions */}
          {job.missions && (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Missions & responsabilités</h2>
              <div
                className="prose prose-sm max-w-none text-muted-foreground prose-headings:text-foreground prose-headings:font-semibold prose-strong:text-foreground prose-ul:pl-4 prose-li:marker:text-accent"
                dangerouslySetInnerHTML={{ __html: job.missions }}
              />
            </div>
          )}

          {/* Requirements */}
          {job.requirements && (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Profil recherché</h2>
              <div
                className="prose prose-sm max-w-none text-muted-foreground prose-headings:text-foreground prose-headings:font-semibold prose-strong:text-foreground prose-ul:pl-4 prose-li:marker:text-accent"
                dangerouslySetInnerHTML={{ __html: job.requirements }}
              />
            </div>
          )}

          {/* Skills */}
          {job.skills.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Compétences requises</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((js) => (
                  <span
                    key={js.skill.id}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-medium ${
                      js.isRequired
                        ? "bg-accent/10 border-accent/30 text-accent"
                        : "bg-secondary border-border text-secondary-foreground"
                    }`}
                  >
                    {js.isRequired && <CheckCircle2 size={11} />}
                    {js.skill.name}
                    {!js.isRequired && <span className="text-muted-foreground font-normal">(apprécié)</span>}
                  </span>
                ))}
              </div>
              {job.skills.some((s) => !s.isRequired) && (
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
                  <CheckCircle2 size={11} className="text-accent" /> Compétence requise
                  <span className="ml-2 border border-border rounded-full px-2 py-0.5 text-[10px]">Appréciée</span>
                </p>
              )}
            </div>
          )}

          {/* Questions */}
          {job.questions.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold text-foreground mb-2">Questions à la candidature</h2>
              <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5">
                <AlertCircle size={12} />
                Vous devrez répondre à {job.questions.length} question{job.questions.length > 1 ? "s" : ""} lors de votre candidature.
              </p>
              <div className="space-y-2">
                {job.questions.map((q, i) => (
                  <div key={q.id} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <span className="w-5 h-5 rounded-full bg-accent/10 text-accent text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{q.text}</span>
                    {q.isRequired && <span className="text-destructive text-xs shrink-0">*</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-4 lg:col-span-1">

          {/* Apply CTA — sticky */}
          <div className="sticky top-24 space-y-3">
            {isAdminOrSuperAdmin ? (
              <AdminJobActionsClient
                jobId={job.id}
                jobTitle={job.title}
                jobStatus={job.status}
                locale={locale}
              />
            ) : !isNonCandidate ? (
              <ApplyButtonClient
                jobId={job.id}
                jobSlug={job.slug}
                jobTitle={job.title}
                companyName={job.company.name}
                locale={locale}
                isLoggedIn={!!session}
                hasAlreadyApplied={hasAlreadyApplied}
                applicationId={existingApplicationId}
                isFavorite={isFavorite}
                candidateId={candidateId}
              />
            ) : (
              <div className="rounded-xl border border-border bg-card p-5 text-center">
                <p className="text-sm text-muted-foreground">Vue entreprise — pas de candidature possible</p>
              </div>
            )}
          </div>

          {/* Company card */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">À propos de l&apos;entreprise</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center overflow-hidden shrink-0">
                {job.company.logo ? (
                  <Image src={job.company.logo} alt={job.company.name} width={40} height={40} className="object-contain" />
                ) : (
                  <Building2 size={16} className="text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{job.company.name}</p>
                {job.company.status === "VERIFIED" && (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-600">
                    <BadgeCheck size={11} /> Entreprise vérifiée
                  </span>
                )}
              </div>
            </div>

            {job.company.description && (
              <p className="text-xs text-muted-foreground line-clamp-3 mb-3">{job.company.description}</p>
            )}

            {job.company.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors mb-3"
              >
                <Globe size={12} /> {job.company.website.replace(/^https?:\/\//, "")}
              </a>
            )}

            <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3 mt-1">
              <span>{companyJobsCount} autre{companyJobsCount > 1 ? "s" : ""} offre{companyJobsCount > 1 ? "s" : ""}</span>
              <Link href={`/${locale}/companies/${job.company.slug}`} className="flex items-center gap-1 text-accent hover:underline">
                Voir le profil <ChevronRight size={12} />
              </Link>
            </div>
          </div>

          {/* Job info summary */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Détails de l&apos;offre</h3>
            <dl className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Briefcase size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-[11px] text-muted-foreground">Contrat</dt>
                  <dd className="text-xs font-medium text-foreground">{job.contractType.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-[11px] text-muted-foreground">Localisation</dt>
                  <dd className="text-xs font-medium text-foreground">
                    {job.city ? `${job.city.name}, ${job.country.name}` : job.country.name}
                    {job.isRemote && " · Remote"}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <TrendingUp size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-[11px] text-muted-foreground">Expérience</dt>
                  <dd className="text-xs font-medium text-foreground">{job.experienceLevel.name}</dd>
                </div>
              </div>
              {job.educationLevel && (
                <div className="flex items-start gap-2.5">
                  <GraduationCap size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Formation</dt>
                    <dd className="text-xs font-medium text-foreground">{job.educationLevel.name}</dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <Building2 size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-[11px] text-muted-foreground">Secteur</dt>
                  <dd className="text-xs font-medium text-foreground">{job.jobCategory.sector.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Briefcase size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-[11px] text-muted-foreground">Métier</dt>
                  <dd className="text-xs font-medium text-foreground">{job.jobCategory.name}</dd>
                </div>
              </div>
              {(job.salaryMin || job.salaryMax) && (
                <div className="flex items-start gap-2.5">
                  <Banknote size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Salaire</dt>
                    <dd className="text-xs font-medium text-foreground">
                      {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </div>

          {/* Related jobs */}
          {relatedJobs.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Offres similaires</h3>
              <div className="space-y-3">
                {relatedJobs.map((rj) => (
                  <Link
                    key={rj.id}
                    href={`/${locale}/jobs/${rj.slug}`}
                    className="group flex items-start gap-2.5 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-8 h-8 rounded-lg border border-border bg-muted flex items-center justify-center overflow-hidden shrink-0">
                      {rj.company.logo ? (
                        <Image src={rj.company.logo} alt={rj.company.name} width={32} height={32} className="object-contain" />
                      ) : (
                        <Building2 size={13} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground group-hover:text-accent transition-colors truncate">{rj.title}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{rj.company.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4 font-normal">{rj.contractType.name}</Badge>
                        <span className="text-[10px] text-muted-foreground">{rj.city ? rj.city.name : rj.country.name}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <Link href={`/${locale}/jobs?jobCategoryId=${job.jobCategoryId}`} className="flex items-center gap-1 text-xs text-accent hover:underline mt-4">
                Voir toutes les offres similaires <ChevronRight size={12} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
