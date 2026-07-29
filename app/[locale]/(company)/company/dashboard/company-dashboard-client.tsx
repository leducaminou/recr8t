"use client";

import Link from "next/link";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Briefcase, Plus, Users, Eye, TrendingUp, ArrowRight,
  ArrowUp, ArrowDown, Minus, ClipboardList,
} from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface KpiData {
  activeJobs: number;
  totalApplications: number;
  totalViews: number;
  conversionRate: number;
  delta: number | null;
}

interface ChartPoint {
  date: string;
  total: number;
  shortlisted: number;
}

interface RecentApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  candidatePhoto: string | null;
  status: string;
  submittedAt: string;
}

interface TopJob {
  id: string;
  title: string;
  applications: number;
  views: number;
  status: string;
}

interface I18n {
  title: string;
  newJob: string;
  kpi: {
    activeJobs: string;
    activeJobsSub: string;
    applications: string;
    applicationsSub: string;
    views: string;
    conversion: string;
    conversionSub: string;
  };
  chart: {
    title: string;
    empty: string;
    received: string;
    advanced: string;
  };
  statusDistribution: {
    title: string;
    empty: string;
  };
  recentApplications: {
    title: string;
    viewAll: string;
    empty: string;
  };
  topJobs: {
    title: string;
    viewAll: string;
    empty: string;
    createFirst: string;
  };
  applicationStatus: Record<string, string>;
}

interface Props {
  locale: string;
  base: string;
  companyName: string;
  memberRole: string;
  kpi: KpiData;
  chartData: ChartPoint[];
  recentApplications: RecentApplication[];
  topJobs: TopJob[];
  statusDistribution: Record<string, number>;
  i18n: I18n;
}

const STATUS_COLOR_MAP: Record<string, string> = {
  SUBMITTED:   "bg-muted text-muted-foreground",
  SHORTLISTED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  INTERVIEW:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  REJECTED:    "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  HIRED:       "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
};

function KpiCard({
  label, value, sub, icon: Icon, iconBg, delta,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  iconBg: string;
  delta?: number | null;
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", iconBg)}>
          <Icon size={17} className="text-inherit" />
        </div>
        {delta != null && (
          <span className={cn(
            "text-xs font-medium flex items-center gap-0.5 px-1.5 py-0.5 rounded-full",
            delta > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
            delta < 0 ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" :
            "bg-muted text-muted-foreground"
          )}>
            {delta > 0 ? <ArrowUp size={10} /> : delta < 0 ? <ArrowDown size={10} /> : <Minus size={10} />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export function CompanyDashboardClient({
  locale, base, companyName, memberRole, kpi,
  chartData, recentApplications, topJobs, statusDistribution, i18n,
}: Props) {
  const canCreateJob = ["OWNER", "ADMIN", "RECRUITER"].includes(memberRole);
  const dateLocale = locale === "fr" ? fr : enUS;

  return (
    <div className="space-y-8">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{companyName}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{i18n.title}</p>
        </div>
        {canCreateJob && (
          <Link
            href={`${base}/jobs/new`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition self-start sm:self-auto"
          >
            <Plus size={15} />
            {i18n.newJob}
          </Link>
        )}
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={i18n.kpi.activeJobs}
          value={kpi.activeJobs}
          icon={Briefcase}
          iconBg="bg-accent/10 text-accent"
          sub={i18n.kpi.activeJobsSub}
        />
        <KpiCard
          label={i18n.kpi.applications}
          value={kpi.totalApplications}
          icon={ClipboardList}
          iconBg="bg-blue-500/10 text-blue-500"
          delta={kpi.delta}
          sub={i18n.kpi.applicationsSub}
        />
        <KpiCard
          label={i18n.kpi.views}
          value={kpi.totalViews.toLocaleString()}
          icon={Eye}
          iconBg="bg-purple-500/10 text-purple-500"
        />
        <KpiCard
          label={i18n.kpi.conversion}
          value={`${kpi.conversionRate}%`}
          icon={TrendingUp}
          iconBg="bg-emerald-500/10 text-emerald-500"
          sub={i18n.kpi.conversionSub}
        />
      </div>

      {/* ── Chart + Status distribution ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">{i18n.chart.title}</h2>
          {kpi.totalApplications === 0 ? (
            <div className="flex items-center justify-center h-36 text-xs text-muted-foreground">
              {i18n.chart.empty}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  interval={6}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                      {value === "total" ? i18n.chart.received : i18n.chart.advanced}
                    </span>
                  )}
                />
                <Line type="monotone" dataKey="total" name="total" stroke="var(--accent)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="shortlisted" name="shortlisted" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">{i18n.statusDistribution.title}</h2>
          {Object.keys(statusDistribution).length === 0 ? (
            <div className="flex items-center justify-center h-36 text-xs text-muted-foreground">
              {i18n.statusDistribution.empty}
            </div>
          ) : (
            <div className="space-y-3">
              {Object.keys(STATUS_COLOR_MAP).map((key) => {
                const count = statusDistribution[key] ?? 0;
                const total = Object.values(statusDistribution).reduce((a, b) => a + b, 0);
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{i18n.applicationStatus[key] ?? key}</span>
                      <span className="font-medium text-foreground">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom: Recent apps + Top jobs ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">{i18n.recentApplications.title}</h2>
            <Link href={`${base}/jobs`} className="text-xs text-accent hover:underline flex items-center gap-1">
              {i18n.recentApplications.viewAll} <ArrowRight size={12} />
            </Link>
          </div>
          {recentApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <Users size={24} className="text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{i18n.recentApplications.empty}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentApplications.map((app) => {
                const colorClass = STATUS_COLOR_MAP[app.status] ?? STATUS_COLOR_MAP.SUBMITTED;
                const statusLabel = i18n.applicationStatus[app.status] ?? app.status;
                const timeAgo = formatDistanceToNowStrict(new Date(app.submittedAt), {
                  addSuffix: true,
                  locale: dateLocale,
                });
                return (
                  <Link
                    key={app.id}
                    href={`${base}/jobs/${app.jobId}/applications`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 text-xs font-semibold text-muted-foreground overflow-hidden">
                      {app.candidatePhoto ? (
                        <img src={app.candidatePhoto} alt={app.candidateName} className="w-full h-full object-cover" />
                      ) : (
                        app.candidateName.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{app.candidateName}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.jobTitle}</p>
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

        <div className="rounded-xl border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">{i18n.topJobs.title}</h2>
            <Link href={`${base}/jobs`} className="text-xs text-accent hover:underline flex items-center gap-1">
              {i18n.topJobs.viewAll} <ArrowRight size={12} />
            </Link>
          </div>
          {topJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <Briefcase size={24} className="text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-3">{i18n.topJobs.empty}</p>
              {canCreateJob && (
                <Link
                  href={`${base}/jobs/new`}
                  className="text-xs px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition font-medium"
                >
                  {i18n.topJobs.createFirst}
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {topJobs.map((job, i) => (
                <Link
                  key={job.id}
                  href={`${base}/jobs/${job.id}/applications`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors group"
                >
                  <span className="text-sm font-bold text-muted-foreground w-5 shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate group-hover:text-accent transition-colors">
                      {job.title}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users size={11} /> {job.applications}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Eye size={11} /> {job.views}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
