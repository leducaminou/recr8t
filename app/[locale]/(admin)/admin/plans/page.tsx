import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { PlansClient } from "./plans-client";

export default async function PlansPage() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") redirect(`/${locale}`);

  const [plans, subscriptionCounts] = await Promise.all([
    prisma.plan.findMany({ orderBy: { priceMonthly: "asc" } }),
    prisma.subscription.groupBy({ by: ["planId", "status"], _count: { id: true } }),
  ]);

  const countByPlan: Record<string, number> = {};
  for (const sc of subscriptionCounts) {
    if (sc.status === "ACTIVE" || sc.status === "TRIALING") {
      countByPlan[sc.planId] = (countByPlan[sc.planId] ?? 0) + sc._count.id;
    }
  }

  const formatted = plans.map((p) => ({
    id: p.id,
    name: p.name,
    maxActiveJobs: p.maxActiveJobs,
    hasCvtheque: p.hasCvtheque,
    hasAdvancedAnalytics: p.hasAdvancedAnalytics,
    hasPriorityAlert: p.hasPriorityAlert,
    priceMonthly: p.priceMonthly,
    priceYearly: p.priceYearly,
    activeSubscriptions: countByPlan[p.id] ?? 0,
  }));

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  return <PlansClient plans={formatted} isSuperAdmin={isSuperAdmin} />;
}
