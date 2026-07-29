"use client";

import { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { markNotificationRead, markAllNotificationsRead } from "@/actions/notifications";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: Date;
}

interface Props {
  initialNotifications: Notification[];
  unreadCount: number;
}

function timeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Hier";
  return `Il y a ${days}j`;
}

function groupNotifications(notifications: Notification[]) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);

  const groups: { label: string; items: Notification[] }[] = [
    { label: "Aujourd'hui", items: [] },
    { label: "Cette semaine", items: [] },
    { label: "Plus ancien", items: [] },
  ];

  for (const n of notifications) {
    const d = new Date(n.createdAt);
    if (d >= today) groups[0].items.push(n);
    else if (d >= weekAgo) groups[1].items.push(n);
    else groups[2].items.push(n);
  }

  return groups.filter((g) => g.items.length > 0);
}

export function NotificationBell({ initialNotifications, unreadCount: initialUnread }: Props) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unread, setUnread] = useState(initialUnread);
  const [open, setOpen] = useState(false);

  // Polling léger toutes les 30s
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/notifications?limit=30");
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications ?? []);
          setUnread(data.unread ?? 0);
        }
      } catch {}
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleMarkRead(id: string, link: string | null) {
    await markNotificationRead(id);
    setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, isRead: true } : n));
    setUnread((u) => Math.max(0, u - 1));
    if (link) window.location.href = link;
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
  }

  const groups = groupNotifications(notifications);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
          <Bell size={18} className="text-muted-foreground" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-accent text-white text-[9px] font-bold flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-sm overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>Notifications</SheetTitle>
            {unread > 0 && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={handleMarkAllRead}>
                Tout marquer comme lu
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="mt-4">
          {notifications.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              Aucune notification
            </div>
          ) : (
            <div className="space-y-6">
              {groups.map((group) => (
                <div key={group.label}>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{group.label}</p>
                  <div className="space-y-1">
                    {group.items.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => handleMarkRead(n.id, n.link)}
                        className={`w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50 ${!n.isRead ? "bg-accent/5 border-l-2 border-accent" : ""}`}
                      >
                        <p className={`text-sm leading-tight ${!n.isRead ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                          {n.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(n.createdAt)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
