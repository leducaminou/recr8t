"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Sun, Moon, LogOut, User, Settings, ChevronDown, PanelLeft, Menu, Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NotificationBell } from "@/components/layout/notification-bell";
import { useSidebar } from "@/components/layout/sidebar-context";

interface DashboardHeaderClientProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string;
  };
  notifications: {
    id: string;
    type: string;
    title: string;
    body: string;
    link: string | null;
    isRead: boolean;
    createdAt: Date;
  }[];
  unreadCount: number;
  profileHref: string;
  settingsHref: string;
}

function getInitials(name?: string | null, email?: string | null): string {
  if (name) {
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  }
  return (email?.[0] ?? "U").toUpperCase();
}

const ROLE_LABELS: Record<string, string> = {
  CANDIDATE: "Candidat",
  COMPANY_MEMBER: "Recruteur",
  ADMIN: "Administrateur",
  SUPER_ADMIN: "Super Admin",
};

export function DashboardHeaderClient({
  user,
  notifications,
  unreadCount,
  profileHref,
  settingsHref,
}: DashboardHeaderClientProps) {
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const { toggle, openMobile } = useSidebar();
  const isDark = theme === "dark";
  const otherLocale = locale === "fr" ? "en" : "fr";
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    e.preventDefault();
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <header className="sticky top-0 z-30 h-14 border-b bg-background/95 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 shrink-0">
      {/* Left */}
      <div className="flex items-center gap-2">
        {/* Sidebar toggle — mobile (hamburger) */}
        <button
          onClick={openMobile}
          className="flex md:hidden items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} />
        </button>

        {/* Sidebar toggle — desktop */}
        <button
          onClick={toggle}
          className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Ouvrir/fermer le menu"
        >
          <PanelLeft size={18} />
        </button>

        {/* Logo — mobile only (sidebar hidden on mobile) */}
        <Link href={`/${locale}`} className="flex items-center md:hidden">
          <Image
            src="/logo.png"
            alt="Recr8t"
            width={90}
            height={28}
            className="h-7 w-auto object-contain"
            priority
          />
        </Link>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Changer le thème"
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Language */}
        <Link
          href={`/${otherLocale}`}
          onClick={(e) => handleNavClick(e, `/${otherLocale}`)}
          aria-busy={pendingHref === `/${otherLocale}` && isPending}
          className="hidden sm:flex items-center justify-center px-2 h-8 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors uppercase"
          aria-label="Changer la langue"
        >
          {pendingHref === `/${otherLocale}` && isPending ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            otherLocale
          )}
        </Link>

        {/* Notifications */}
        <NotificationBell
          initialNotifications={notifications}
          unreadCount={unreadCount}
        />

        {/* Avatar + menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-muted transition-colors ml-1">
              <Avatar className="h-7 w-7">
                <AvatarImage src={user.image ?? undefined} alt={user.name ?? "Avatar"} />
                <AvatarFallback className="text-[11px] font-semibold bg-accent/15 text-accent">
                  {getInitials(user.name, user.email)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:flex flex-col items-start leading-none">
                <span className="text-xs font-medium text-foreground truncate max-w-[120px]">
                  {user.name ?? user.email}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
              </div>
              <ChevronDown size={13} className="text-muted-foreground hidden sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <div className="px-3 py-2 border-b border-border">
              <p className="text-sm font-medium text-foreground truncate">
                {user.name ?? "Utilisateur"}
              </p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <DropdownMenuItem asChild>
              <Link
                href={profileHref}
                onClick={(e) => handleNavClick(e, profileHref)}
                aria-busy={pendingHref === profileHref && isPending}
                className="flex items-center gap-2 cursor-pointer"
              >
                {pendingHref === profileHref && isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <User size={14} />
                )}
                Mon profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link
                href={settingsHref}
                onClick={(e) => handleNavClick(e, settingsHref)}
                aria-busy={pendingHref === settingsHref && isPending}
                className="flex items-center gap-2 cursor-pointer"
              >
                {pendingHref === settingsHref && isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Settings size={14} />
                )}
                Paramètres
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: `/${locale}` })}
              className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut size={14} />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
