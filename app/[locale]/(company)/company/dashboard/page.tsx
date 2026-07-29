import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { subDays, format } from "date-fns";
import { getDateLocale } from "@/lib/date-locale";
import {
  ShieldAlert,
} from "lucide-react";
import { CompanyDashboardClient } from "./company-dashboard-client";

export default async function CompanyDashboard() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  const t = await getTranslations("company.dashboard");

  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: {
      company: {
        include: { subscription: { include: { plan: true } } },
      },
    },
  });

  if (!membership) redirect(`/${locale}/company/onboarding/verify-email`);

  const company = membership.company;

  if (company.status === "PENDING_EMAIL") redirect(`/${locale}/company/onboarding/verify-email`);
  if (company.status === "PENDING_DOCS" || company.status === "UNDER_REVIEW") redirect(`/${locale}/company/onboarding/pending`);

  const isVerified = company.status === "VERIFIED";
  const base = `/${locale}/company`;

  if (!isVerified) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert size={40} className="text-muted-foreground mb-4" />
        <h2 className="text-lg font-semibold text-foreground mb-2">{t("unverified.title")}</h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          {company.status === "REJECTED"
            ? t("unverified.rejected", { reason: company.rejectionReason ?? "" })
            : t("unverified.suspended")}
        </p>
        {company.status === "REJECTED" && (
          <Link href={`/${locale}/company/onboarding/documents`} className="mt-4 text-sm text-accent hover:underline">
            {t("unverified.resubmit")}
          </Link>
        )}
      </div>
    );
  }

  const companyId = company.id;
  const dateLocale = getDateLocale(locale);
  const now = new Date();
  const from30 = subDays(now, 30);
  const prevFrom30 = subDays(from30, 30);

  const [
    activeJobsCount,
    totalApplications,
    totalViews,
    prevApplications,
    currentPeriodAppsCount,
    recentApplications,
    topJobs,
    applicationsByStatus,
    applicationsOverTime,
  ] = await Promise.all([
    prisma.job.count({ where: { companyId, status: "PUBLISHED", deletedAt: null } }),
    prisma.application.count({ where: { job: { companyId } } }),
    prisma.job.aggregate({ where: { companyId, deletedAt: null }, _sum: { viewCount: true } }),
    prisma.application.count({ where: { job: { companyId }, submittedAt: { gte: prevFrom30, lt: from30 } } }),
    prisma.application.count({ where: { job: { companyId }, submittedAt: { gte: from30 } } }),
    prisma.application.findMany({
      where: { job: { companyId } },
      orderBy: { submittedAt: "desc" },
      take: 8,
      include: {
        candidate: { select: { firstName: true, lastName: true, photo: true } },
        job: { select: { id: true, title: true } },
      },
    }),
    prisma.job.findMany({
      where: { companyId, deletedAt: null, status: { in: ["PUBLISHED", "CLOSED", "EXPIRED"] } },
      orderBy: { applications: { _count: "desc" } },
      take: 5,
      include: { _count: { select: { applications: true } } },
    }),
    prisma.application.groupBy({
      by: ["status"],
      where: { job: { companyId } },
      _count: { id: true },
    }),
    prisma.application.findMany({
      where: { job: { companyId }, submittedAt: { gte: from30 } },
      select: { submittedAt: true, status: true },
    }),
  ]);

  // Build chart data: last 30 days
  const chartMap: Record<string, { date: string; total: number; shortlisted: number }> = {};
  for (let i = 0; i < 30; i++) {
    const d = subDays(now, 29 - i);
    const key = format(d, "yyyy-MM-dd");
    chartMap[key] = { date: format(d, "dd MMM", { locale: dateLocale }), total: 0, shortlisted: 0 };
  }
  for (const app of applicationsOverTime) {
    const key = format(new Date(app.submittedAt), "yyyy-MM-dd");
    if (chartMap[key]) {
      chartMap[key].total++;
      if (app.status === "SHORTLISTED" || app.status === "INTERVIEW" || app.status === "HIRED") {
        chartMap[key].shortlisted++;
      }
    }
  }
  const chartData = Object.values(chartMap);

  const statusMap = Object.fromEntries(applicationsByStatus.map((s) => [s.status, s._count.id]));
  const conversionRate =
    totalApplications > 0
      ? (((statusMap["HIRED"] ?? 0) + (statusMap["INTERVIEW"] ?? 0)) / totalApplications * 100).toFixed(1)
      : "0";

  const delta = prevApplications > 0
    ? Math.round(((currentPeriodAppsCount - prevApplications) / prevApplications) * 100)
    : null;

  const formattedRecentApps = recentApplications.map((app) => ({
    id: app.id,
    jobId: app.job.id,
    jobTitle: app.job.title,
    candidateName: [app.candidate.firstName, app.candidate.lastName].filter(Boolean).join(" ") || "—",
    candidatePhoto: app.candidate.photo,
    status: app.status,
    submittedAt: app.submittedAt.toISOString(),
  }));

  const formattedTopJobs = topJobs.map((j) => ({
    id: j.id,
    title: j.title,
    applications: j._count.applications,
    views: j.viewCount,
    status: j.status,
  }));

  return (
    <CompanyDashboardClient
      locale={locale}
      base={base}
      companyName={company.name}
      memberRole={membership.role}
      kpi={{
        activeJobs: activeJobsCount,
        totalApplications,
        totalViews: totalViews._sum.viewCount ?? 0,
        conversionRate: parseFloat(conversionRate),
        delta,
      }}
      chartData={chartData}
      recentApplications={formattedRecentApps}
      topJobs={formattedTopJobs}
      statusDistribution={statusMap}
      i18n={{
        title: t("title"),
        newJob: t("newJob"),
        kpi: {
          activeJobs: t("kpi.activeJobs"),
          activeJobsSub: t("kpi.activeJobsSub", { count: activeJobsCount }),
          applications: t("kpi.applications"),
          applicationsSub: t("kpi.applicationsSub"),
          views: t("kpi.views"),
          conversion: t("kpi.conversion"),
          conversionSub: t("kpi.conversionSub"),
        },
        chart: {
          title: t("chart.title"),
          empty: t("chart.empty"),
          received: t("chart.received"),
          advanced: t("chart.advanced"),
        },
        statusDistribution: {
          title: t("statusDistribution.title"),
          empty: t("statusDistribution.empty"),
        },
        recentApplications: {
          title: t("recentApplications.title"),
          viewAll: t("recentApplications.viewAll"),
          empty: t("recentApplications.empty"),
        },
        topJobs: {
          title: t("topJobs.title"),
          viewAll: t("topJobs.viewAll"),
          empty: t("topJobs.empty"),
          createFirst: t("topJobs.createFirst"),
        },
        applicationStatus: {
          SUBMITTED:   t("applicationStatus.SUBMITTED"),
          SHORTLISTED: t("applicationStatus.SHORTLISTED"),
          INTERVIEW:   t("applicationStatus.INTERVIEW"),
          REJECTED:    t("applicationStatus.REJECTED"),
          HIRED:       t("applicationStatus.HIRED"),
        },
      }}
    />
  );
}
