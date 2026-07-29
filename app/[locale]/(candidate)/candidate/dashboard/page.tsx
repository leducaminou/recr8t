import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { getDateLocale } from "@/lib/date-locale";
import {
  Briefcase, Star, ClipboardList, ShieldCheck,
  TrendingUp, MapPin, Building2, ArrowRight, Sparkles,
  Award, CheckCircle2,
} from "lucide-react";
import { OnboardingChecklist } from "@/components/candidate/onboarding-checklist";
import { CircularProgressScore } from "@/components/candidate/circular-progress-score";

export default async function CandidateDashboard() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  const t = await getTranslations("candidate.dashboard");
  const tApp = await getTranslations("candidate.applications");
  const tOnboard = await getTranslations("candidate.onboarding");
  const tBadges = await getTranslations("candidate.badges");

  if (!session) redirect(`/${locale}/login`);

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    include: {
      resumeVersions: { where: { status: "PUBLISHED" }, select: { id: true } },
      skills:         { select: { id: true } },
      experiences:    { select: { id: true } },
      educations:     { select: { id: true } },
      badges:         { select: { type: true } },
    },
  });

  if (!candidate) redirect(`/${locale}/login`);

  const base = `/${locale}/candidate`;
  const dateLocale = getDateLocale(locale);

  const [
    applicationsCount,
    favoritesCount,
    recentApplications,
    topMatches,
  ] = await Promise.all([
    prisma.application.count({ where: { candidateId: candidate.id } }),
    prisma.candidateFavorite.count({ where: { candidateId: candidate.id } }),
    prisma.application.findMany({
      where: { candidateId: candidate.id },
      orderBy: { submittedAt: "desc" },
      take: 5,
      include: {
        job: {
          include: {
            company: { select: { name: true, logo: true } },
            contractType: { select: { name: true } },
            country: { select: { name: true } },
          },
        },
      },
    }),
    prisma.matchScore.findMany({
      where: { candidateId: candidate.id, score: { gte: 0.4 } },
      orderBy: { score: "desc" },
      take: 6,
      include: {
        job: {
          include: {
            company: { select: { name: true, logo: true, status: true } },
            jobCategory: { select: { name: true } },
            contractType: { select: { name: true } },
            country: { select: { name: true } },
            city: { select: { name: true } },
            skills: { include: { skill: { select: { name: true } } }, take: 3 },
          },
        },
      },
    }),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { image: true },
  });

  const hasPublishedCv = candidate.resumeVersions.length > 0;

  const checklistItems = [
    { label: tOnboard("steps.cv"),         done: hasPublishedCv,                  href: `${base}/resume`, points: 40 },
    { label: tOnboard("steps.skillsMin"),  done: candidate.skills.length >= 3,    href: `${base}/profile`, points: 20 },
    { label: tOnboard("steps.experience"), done: candidate.experiences.length >= 1, href: `${base}/profile`, points: 20 },
    { label: tOnboard("steps.education"),  done: candidate.educations.length >= 1, href: `${base}/profile`, points: 10 },
    { label: tOnboard("steps.photo"),      done: !!user?.image,                   href: `${base}/profile`, points: 10 },
  ];

  const onboardingTitle = tOnboard("title");
  const onboardingStepsLabel = tOnboard("stepsCompleted", {
    done: checklistItems.filter((i) => i.done).length,
    total: checklistItems.length,
  });

  const firstName = candidate.firstName ?? session.user.email?.split("@")[0] ?? "—";
  const kycStatus = candidate.kycStatus;
  const validMatches = topMatches.filter((m) => m.job.status === "PUBLISHED" && !m.job.deletedAt);

  const statusColorMap: Record<string, string> = {
    SUBMITTED:   "bg-muted text-muted-foreground",
    SHORTLISTED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    INTERVIEW:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    REJECTED:    "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    HIRED:       "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  };

  const badgeIconMap: Record<string, React.ReactNode> = {
    PROFILE_COMPLETE: <CheckCircle2 size={13} />,
    CV_VERIFIED:      <ShieldCheck size={13} />,
    TOP_CANDIDATE:    <Award size={13} />,
  };
  const badgeBgMap: Record<string, string> = {
    PROFILE_COMPLETE: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    CV_VERIFIED:      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    TOP_CANDIDATE:    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  };

  return (
    <div className="space-y-8">
      {/* ── Greeting ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t("greeting", { name: firstName })}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("greetingSubtitle")}
          </p>
        </div>
        {candidate.badges.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {candidate.badges.map((b) => {
              const icon = badgeIconMap[b.type];
              const bg   = badgeBgMap[b.type];
              if (!bg) return null;
              return (
                <span key={b.type} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg}`}>
                  {icon}
                  {tBadges(b.type as any)}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* ── KYC Alerts ────────────────────────────────────────────────── */}
      {kycStatus === "NOT_SUBMITTED" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-3.5 flex items-start gap-3">
          <ShieldCheck size={18} className="text-amber-600 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
              {t("kyc.notSubmitted")}
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              {t("kyc.notSubmittedDesc")}
            </p>
          </div>
          <Link
            href={`${base}/kyc`}
            className="shrink-0 text-xs px-3 py-1.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium"
          >
            {t("kyc.verify")}
          </Link>
        </div>
      )}

      {kycStatus === "REJECTED" && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-800 px-4 py-3.5 flex items-start gap-3">
          <ShieldCheck size={18} className="text-red-600 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-900 dark:text-red-200">
              {t("kyc.rejected")}
            </p>
            {candidate.kycRejectedReason && (
              <p className="text-xs text-red-700 dark:text-red-400 mt-0.5 line-clamp-2">
                {candidate.kycRejectedReason}
              </p>
            )}
          </div>
          <Link href={`${base}/kyc`} className="shrink-0 text-xs px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium">
            {t("kyc.resubmit")}
          </Link>
        </div>
      )}

      {kycStatus === "PENDING" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 px-4 py-3.5 flex items-center gap-3">
          <ShieldCheck size={18} className="text-blue-600 shrink-0" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            {t("kyc.pending")}
          </p>
        </div>
      )}

      {/* ── KPI + Profile Score ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="col-span-2 lg:col-span-1 rounded-xl border bg-card p-5 flex flex-col items-center justify-center gap-3">
          <CircularProgressScore
            score={candidate.completenessScore}
            size={100}
            strokeWidth={8}
            label={t("profileScore")}
          />
        </div>

        <Link href={`${base}/applications`} className="rounded-xl border bg-card p-5 flex items-center gap-4 hover:border-accent/40 transition-colors group">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
            <ClipboardList size={18} className="text-accent" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold text-foreground">{applicationsCount}</p>
            <p className="text-xs text-muted-foreground">{t("applications", { count: applicationsCount })}</p>
          </div>
        </Link>

        <Link href={`${base}/favorites`} className="rounded-xl border bg-card p-5 flex items-center gap-4 hover:border-accent/40 transition-colors group">
          <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center shrink-0 group-hover:bg-yellow-500/20 transition-colors">
            <Star size={18} className="text-yellow-500" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold text-foreground">{favoritesCount}</p>
            <p className="text-xs text-muted-foreground">{t("favorites", { count: favoritesCount })}</p>
          </div>
        </Link>

        <Link href={`${base}/resume`} className="rounded-xl border bg-card p-5 flex items-center gap-4 hover:border-accent/40 transition-colors group">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/20 transition-colors">
            <Briefcase size={18} className="text-emerald-500" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold text-foreground">{candidate.resumeVersions.length}</p>
            <p className="text-xs text-muted-foreground">{t("cvs", { count: candidate.resumeVersions.length })}</p>
          </div>
        </Link>
      </div>

      {/* ── Main grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <OnboardingChecklist
            score={candidate.completenessScore}
            items={checklistItems}
            title={onboardingTitle}
            stepsLabel={onboardingStepsLabel}
          />
        </div>

        <div className="lg:col-span-2 rounded-xl border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">{t("recentApplications.title")}</h2>
            <Link href={`${base}/applications`} className="text-xs text-accent hover:underline flex items-center gap-1">
              {t("recentApplications.viewAll")} <ArrowRight size={12} />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                <ClipboardList size={20} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">{t("recentApplications.empty")}</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">{t("recentApplications.emptyDesc")}</p>
              <Link
                href={`/${locale}/jobs`}
                className="text-xs px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition font-medium"
              >
                {t("recentApplications.browse")}
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentApplications.map((app) => {
                const colorClass = statusColorMap[app.status] ?? statusColorMap.SUBMITTED;
                const statusLabel = tApp(`status.${app.status}` as any);
                const timeAgo = formatDistanceToNowStrict(new Date(app.submittedAt), {
                  addSuffix: true,
                  locale: dateLocale,
                });
                return (
                  <Link
                    key={app.id}
                    href={`${base}/applications/${app.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 text-xs font-semibold text-muted-foreground overflow-hidden">
                      {app.job.company.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- external company logo, domain unknown
                        <img src={app.job.company.logo} alt={app.job.company.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        app.job.company.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-accent transition-colors">
                        {app.job.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {app.job.company.name} · {app.job.country.name}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${colorClass}`}>
                        {statusLabel}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{timeAgo}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Recommended Jobs ─────────────────────────────────────────── */}
      {validMatches.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-accent" />
              <h2 className="font-semibold text-foreground">{t("recommended.title")}</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {t("recommended.threshold")}
              </span>
            </div>
            <Link href={`/${locale}/jobs`} className="text-xs text-accent hover:underline flex items-center gap-1">
              {t("recommended.viewAll")} <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {validMatches.map((match) => {
              const job = match.job;
              const scorePercent = Math.round(match.score * 100);
              const scoreColor =
                scorePercent >= 70 ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400" :
                scorePercent >= 50 ? "text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400" :
                "text-accent bg-accent/10";

              return (
                <Link
                  key={match.jobId}
                  href={`/${locale}/jobs/${job.slug}`}
                  className="rounded-xl border bg-card p-4 hover:border-accent/50 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 text-xs font-semibold text-muted-foreground overflow-hidden">
                      {job.company.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- external company logo, domain unknown
                        <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <Building2 size={18} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 leading-tight">
                        {job.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{job.company.name}</p>
                    </div>
                    <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${scoreColor}`}>
                      {scorePercent}%
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <MapPin size={11} /> {job.city?.name ?? job.country.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase size={11} /> {job.contractType.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp size={11} /> {job.jobCategory.name}
                    </span>
                  </div>

                  {job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {job.skills.slice(0, 3).map((s) => (
                        <span key={s.skill.name} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {s.skill.name}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {validMatches.length === 0 && applicationsCount === 0 && candidate.completenessScore < 40 && (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <Sparkles size={32} className="mx-auto text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground mb-1">{t("recommended.empty")}</p>
          <p className="text-xs text-muted-foreground mb-4">{t("recommended.emptyDesc")}</p>
          <Link href={`${base}/profile`} className="text-xs px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition font-medium">
            {t("recommended.completeProfile")}
          </Link>
        </div>
      )}
    </div>
  );
}
