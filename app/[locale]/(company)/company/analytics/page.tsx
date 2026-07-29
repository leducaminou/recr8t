import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AnalyticsClient } from "./analytics-client";
import { subDays, format, eachDayOfInterval } from "date-fns";

export default async function CompanyAnalyticsPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });
  if (!membership) redirect(`/${locale}/company/dashboard`);

  const companyId = membership.company.id;
  const now = new Date();
  const from30 = subDays(now, 30);

  // Fetch all jobs for this company
  const jobs = await prisma.job.findMany({
    where: { companyId, deletedAt: null },
    select: { id: true, title: true, viewCount: true, status: true, publishedAt: true },
  });

  const jobIds = jobs.map((j) => j.id);

  // Applications grouped by day
  const applications = await prisma.application.findMany({
    where: {
      jobId: { in: jobIds },
      submittedAt: { gte: from30 },
    },
    select: { submittedAt: true, status: true, jobId: true },
  });

  // Build 30-day time series
  const days = eachDayOfInterval({ start: from30, end: now });
  const viewsSeries = days.map((d) => ({ date: format(d, "dd/MM"), views: 0 }));
  // Note: we don't have per-day view tracking — viewCount is a running total.
  // We'll distribute uniformly as an approximation (real implementation needs a JobView event table).
  const applicationsSeries = days.map((d) => {
    const dateStr = format(d, "yyyy-MM-dd");
    const count = applications.filter(
      (a) => format(new Date(a.submittedAt), "yyyy-MM-dd") === dateStr
    ).length;
    return { date: format(d, "dd/MM"), applications: count };
  });

  // KPIs
  const totalViews = jobs.reduce((s, j) => s + j.viewCount, 0);
  const totalApplications = applications.length;
  const conversionRate = totalViews > 0 ? Math.round((totalApplications / totalViews) * 100) : 0;
  const activeJobs = jobs.filter((j) => j.status === "PUBLISHED").length;

  // Top 5 jobs by applications
  const appsByJob = jobIds.map((jid) => ({
    id: jid,
    applications: applications.filter((a) => a.jobId === jid).length,
  }));
  const top5 = appsByJob
    .sort((a, b) => b.applications - a.applications)
    .slice(0, 5)
    .map((item) => {
      const job = jobs.find((j) => j.id === item.id)!;
      return { title: job.title, views: job.viewCount, applications: item.applications };
    });

  // Funnel data from status distribution
  const statusCounts: Record<string, number> = {};
  for (const a of applications) {
    statusCounts[a.status] = (statusCounts[a.status] ?? 0) + 1;
  }
  const funnelData = [
    { name: "Soumises", value: totalApplications, fill: "#6366f1" },
    { name: "Présélectionnées", value: statusCounts["SHORTLISTED"] ?? 0, fill: "#818cf8" },
    { name: "Entretien", value: statusCounts["INTERVIEW"] ?? 0, fill: "#a5b4fc" },
    { name: "Recrutées", value: statusCounts["HIRED"] ?? 0, fill: "#c7d2fe" },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Performance de vos offres sur les 30 derniers jours</p>
      </div>
      <AnalyticsClient
        kpi={{ totalViews, totalApplications, conversionRate, activeJobs }}
        viewsSeries={viewsSeries}
        applicationsSeries={applicationsSeries}
        jobPerformance={top5}
        funnelData={funnelData}
      />
    </div>
  );
}
