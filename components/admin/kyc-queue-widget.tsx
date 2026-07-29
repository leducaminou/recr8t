import Link from "next/link";
import { cn } from "@/lib/utils";

export interface KycQueueItem {
  id: string;
  name: string;
  sub: string;
  detail?: string;
  status?: string;
  href: string;
}

interface KycQueueWidgetProps {
  title: string;
  icon: React.ReactNode;
  items: KycQueueItem[];
  count: number;
  viewAllHref: string;
  viewAllLabel?: string;
  dotColor?: string;
  badgeColor?: string;
  className?: string;
  emptyMessage?: string;
}

export function KycQueueWidget({
  title,
  icon,
  items,
  count,
  viewAllHref,
  viewAllLabel = "View all",
  dotColor = "bg-amber-500",
  badgeColor = "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  className,
  emptyMessage = "No pending items",
}: KycQueueWidgetProps) {
  return (
    <div className={cn("rounded-xl border border-border overflow-hidden", className)}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{icon}</span>
          <span className="text-sm font-semibold text-foreground">{title}</span>
          {count > 0 && (
            <span
              className={cn(
                "min-w-[20px] h-5 rounded-full text-xs font-bold flex items-center justify-center px-1.5",
                badgeColor
              )}
            >
              {count > 99 ? "99+" : count}
            </span>
          )}
        </div>
        <Link href={viewAllHref} className="text-xs text-accent hover:underline shrink-0">
          {viewAllLabel}
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2">
          <span className="text-2xl">✅</span>
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors group"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                  "bg-muted/60 dark:bg-muted/30"
                )}
              >
                <span className={cn("w-2 h-2 rounded-full", dotColor)} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate group-hover:text-accent transition-colors">
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">{item.sub}</p>
                {item.detail && (
                  <p className="text-xs text-muted-foreground/70">{item.detail}</p>
                )}
              </div>
              {item.status && (
                <span className={cn("text-xs font-medium shrink-0", badgeColor.split(" ")[1])}>
                  {item.status}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
