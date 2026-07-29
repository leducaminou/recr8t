import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { Sidebar, NavSection } from "@/components/layout/sidebar";
import { DashboardHeaderClient } from "@/components/layout/dashboard-header-client";
import { BottomNav, BottomNavItem } from "@/components/layout/bottom-nav";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import {
  LayoutDashboard, User, FileText, Briefcase,
  Star, Bell, ClipboardList, Settings, ShieldCheck,
} from "lucide-react";

export default async function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();

  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "CANDIDATE") redirect(`/${locale}`);

  // Load notifications
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.notification.count({
      where: { userId: session.user.id, isRead: false },
    }),
  ]);

  // Badge count for applications (new status changes)
  const pendingApplications = await prisma.application.count({
    where: {
      candidate: { userId: session.user.id },
      status: { in: ["SHORTLISTED", "INTERVIEW", "HIRED"] },
    },
  });

  const base = `/${locale}/candidate`;

  const sidebarSections: NavSection[] = [
    {
      items: [
        { href: `${base}/dashboard`, label: "Tableau de bord", icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      title: "Mon profil",
      items: [
        { href: `${base}/profile`, label: "Profil", icon: <User size={18} /> },
        { href: `${base}/resume`, label: "Mon CV", icon: <FileText size={18} /> },
        { href: `${base}/kyc`, label: "Vérification", icon: <ShieldCheck size={18} /> },
      ],
    },
    {
      title: "Emploi",
      items: [
        { href: `${base}/applications`, label: "Candidatures", icon: <ClipboardList size={18} />, badge: pendingApplications > 0 ? pendingApplications : undefined },
        { href: `${base}/favorites`, label: "Favoris", icon: <Star size={18} /> },
        { href: `${base}/alerts`, label: "Alertes emploi", icon: <Bell size={18} /> },
      ],
    },
    {
      title: "Compte",
      items: [
        { href: `/${locale}/jobs`, label: "Offres", icon: <Briefcase size={18} /> },
        { href: `${base}/settings`, label: "Paramètres", icon: <Settings size={18} /> },
      ],
    },
  ];

  const bottomNavItems: BottomNavItem[] = [
    { href: `${base}/dashboard`, label: "Accueil", icon: <LayoutDashboard size={22} /> },
    { href: `/${locale}/jobs`, label: "Offres", icon: <Briefcase size={22} /> },
    {
      href: `${base}/applications`,
      label: "Candidatures",
      icon: <ClipboardList size={22} />,
      badge: pendingApplications > 0 ? pendingApplications : undefined,
    },
    { href: `${base}/profile`, label: "Profil", icon: <User size={22} /> },
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Sidebar — hidden on mobile */}
        <aside className="hidden md:flex h-screen shrink-0">
          <Sidebar sections={sidebarSections} className="h-screen" />
        </aside>

        {/* Mobile sidebar drawer */}
        <MobileSidebar sections={sidebarSections} />

        {/* Main */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <DashboardHeaderClient
            user={{
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
              role: session.user.role,
            }}
            notifications={notifications.map((n) => ({
              ...n,
              createdAt: new Date(n.createdAt),
            }))}
            unreadCount={unreadCount}
            profileHref={`${base}/profile`}
            settingsHref={`${base}/settings`}
          />

          <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
            <div className="max-w-[1400px] w-full mx-auto px-4 md:px-8 py-4 md:py-6">
              {children}
            </div>
          </main>
        </div>

        {/* Bottom nav — mobile only */}
        <BottomNav items={bottomNavItems} />
      </div>
    </SidebarProvider>
  );
}
