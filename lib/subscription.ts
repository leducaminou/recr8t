import { prisma } from "@/lib/prisma";

export interface CompanyPlan {
  name: string;
  maxActiveJobs: number;
  hasCvtheque: boolean;
  hasAdvancedAnalytics: boolean;
  hasPriorityAlert: boolean;
  priceMonthly: number;
}

const FREE_PLAN: CompanyPlan = {
  name: "FREE",
  maxActiveJobs: 3,
  hasCvtheque: false,
  hasAdvancedAnalytics: false,
  hasPriorityAlert: false,
  priceMonthly: 0,
};

export async function getCompanyPlan(companyId: string): Promise<CompanyPlan> {
  const subscription = await prisma.subscription.findUnique({
    where: { companyId },
    include: { plan: true },
  });

  if (!subscription || subscription.status !== "ACTIVE") return FREE_PLAN;

  return {
    name: subscription.plan.name,
    maxActiveJobs: subscription.plan.maxActiveJobs,
    hasCvtheque: subscription.plan.hasCvtheque,
    hasAdvancedAnalytics: subscription.plan.hasAdvancedAnalytics,
    hasPriorityAlert: subscription.plan.hasPriorityAlert,
    priceMonthly: subscription.plan.priceMonthly,
  };
}

export async function canPublishMoreJobs(companyId: string): Promise<boolean> {
  const plan = await getCompanyPlan(companyId);
  if (plan.maxActiveJobs === -1) return true; // unlimited

  const activeCount = await prisma.job.count({
    where: { companyId, status: "PUBLISHED", deletedAt: null },
  });

  return activeCount < plan.maxActiveJobs;
}

export async function canAccessCvtheque(companyId: string): Promise<boolean> {
  const plan = await getCompanyPlan(companyId);
  return plan.hasCvtheque;
}

export async function canAccessAdvancedAnalytics(companyId: string): Promise<boolean> {
  const plan = await getCompanyPlan(companyId);
  return plan.hasAdvancedAnalytics;
}

export async function getActiveJobCount(companyId: string): Promise<number> {
  return prisma.job.count({
    where: { companyId, status: "PUBLISHED", deletedAt: null },
  });
}
