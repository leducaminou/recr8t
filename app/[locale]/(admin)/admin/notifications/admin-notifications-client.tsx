"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead } from "@/actions/notifications";
import { cn } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";

interface Notification {
  id: string; type: string; title: string; message: string;
  isRead: boolean; link: string | null; createdAt: string;
}

interface Props {
  notifications: Notification[]; totalCount: number;
  unreadCount: number; nextCursor: string | null;
}

export function AdminNotificationsClient({ notifications, totalCount, unreadCount, nextCursor }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [markingAll, setMarkingAll] = useState(false);

  async function markAll() {
    setMarkingAll(true);
    try { await markAllNotificationsRead(); router.refresh(); }
    finally { setMarkingAll(false); }
  }

  async function handleRead(id: string) {
    await markNotificationRead(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unreadCount > 0
              ? <span className="text-amber-600 font-medium">{unreadCount} non lue{unreadCount !== 1 ? "s" : ""}</span>
              : "Tout est lu"}
            {" "}&middot; {totalCount} au total
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAll} disabled={markingAll}
            className="inline-flex items-center gap-2 px-3 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition disabled:opacity-60">
            <CheckCheck size={14} />
            {markingAll ? "..." : "Tout marquer lu"}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Bell size={32} className="text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">Aucune notification</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border divide-y divide-border overflow-hidden">
          {notifications.map((n) => {
            const timeAgo = formatDistanceToNowStrict(new Date(n.createdAt), { addSuffix: true, locale: fr });
            const content = (
              <div
                onClick={() => !n.isRead && handleRead(n.id)}
                className={cn(
                  "flex items-start gap-3 px-5 py-4 transition-colors",
                  !n.isRead ? "bg-accent/5 hover:bg-accent/10 cursor-pointer" : "hover:bg-muted/20"
                )}>
                <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", !n.isRead ? "bg-accent" : "bg-transparent")} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn("text-sm font-medium", !n.isRead ? "text-foreground" : "text-muted-foreground")}>{n.title}</p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">{timeAgo}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                </div>
              </div>
            );

            return n.link ? (
              <Link key={n.id} href={n.link} onClick={() => !n.isRead && handleRead(n.id)}>
                {content}
              </Link>
            ) : (
              <div key={n.id}>{content}</div>
            );
          })}
        </div>
      )}

      {nextCursor && (
        <div className="flex justify-end">
          <Link href={`${pathname}?cursor=${nextCursor}`}
            className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:text-foreground transition">
            Charger plus
          </Link>
        </div>
      )}
    </div>
  );
}
