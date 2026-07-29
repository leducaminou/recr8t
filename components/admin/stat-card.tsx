import Link from "next/link";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  href?: string;
  trend?: { value: number; label: string };
  variant?: "default" | "warning" | "danger" | "success";
  icon?: React.ReactNode;
}

export function StatCard({
  label,
  value,
  sub,
  href,
  trend,
  variant = "default",
  icon,
}: StatCardProps) {
  const variantClasses = {
    default: "border-border bg-background",
    warning: "border-amber-200 dark:border-amber-800/40 bg-amber-50/40 dark:bg-amber-900/10",
    danger: "border-red-200 dark:border-red-800/40 bg-red-50/40 dark:bg-red-900/10",
    success: "border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/40 dark:bg-emerald-900/10",
  };

  const valueClasses = {
    default: "text-foreground",
    warning: "text-amber-700 dark:text-amber-400",
    danger: "text-red-700 dark:text-red-400",
    success: "text-emerald-700 dark:text-emerald-400",
  };

  const inner = (
    <div
      className={cn(
        "p-5 rounded-xl border transition-shadow hover:shadow-sm",
        variantClasses[variant]
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </p>
        {icon && (
          <span className="text-muted-foreground/60 shrink-0">{icon}</span>
        )}
      </div>
      <p className={cn("text-2xl font-bold tabular-nums", valueClasses[variant])}>
        {value}
      </p>
      {sub && (
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{sub}</p>
      )}
      {trend && (
        <p
          className={cn(
            "text-xs font-medium mt-2",
            trend.value > 0 ? "text-emerald-600" : "text-red-500"
          )}
        >
          {trend.value > 0 ? "+" : ""}
          {trend.value}% {trend.label}
        </p>
      )}
    </div>
  );

  if (href)
    return (
      <Link href={href} className="block">
        {inner}
      </Link>
    );
  return inner;
}
