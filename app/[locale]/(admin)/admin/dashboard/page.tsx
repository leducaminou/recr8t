import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Users,
  Building2,
  Briefcase,
  ClipboardList,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

import { StatCard } from "@/components/admin/stat-card";
import { ActivityFeed, ActivityEvent } from "@/components/admin/activity-feed";
import { KycQueueWidget, KycQueueItem } from "@/components/admin/kyc-queue-widget";
import { ActionPanel, ActionItem } from "@/components/admin/action-panel";
import { InsightChart, StatusDistribution } from "@/components/admin/insight-chart";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  const t = await getTranslations("admin.dashboard");

  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}/dashboard`);
  }

  // ── BLOC 1 : KPI globaux ──────────────────────────────────────────────────
  const [
    totalUsers,
    totalCandidates,
    totalCompanies,
    verifiedCompanies,
    pendingCompanies,
    publishedJobs,
    totalApplications,
    pendingKyc,
    rejectedKyc,
    underReviewCompanies,
    pendingReports,
    suspendedJobs,
    pastDueSubscriptions,
    activeSubscriptions,
    totalMatchScores,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null, isBanned: false } }),
    prisma.candidate.count(),
    prisma.company.count(),
    prisma.company.count({ where: { status: "VERIFIED" } }),
    prisma.company.count({
      where: { status: { in: ["UNDER_REVIEW", "PENDING_DOCS", "PENDING_EMAIL"] } },
    }),
    prisma.job.count({ where: { status: "PUBLISHED" } }),
    prisma.application.count(),
    prisma.candidate.count({ where: { kycStatus: "PENDING" } }),
    prisma.candidate.count({ where: { kycStatus: "REJECTED" } }),
    prisma.company.count({ where: { status: "UNDER_REVIEW" } }),
    prisma.moderationReport.count({ where: { status: "PENDING" } }),
    prisma.job.count({ where: { status: "SUSPENDED" } }),
    prisma.subscription.count({ where: { status: "PAST_DUE" } }),
    prisma.subscription.count({ where: { status: "ACTIVE" } }),
    prisma.matchScore.count(),
  ]);

  const conversionRate =
    publishedJobs > 0
      ? ((totalApplications / publishedJobs) * 100).toFixed(1)
      : "0";

  // ── BLOC 2 : Activity feed ────────────────────────────────────────────────
  const [recentUsers, recentCompanies, recentJobs, recentApplications, recentAuditLogs] =
    await Promise.all([
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, email: true, name: true, role: true, createdAt: true },
      }),
      prisma.company.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, name: true, status: true, createdAt: true },
      }),
      prisma.job.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          publishedAt: true,
          company: { select: { name: true } },
        },
      }),
      prisma.application.findMany({
        orderBy: { submittedAt: "desc" },
        take: 3,
        select: {
          id: true,
          submittedAt: true,
          candidate: { select: { firstName: true, lastName: true } },
          job: { select: { title: true } },
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 2,
        select: { id: true, action: true, targetType: true, createdAt: true },
      }),
    ]);

  const activityEvents: ActivityEvent[] = [
    ...recentUsers.map((u) => ({
      id: `user-${u.id}`,
      type: "new_user" as const,
      label: t("activity.newUser", { name: u.name ?? u.email }),
      sub: u.role,
      href: `/${locale}/admin/users`,
      createdAt: u.createdAt,
    })),
    ...recentCompanies.map((c) => ({
      id: `company-${c.id}`,
      type: c.status === "VERIFIED" ? ("company_verified" as const) : ("new_company" as const),
      label: c.status === "VERIFIED"
        ? t("activity.verifiedCompany", { name: c.name })
        : t("activity.newCompany", { name: c.name }),
      sub: c.status,
      href: `/${locale}/admin/companies`,
      createdAt: c.createdAt,
    })),
    ...recentJobs.map((j) => ({
      id: `job-${j.id}`,
      type: "new_job" as const,
      label: t("activity.newJob", { title: j.title }),
      sub: j.company.name,
      href: `/${locale}/admin/jobs`,
      createdAt: j.publishedAt ?? new Date(),
    })),
    ...recentApplications.map((a) => ({
      id: `app-${a.id}`,
      type: "new_application" as const,
      label: t("activity.newApplication", {
        name: `${a.candidate.firstName ?? ""} ${a.candidate.lastName ?? ""}`.trim() || "—",
      }),
      sub: a.job.title,
      href: `/${locale}/admin/applications`,
      createdAt: a.submittedAt,
    })),
    ...recentAuditLogs.map((log) => ({
      id: `audit-${log.id}`,
      type: "status_changed" as const,
      label: t("activity.auditLog", { action: log.action, target: log.targetType }),
      href: `/${locale}/admin/audit`,
      createdAt: log.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);

  // ── BLOC 3 : KYC & Vérification ───────────────────────────────────────────
  const [pendingKycCandidates, underReviewCompaniesList] = await Promise.all([
    prisma.candidate.findMany({
      where: { kycStatus: "PENDING" },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { user: { select: { email: true } } },
    }),
    prisma.company.findMany({
      where: { status: "UNDER_REVIEW" },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: {
        members: {
          where: { role: "OWNER" },
          include: { user: { select: { email: true } } },
          take: 1,
        },
      },
    }),
  ]);

  const kycCandidateItems: KycQueueItem[] = pendingKycCandidates.map((c) => ({
    id: c.id,
    name: `${c.firstName ?? "—"} ${c.lastName ?? ""}`.trim() || c.user.email,
    sub: c.user.email,
    detail: t("verification.completeness", { score: c.completenessScore }),
    status: t("verification.pending"),
    href: `/${locale}/admin/verification/kyc`,
  }));

  const companyQueueItems: KycQueueItem[] = underReviewCompaniesList.map((c) => ({
    id: c.id,
    name: c.name,
    sub: c.members[0]?.user?.email ?? "—",
    detail: c.type,
    status: t("verification.underReview"),
    href: `/${locale}/admin/verification/companies`,
  }));

  // ── BLOC 4 : Recruitment insights ─────────────────────────────────────────
  const [jobsByCategory, applicationsByStatus, avgMatchScore] = await Promise.all([
    prisma.job.groupBy({
      by: ["jobCategoryId"],
      where: { status: "PUBLISHED" },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 6,
    }),
    prisma.application.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.matchScore.aggregate({ _avg: { score: true } }),
  ]);

  const categoryIds = jobsByCategory.map((g) => g.jobCategoryId);
  const categories = await prisma.jobCategory.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  });
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const jobsByCategoryChart = jobsByCategory.map((g) => ({
    label: categoryMap[g.jobCategoryId] ?? "—",
    value: g._count.id,
  }));

  const statusColorMap: Record<string, string> = {
    SUBMITTED:   "bg-blue-500",
    SHORTLISTED: "bg-violet-500",
    INTERVIEW:   "bg-amber-500",
    REJECTED:    "bg-red-500",
    HIRED:       "bg-emerald-500",
  };

  const applicationStatusItems = applicationsByStatus.map((s) => ({
    label: t(`applicationStatus.${s.status}` as any) ?? s.status,
    value: s._count.id,
    color: statusColorMap[s.status] ?? "bg-muted",
  }));

  // ── BLOC 5 : Action Panel ─────────────────────────────────────────────────
  const actionItems: ActionItem[] = [
    {
      id: "pending-reports",
      title: t("actions.pendingReports"),
      description: t("actions.pendingReportsDesc", { count: pendingReports }),
      href: `/${locale}/admin/moderation/reports`,
      severity: pendingReports > 0 ? "critical" : "info",
      count: pendingReports,
    },
    {
      id: "past-due-subscriptions",
      title: t("actions.pastDue"),
      description: t("actions.pastDueDesc", { count: pastDueSubscriptions }),
      href: `/${locale}/admin/subscriptions`,
      severity: pastDueSubscriptions > 0 ? "warning" : "info",
      count: pastDueSubscriptions,
    },
    {
      id: "suspended-jobs",
      title: t("actions.suspendedJobs"),
      description: t("actions.suspendedJobsDesc", { count: suspendedJobs }),
      href: `/${locale}/admin/moderation/jobs`,
      severity: suspendedJobs > 0 ? "warning" : "info",
      count: suspendedJobs,
    },
    {
      id: "rejected-kyc",
      title: t("actions.rejectedKyc"),
      description: t("actions.rejectedKycDesc", { count: rejectedKyc }),
      href: `/${locale}/admin/verification/kyc`,
      severity: "info",
      count: rejectedKyc,
    },
  ];

  const dateStr = new Date().toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* ── En-tête ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {t("subtitle", { date: dateStr })}
        </p>
      </div>

      {/* ── BLOC 1 : KPI Row ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label={t("kpi.users")}
          value={totalUsers.toLocaleString()}
          sub={t("kpi.usersSub", { count: totalCandidates })}
          href={`/${locale}/admin/users`}
          icon={<Users size={15} />}
        />
        <StatCard
          label={t("kpi.companies")}
          value={totalCompanies.toLocaleString()}
          sub={t("kpi.companiesSub", { count: verifiedCompanies })}
          href={`/${locale}/admin/companies`}
          icon={<Building2 size={15} />}
          variant={pendingCompanies > 0 ? "warning" : "default"}
        />
        <StatCard
          label={t("kpi.publishedJobs")}
          value={publishedJobs.toLocaleString()}
          href={`/${locale}/admin/jobs`}
          icon={<Briefcase size={15} />}
        />
        <StatCard
          label={t("kpi.applications")}
          value={totalApplications.toLocaleString()}
          href={`/${locale}/admin/applications`}
          icon={<ClipboardList size={15} />}
        />
        <StatCard
          label={t("kpi.conversionRate")}
          value={`${conversionRate}%`}
          sub={t("kpi.conversionSub")}
          icon={<TrendingUp size={15} />}
          variant={parseFloat(conversionRate) < 1 ? "warning" : "success"}
        />
        <StatCard
          label={t("kpi.matchScore")}
          value={
            avgMatchScore._avg.score != null
              ? `${(avgMatchScore._avg.score * 100).toFixed(0)}%`
              : "—"
          }
          sub={t("kpi.matchScoreSub", { count: totalMatchScores })}
          icon={<ShieldCheck size={15} />}
        />
      </div>

      {/* ── BLOC 3 : KYC & Vérification ───────────────────────────── */}
      <div>
        <h2 className="text-base font-semibold text-foreground mb-3">
          {t("verification.title")}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <KycQueueWidget
            title={t("verification.companies")}
            icon={<Building2 size={15} />}
            items={companyQueueItems}
            count={underReviewCompanies}
            viewAllHref={`/${locale}/admin/verification/companies`}
            viewAllLabel={t("verification.viewAll")}
            dotColor="bg-amber-500"
            badgeColor="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
            emptyMessage={t("verification.companiesEmpty")}
          />
          <KycQueueWidget
            title={t("verification.kyc")}
            icon={<ShieldCheck size={15} />}
            items={kycCandidateItems}
            count={pendingKyc}
            viewAllHref={`/${locale}/admin/verification/kyc`}
            viewAllLabel={t("verification.viewAll")}
            dotColor="bg-accent"
            badgeColor="bg-accent/20 text-accent"
            emptyMessage={t("verification.kycEmpty")}
          />
        </div>
      </div>

      {/* ── BLOC 4 : Recruitment Insights ─────────────────────────── */}
      <div>
        <h2 className="text-base font-semibold text-foreground mb-3">
          {t("insights.title")}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <InsightChart
            title={t("insights.jobsByCategory")}
            items={jobsByCategoryChart}
            valueLabel={t("insights.jobsLabel")}
            emptyMessage={t("insights.noData")}
            className="lg:col-span-2"
          />
          <StatusDistribution
            title={t("insights.applicationStatus")}
            items={applicationStatusItems}
            totalLabel={t("insights.total")}
          />
        </div>
      </div>

      {/* ── BLOC 2 + 5 : Activity + Actions ───────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ActivityFeed
          events={activityEvents}
          title={t("activity.title")}
          viewAllHref={`/${locale}/admin/audit`}
          viewAllLabel={t("activity.viewAll")}
          emptyLabel={t("activity.empty")}
          locale={locale}
        />
        <ActionPanel
          items={actionItems}
          title={t("actions.title")}
          emptyLabel={t("actions.empty")}
        />
      </div>

      {/* ── Footer stats ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-border">
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {t("footer.activeSubscriptions")}
          </p>
          <p className="text-xl font-bold text-foreground">{activeSubscriptions}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {t("footer.verifiedCompanies")}
          </p>
          <p className="text-xl font-bold text-foreground">
            {totalCompanies > 0
              ? `${Math.round((verifiedCompanies / totalCompanies) * 100)}%`
              : "—"}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {t("footer.verifiedKyc")}
          </p>
          <p className="text-xl font-bold text-foreground">
            {totalCandidates > 0
              ? `${Math.round(((totalCandidates - pendingKyc - rejectedKyc) / totalCandidates) * 100)}%`
              : "—"}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {t("footer.activeReports")}
          </p>
          <p className={`text-xl font-bold ${pendingReports > 0 ? "text-red-500" : "text-foreground"}`}>
            {pendingReports}
          </p>
        </div>
      </div>
    </div>
  );
}
