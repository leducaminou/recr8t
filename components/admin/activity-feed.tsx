import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  User, Building2, Briefcase, ClipboardList,
  ShieldCheck, CheckCircle2, RefreshCw, Flag,
} from "lucide-react";
import { timeAgo } from "@/lib/admin/formatters";

export interface ActivityEvent {
  id: string;
  type:
    | "new_user"
    | "new_company"
    | "new_job"
    | "new_application"
    | "kyc_submitted"
    | "company_verified"
    | "status_changed"
    | "report_created";
  label: string;
  sub?: string;
  href?: string;
  createdAt: Date;
}

const typeConfig: Record<ActivityEvent["type"], { dot: string; icon: React.ReactNode }> = {
  new_user:         { dot: "bg-blue-500",    icon: <User className="w-3.5 h-3.5 text-blue-500" /> },
  new_company:      { dot: "bg-violet-500",  icon: <Building2 className="w-3.5 h-3.5 text-violet-500" /> },
  new_job:          { dot: "bg-emerald-500", icon: <Briefcase className="w-3.5 h-3.5 text-emerald-500" /> },
  new_application:  { dot: "bg-sky-500",     icon: <ClipboardList className="w-3.5 h-3.5 text-sky-500" /> },
  kyc_submitted:    { dot: "bg-amber-500",   icon: <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> },
  company_verified: { dot: "bg-emerald-500", icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> },
  status_changed:   { dot: "bg-orange-500",  icon: <RefreshCw className="w-3.5 h-3.5 text-orange-500" /> },
  report_created:   { dot: "bg-red-500",     icon: <Flag className="w-3.5 h-3.5 text-red-500" /> },
};


interface ActivityFeedProps {
  events: ActivityEvent[];
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  emptyLabel?: string;
  locale?: string;
  className?: string;
}

export function ActivityFeed({
  events,
  title,
  viewAllHref,
  viewAllLabel = "View all",
  emptyLabel = "No recent activity",
  locale = "en",
  className,
}: ActivityFeedProps) {
  return (
    <div className={cn("rounded-xl border border-border overflow-hidden", className)}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
        <span className="text-sm font-semibold text-foreground">{title}</span>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-xs text-accent hover:underline">
            {viewAllLabel}
          </Link>
        )}
      </div>
      {events.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-10">
          {emptyLabel}
        </p>
      ) : (
        <div className="divide-y divide-border">
          {events.map((ev) => {
            const cfg = typeConfig[ev.type];
            const row = (
              <div className="flex items-start gap-3 px-4 py-3 hover:bg-muted/20 transition-colors">
                <div className="mt-0.5 relative shrink-0">
                  <div className="w-6 h-6 rounded-full bg-muted/60 flex items-center justify-center" aria-hidden="true">
                    {cfg.icon}
                  </div>
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-background",
                      cfg.dot
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">{ev.label}</p>
                  {ev.sub && (
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{ev.sub}</p>
                  )}
                </div>
                <span className="text-xs text-muted-foreground shrink-0 pt-0.5">
                  {timeAgo(ev.createdAt, locale)}
                </span>
              </div>
            );
            return ev.href ? (
              <Link key={ev.id} href={ev.href} className="block">
                {row}
              </Link>
            ) : (
              <div key={ev.id}>{row}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
