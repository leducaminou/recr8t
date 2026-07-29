import Link from "next/link";
import { cn } from "@/lib/utils";
import { AlertTriangle, ArrowRight } from "lucide-react";

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  href: string;
  severity: "critical" | "warning" | "info";
  count?: number;
}

const severityConfig = {
  critical: {
    bar:   "bg-red-500",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
    icon:  "🔴",
  },
  warning: {
    bar:   "bg-amber-500",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
    icon:  "🟡",
  },
  info: {
    bar:   "bg-blue-500",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
    icon:  "🔵",
  },
};

interface ActionPanelProps {
  items: ActionItem[];
  title: string;
  emptyLabel?: string;
  className?: string;
}

export function ActionPanel({
  items,
  title,
  emptyLabel = "No actions required",
  className,
}: ActionPanelProps) {
  const active = items.filter((i) => i.count == null || i.count > 0);

  return (
    <div className={cn("rounded-xl border border-border overflow-hidden", className)}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/20">
        <AlertTriangle size={15} className="text-amber-500" />
        <span className="text-sm font-semibold text-foreground">{title}</span>
        {active.filter((i) => i.severity === "critical").length > 0 && (
          <span className="ml-auto min-w-[18px] h-[18px] rounded-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 text-[10px] font-bold flex items-center justify-center px-1">
            {active.filter((i) => i.severity === "critical").length}
          </span>
        )}
      </div>

      {active.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2">
          <span className="text-2xl">✅</span>
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {active
            .sort((a, b) => {
              const order = { critical: 0, warning: 1, info: 2 };
              return order[a.severity] - order[b.severity];
            })
            .map((item) => {
              const cfg = severityConfig[item.severity];
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/20 transition-colors group"
                >
                  <div className={cn("w-1 self-stretch rounded-full shrink-0", cfg.bar)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  {item.count != null && (
                    <span
                      className={cn(
                        "text-xs font-bold min-w-[24px] h-6 rounded-full flex items-center justify-center px-2 shrink-0",
                        cfg.badge
                      )}
                    >
                      {item.count > 99 ? "99+" : item.count}
                    </span>
                  )}
                  <ArrowRight
                    size={14}
                    className="text-muted-foreground group-hover:text-accent transition-colors shrink-0"
                  />
                </Link>
              );
            })}
        </div>
      )}
    </div>
  );
}
