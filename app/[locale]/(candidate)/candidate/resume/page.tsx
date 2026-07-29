import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Plus, FileText, Star, Eye, Edit3, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default async function ResumeListPage({ params }: { params: { locale: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect(`/${params.locale}/auth/login`);

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!candidate) redirect(`/${params.locale}/candidate/onboarding`);

  const t = await getTranslations("builder");

  const versions = await prisma.resumeVersion.findMany({
    where: { candidateId: candidate.id, status: { not: "ARCHIVED" } },
    include: { sections: { orderBy: { order: "asc" }, take: 1, where: { type: "PERSONAL_INFO" } } },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });

  const statusColors: Record<string, string> = {
    DRAFT: "bg-muted text-muted-foreground",
    PUBLISHED: "bg-emerald-100 text-emerald-700",
    HIDDEN: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="container max-w-3xl py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">{t("list.title")}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t("list.subtitle")}</p>
        </div>
        <Button asChild>
          <Link href={`/${params.locale}/candidate/resume/new`}>
            <Plus className="h-4 w-4 mr-2" />
            {t("list.create")}
          </Link>
        </Button>
      </div>

      {versions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
          <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="font-semibold">{t("list.empty.title")}</h3>
          <p className="text-muted-foreground text-sm mt-1 mb-6">{t("list.empty.description")}</p>
          <Button asChild>
            <Link href={`/${params.locale}/candidate/resume/new`}>
              <Plus className="h-4 w-4 mr-2" />
              {t("list.create")}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {versions.map((version) => {
            const personalInfo = version.sections[0]?.data as { firstName?: string; lastName?: string; title?: string } | null;
            const name = personalInfo?.firstName || personalInfo?.lastName
              ? `${personalInfo.firstName ?? ""} ${personalInfo.lastName ?? ""}`.trim()
              : null;

            return (
              <div
                key={version.id}
                className={cn(
                  "flex items-center gap-4 rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm",
                  version.isDefault && "ring-2 ring-primary/20"
                )}
              >
                {/* Icon */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">
                      {version.label ?? name ?? t("list.untitled")}
                    </span>
                    {version.isDefault && (
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                    )}
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0", statusColors[version.status])}>
                      {version.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {version.templateKey} · {t("list.score")}: {Math.round(version.cvScore)}%
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/${params.locale}/candidate/resume/${version.id}/edit`}>
                      <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                      {t("list.edit")}
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
