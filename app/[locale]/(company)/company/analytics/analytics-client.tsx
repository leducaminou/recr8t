"use client";

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, FunnelChart, Funnel, LabelList,
} from "recharts";
import { TrendingUp, Eye, Users, FileCheck } from "lucide-react";

interface KpiData {
  totalViews: number;
  totalApplications: number;
  conversionRate: number;
  activeJobs: number;
}

interface ViewsPoint { date: string; views: number }
interface ApplicationsPoint { date: string; applications: number }
interface JobPerf { title: string; views: number; applications: number }
interface FunnelPoint { name: string; value: number; fill: string }

interface Props {
  kpi: KpiData;
  viewsSeries: ViewsPoint[];
  applicationsSeries: ApplicationsPoint[];
  jobPerformance: JobPerf[];
  funnelData: FunnelPoint[];
}

function KpiCard({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: string | number; sub?: string }) {
  return (
    <div className="p-5 rounded-xl border border-border bg-background">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
          <Icon size={16} className="text-accent" />
        </div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

export function AnalyticsClient({ kpi, viewsSeries, applicationsSeries, jobPerformance, funnelData }: Props) {
  return (
    <div className="space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Eye} label="Vues totales" value={kpi.totalViews} sub="Sur toutes les offres" />
        <KpiCard icon={Users} label="Candidatures" value={kpi.totalApplications} sub="Reçues au total" />
        <KpiCard
          icon={TrendingUp}
          label="Taux de conversion"
          value={`${kpi.conversionRate}%`}
          sub="Vues → Candidatures"
        />
        <KpiCard icon={FileCheck} label="Offres actives" value={kpi.activeJobs} sub="Publiées en ce moment" />
      </div>

      {/* Views over time */}
      <div className="rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Vues des offres (30 derniers jours)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={viewsSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
            />
            <Line type="monotone" dataKey="views" stroke="#6366f1" strokeWidth={2} dot={false} name="Vues" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Applications over time + Job performance side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Candidatures reçues (30 jours)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={applicationsSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
              />
              <Bar dataKey="applications" fill="#6366f1" radius={[4, 4, 0, 0]} name="Candidatures" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Performance par offre (Top 5)</h3>
          {jobPerformance.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-sm text-muted-foreground">
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={jobPerformance} layout="vertical" margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis
                  type="category"
                  dataKey="title"
                  width={120}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v: string) => v.length > 18 ? v.substring(0, 18) + "…" : v}
                />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="views" fill="#6366f1" radius={[0, 4, 4, 0]} name="Vues" />
                <Bar dataKey="applications" fill="#a5b4fc" radius={[0, 4, 4, 0]} name="Candidatures" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recruitment funnel */}
      {funnelData.length > 0 && (
        <div className="rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Entonnoir de recrutement</h3>
          <ResponsiveContainer width="100%" height={200}>
            <FunnelChart>
              <Tooltip
                contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
              />
              <Funnel dataKey="value" data={funnelData} isAnimationActive>
                <LabelList position="right" fill="hsl(var(--foreground))" stroke="none" dataKey="name" style={{ fontSize: 12 }} />
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
