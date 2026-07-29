"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { cn } from "@/lib/utils";

export interface BarChartItem {
  label: string;
  value: number;
  sub?: string;
}

interface InsightChartProps {
  title: string;
  items: BarChartItem[];
  maxItems?: number;
  valueLabel?: string;
  emptyMessage?: string;
  className?: string;
}

export function InsightChart({
  title,
  items,
  maxItems = 6,
  valueLabel,
  emptyMessage = "Aucune donnée disponible",
  className,
}: InsightChartProps) {
  const visible = items.slice(0, maxItems).map((i) => ({
    name: i.label.length > 18 ? i.label.slice(0, 16) + "…" : i.label,
    fullLabel: i.label,
    value: i.value,
    sub: i.sub,
  }));

  return (
    <figure
      className={cn("rounded-xl border border-border overflow-hidden", className)}
      role="img"
      aria-label={title}
    >
      <div className="px-4 py-3 border-b border-border bg-muted/20">
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </div>
      <div className="p-4">
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">{emptyMessage}</p>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(visible.length * 36, 120)}>
            <BarChart
              data={visible}
              layout="vertical"
              margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted)/0.4)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="bg-background border border-border rounded-lg px-3 py-2 shadow-lg text-xs">
                      <p className="font-medium text-foreground">{d.fullLabel}</p>
                      <p className="text-muted-foreground mt-0.5">
                        {d.value.toLocaleString()} {valueLabel ?? ""}
                      </p>
                      {d.sub && <p className="text-muted-foreground">{d.sub}</p>}
                    </div>
                  );
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={20}>
                {visible.map((_, i) => (
                  <Cell key={i} fill="hsl(var(--accent))" fillOpacity={1 - i * 0.1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
        <figcaption className="sr-only">
          {visible.map((d) => `${d.fullLabel}: ${d.value}${valueLabel ? " " + valueLabel : ""}`).join(", ")}
        </figcaption>
      </div>
    </figure>
  );
}

interface StatusDistributionProps {
  title: string;
  items: { label: string; value: number; color: string }[];
  totalLabel?: string;
  className?: string;
}

export function StatusDistribution({
  title,
  items,
  totalLabel = "Total :",
  className,
}: StatusDistributionProps) {
  const total = items.reduce((s, i) => s + i.value, 0);

  return (
    <figure
      className={cn("rounded-xl border border-border overflow-hidden", className)}
      role="img"
      aria-label={title}
    >
      <div className="px-4 py-3 border-b border-border bg-muted/20">
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </div>
      <div className="p-4">
        {total > 0 && (
          <div className="flex h-2 rounded-full overflow-hidden mb-4 gap-0.5">
            {items
              .filter((i) => i.value > 0)
              .map((item, i) => (
                <div
                  key={i}
                  className={cn("h-full transition-all", item.color)}
                  style={{ width: `${(item.value / total) * 100}%` }}
                  title={`${item.label}: ${item.value}`}
                />
              ))}
          </div>
        )}
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn("w-2 h-2 rounded-full shrink-0", item.color)} />
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tabular-nums text-foreground">
                  {item.value.toLocaleString()}
                </span>
                {total > 0 && (
                  <span className="text-xs text-muted-foreground w-10 text-right">
                    {Math.round((item.value / total) * 100)}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        {total > 0 && (
          <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
            {totalLabel} <span className="font-semibold text-foreground">{total.toLocaleString()}</span>
          </p>
        )}
        <figcaption className="sr-only">
          {items.map((i) => `${i.label}: ${i.value} (${total > 0 ? Math.round((i.value / total) * 100) : 0}%)`).join(", ")}
        </figcaption>
      </div>
    </figure>
  );
}
