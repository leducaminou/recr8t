import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { CompanyToastProvider } from "@/components/layout/company-toast-provider";
import { Sidebar, NavSection } from "@/components/layout/sidebar";
import { DashboardHeaderClient } from "@/components/layout/dashboard-header-client";
import { BottomNav, BottomNavItem } from "@/components/layout/bottom-nav";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import {
  LayoutDashboard, Briefcase, Users, BarChart2,
  Settings, UserPlus, Building2, Star,
} from "lucide-react";

export default async function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();

  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "COMPANY_MEMBER") redirect(`/${locale}`);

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

  // Get membership + subscription plan
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: {
      company: {
        include: { subscription: { include: { plan: true } } },
      },
    },
  });

  const company = membership?.company;
  const planName = company?.subscription?.plan?.name ?? "FREE";
  const hasCvtheque = company?.subscription?.plan?.hasCvtheque ?? false;
  const isFreelance = company?.type === "FREELANCE";

  // Badge: pending applications received
  const newApplications = company
    ? await prisma.application.count({
        where: {
          job: { companyId: company.id },
          status: "SUBMITTED",
          submittedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      })
    : 0;

  const base = `/${locale}/company`;

  const sidebarSections: NavSection[] = [
    {
      items: [
        { href: `${base}/dashboard`, label: "Tableau de bord", icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      title: "Recrutement",
      items: [
        {
          href: `${base}/jobs`,
          label: "Mes offres",
          icon: <Briefcase size={18} />,
        },
        {
          href: `${base}/cvtheque`,
          label: hasCvtheque ? "CVthèque" : "CVthèque 🔒",
          icon: <Users size={18} />,
        },
        ...(hasCvtheque
          ? [
              {
                href: `${base}/saved`,
                label: "Candidats sauvegardés",
                icon: <Star size={18} />,
              },
            ]
          : []),
        {
          href: `${base}/analytics`,
          label: "Analytics",
          icon: <BarChart2 size={18} />,
        },
      ],
    },
    {
      title: "Entreprise",
      items: [
        ...(!isFreelance
          ? [{ href: `${base}/settings/members`, label: "Équipe", icon: <UserPlus size={18} /> }]
          : []),
        { href: `${base}/settings/profile`, label: "Profil entreprise", icon: <Building2 size={18} /> },
        { href: `${base}/settings`, label: "Paramètres", icon: <Settings size={18} /> },
      ],
    },
  ];

  const bottomNavItems: BottomNavItem[] = [
    { href: `${base}/dashboard`, label: "Accueil", icon: <LayoutDashboard size={22} /> },
    { href: `${base}/jobs`, label: "Offres", icon: <Briefcase size={22} /> },
    {
      href: `${base}/jobs`,
      label: "Candidatures",
      icon: <Users size={22} />,
      badge: newApplications > 0 ? newApplications : undefined,
    },
    { href: `${base}/analytics`, label: "Analytics", icon: <BarChart2 size={22} /> },
    { href: `${base}/settings/profile`, label: "Paramètres", icon: <Settings size={22} /> },
  ];

  return (
    <>
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex h-screen shrink-0">
        <Sidebar
          sections={sidebarSections}
          className="h-screen"
          footer={
            planName === "FREE" ? (
              <div className="mx-3 mb-3 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">Plan {planName}</p>
                <p className="text-[10px] text-amber-700 dark:text-amber-500 mt-0.5 leading-tight">
                  Passez au PRO pour accéder à toutes les fonctionnalités
                </p>
              </div>
            ) : undefined
          }
        />
      </aside>

      {/* Mobile sidebar drawer */}
      <MobileSidebar
        sections={sidebarSections}
        footer={
          planName === "FREE" ? (
            <div className="mx-3 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">Plan {planName}</p>
              <p className="text-[10px] text-amber-700 dark:text-amber-500 mt-0.5 leading-tight">
                Passez au PRO pour accéder à toutes les fonctionnalités
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <DashboardHeaderClient
          user={{
            name: company?.name ?? session.user.name,
            email: session.user.email,
            image: session.user.image,
            role: session.user.role,
          }}
          notifications={notifications.map((n) => ({
            ...n,
            createdAt: new Date(n.createdAt),
          }))}
          unreadCount={unreadCount}
          profileHref={`${base}/settings/profile`}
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
    <CompanyToastProvider />
    </>
  );
}
