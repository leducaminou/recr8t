import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { Sidebar, NavSection } from "@/components/layout/sidebar";
import { DashboardHeaderClient } from "@/components/layout/dashboard-header-client";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { CompanyToastProvider } from "@/components/layout/company-toast-provider";
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  Award,
  Flag,
  BriefcaseIcon,
  UserCheck,
  Briefcase,
  ClipboardList,
  Users,
  Layers,
  RefreshCcw,
  Receipt,
  Tag,
  Sparkles,
  Globe,
  SlidersHorizontal,
  LayoutTemplate,
  History,
  Bell,
  Settings,
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();

  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    redirect(`/${locale}`);
  }

  const [
    pendingCompanies,
    pendingKyc,
    pendingReports,
    suspendedJobs,
    notifications,
    unreadCount,
  ] = await Promise.all([
    prisma.company.count({
      where: { status: { in: ["UNDER_REVIEW", "PENDING_DOCS"] } },
    }),
    prisma.candidate.count({ where: { kycStatus: "PENDING" } }),
    prisma.moderationReport.count({ where: { status: "PENDING" } }),
    prisma.job.count({ where: { status: "SUSPENDED" } }),
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.notification.count({
      where: { userId: session.user.id, isRead: false },
    }),
  ]);

  const adminNav: NavSection[] = [
    {
      items: [
        { href: `/${locale}/admin/dashboard`, label: "Tableau de bord", icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      title: "Vérification",
      items: [
        { href: `/${locale}/admin/verification/companies`, label: "Entreprises", icon: <Building2 size={18} />, badge: pendingCompanies || undefined },
        { href: `/${locale}/admin/verification/kyc`, label: "KYC Candidats", icon: <ShieldCheck size={18} />, badge: pendingKyc || undefined },
        { href: `/${locale}/admin/verification/badges`, label: "Attribution badges", icon: <Award size={18} /> },
      ],
    },
    {
      title: "Modération",
      items: [
        { href: `/${locale}/admin/moderation/reports`, label: "Signalements", icon: <Flag size={18} />, badge: pendingReports || undefined },
        { href: `/${locale}/admin/moderation/jobs`, label: "Offres suspendues", icon: <BriefcaseIcon size={18} />, badge: suspendedJobs || undefined },
      ],
    },
    {
      title: "Gestion",
      items: [
        { href: `/${locale}/admin/companies`, label: "Entreprises", icon: <Building2 size={18} /> },
        { href: `/${locale}/admin/candidates`, label: "Candidats", icon: <UserCheck size={18} /> },
        { href: `/${locale}/admin/jobs`, label: "Offres d'emploi", icon: <Briefcase size={18} /> },
        { href: `/${locale}/admin/applications`, label: "Candidatures", icon: <ClipboardList size={18} /> },
        { href: `/${locale}/admin/users`, label: "Utilisateurs", icon: <Users size={18} /> },
      ],
    },
    {
      title: "Revenus",
      items: [
        { href: `/${locale}/admin/plans`, label: "Plans tarifaires", icon: <Layers size={18} /> },
        { href: `/${locale}/admin/subscriptions`, label: "Abonnements", icon: <RefreshCcw size={18} /> },
        { href: `/${locale}/admin/invoices`, label: "Factures", icon: <Receipt size={18} /> },
      ],
    },
    {
      title: "Référentiel",
      items: [
        { href: `/${locale}/admin/taxonomy/sectors`, label: "Secteurs & Catégories", icon: <Tag size={18} /> },
        { href: `/${locale}/admin/taxonomy/skills`, label: "Compétences", icon: <Sparkles size={18} /> },
        { href: `/${locale}/admin/taxonomy/cities`, label: "Géographie", icon: <Globe size={18} /> },
        { href: `/${locale}/admin/taxonomy/reference`, label: "Données de référence", icon: <SlidersHorizontal size={18} /> },
        { href: `/${locale}/admin/taxonomy/templates`, label: "Templates d'offres", icon: <LayoutTemplate size={18} /> },
      ],
    },
    {
      title: "Système",
      items: [
        { href: `/${locale}/admin/audit`, label: "Journal d'audit", icon: <History size={18} /> },
        { href: `/${locale}/admin/notifications`, label: "Notifications", icon: <Bell size={18} /> },
        { href: `/${locale}/admin/settings`, label: "Paramètres", icon: <Settings size={18} /> },
      ],
    },
  ];

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <aside className="hidden md:flex h-screen shrink-0">
          <Sidebar sections={adminNav} className="h-screen" />
        </aside>

        {/* Mobile sidebar drawer */}
        <MobileSidebar sections={adminNav} />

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
            profileHref={`/${locale}/admin/settings`}
            settingsHref={`/${locale}/admin/settings`}
          />

          <main className="flex-1 overflow-y-auto pb-6">
            <div className="max-w-[1400px] w-full mx-auto px-4 md:px-8 py-4 md:py-6">
              {children}
            </div>
          </main>
        </div>
      </div>
      <CompanyToastProvider />
    </SidebarProvider>
  );
}
