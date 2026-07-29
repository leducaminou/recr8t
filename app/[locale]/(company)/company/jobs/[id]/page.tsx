import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft, Users, Eye, MapPin, Briefcase, GraduationCap,
  Clock, DollarSign, Monitor, ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JobActionsClient } from "../job-actions-client";
import { JobStatusActionsClient } from "../job-status-actions-client";
import { sanitizeHtml } from "@/lib/sanitize-html";

interface Props {
  params: Promise<{ id: string }>;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "Draft", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  PUBLISHED: { label: "Published", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" },
  CLOSED: { label: "Closed", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  EXPIRED: { label: "Expired", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  SUSPENDED: { label: "Suspended", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
};

export default async function CompanyJobDetailPage({ params }: Props) {
  const { id: jobId } = await params;
  const session = await getServerSession(authOptions);
  const locale = await getLocale();
  if (!session) redirect(`/${locale}/login`);

  const member = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
  });
  if (!member) redirect(`/${locale}/company/dashboard`);

  const job = await prisma.job.findFirst({
    where: { id: jobId, companyId: member.companyId, deletedAt: null },
    include: {
      jobCategory: { include: { sector: true } },
      contractType: true,
      experienceLevel: true,
      educationLevel: true,
      country: true,
      city: true,
      skills: { include: { skill: true } },
      questions: { orderBy: { order: "asc" } },
      _count: { select: { applications: true } },
    },
  });

  if (!job) notFound();

  const canManage = ["OWNER", "ADMIN", "RECRUITER"].includes(member.role);
  const st = STATUS_LABELS[job.status] ?? STATUS_LABELS.DRAFT;

  const recentApplications = await prisma.application.findMany({
    where: { jobId: job.id },
    include: {
      candidate: true,
    },
    orderBy: { submittedAt: "desc" },
    take: 5,
  });

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href={`/${locale}/company/jobs`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} />
          Back to listings
        </Link>
        <div className="flex items-center gap-3">
          {job.status === "PUBLISHED" && (
            <Link
              href={`/${locale}/jobs/${job.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
            >
              <ExternalLink size={13} />
              View public listing
            </Link>
          )}
          {canManage && (
            <JobStatusActionsClient
              jobId={job.id}
              status={job.status}
              locale={locale}
            />
          )}
          {canManage && (
            <JobActionsClient
              jobId={job.id}
              status={job.status}
              locale={locale}
              canEdit={canManage}
            />
          )}
        </div>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">{job.title}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
                {st.label}
              </span>
              <span className="text-sm text-muted-foreground">{job.jobCategory.name}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground">{job.jobCategory.sector.name}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          {job.description && (
            <section>
              <h2 className="text-base font-semibold text-foreground mb-3">Description</h2>
              <div
                className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description) }}
              />
            </section>
          )}

          {/* Missions */}
          {job.missions && (
            <section>
              <h2 className="text-base font-semibold text-foreground mb-3">Missions</h2>
              <div
                className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.missions) }}
              />
            </section>
          )}

          {/* Requirements */}
          {job.requirements && (
            <section>
              <h2 className="text-base font-semibold text-foreground mb-3">Requirements</h2>
              <div
                className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.requirements) }}
              />
            </section>
          )}

          {/* Skills */}
          {job.skills.length > 0 && (
            <section>
              <h2 className="text-base font-semibold text-foreground mb-3">Required skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((js) => (
                  <Badge key={js.id} variant={js.isRequired ? "secondary" : "outline"}>
                    {js.skill.name}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {/* Questions */}
          {job.questions.length > 0 && (
            <section>
              <h2 className="text-base font-semibold text-foreground mb-3">
                Screening questions ({job.questions.length})
              </h2>
              <div className="space-y-2">
                {job.questions.map((q, i) => (
                  <div key={q.id} className="p-3 rounded-lg border border-border bg-muted/20">
                    <p className="text-sm text-foreground">
                      {i + 1}. {q.text}
                      {q.isRequired && <span className="text-destructive ml-1">*</span>}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {q.type === "TEXT" ? "Free text" : q.type === "YES_NO" ? "Yes / No" : "Multiple choice"}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recent applications */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-foreground">
                Recent applications ({job._count.applications})
              </h2>
              <Link
                href={`/${locale}/company/jobs/${job.id}/applications`}
                className="text-sm text-accent hover:underline"
              >
                View all
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-border text-sm text-muted-foreground">
                No applications yet.
              </div>
            ) : (
              <div className="space-y-2">
                {recentApplications.map((app) => {
                  const candidateName =
                    app.candidate.firstName && app.candidate.lastName
                      ? `${app.candidate.firstName} ${app.candidate.lastName}`
                      : "Candidate";
                  const initials = `${app.candidate.firstName?.[0] ?? ""}${app.candidate.lastName?.[0] ?? ""}`.toUpperCase() || "C";
                  const STATUS_COLORS: Record<string, string> = {
                    SUBMITTED:   "bg-muted text-muted-foreground",
                    SHORTLISTED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                    INTERVIEW:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                    REJECTED:    "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
                    HIRED:       "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
                  };
                  const STATUS_LABELS: Record<string, string> = {
                    SUBMITTED: "Soumise", SHORTLISTED: "Présélectionnée",
                    INTERVIEW: "Entretien", REJECTED: "Refusée", HIRED: "Recruté(e)",
                  };
                  return (
                    <Link
                      key={app.id}
                      href={`/${locale}/company/jobs/${job.id}/applications`}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors group"
                    >
                      <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center shrink-0 text-xs font-semibold text-accent overflow-hidden">
                        {app.candidate.photo ? (
                          <Image src={app.candidate.photo} alt={candidateName} width={36} height={36} className="w-full h-full object-cover rounded-full" />
                        ) : initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground group-hover:text-accent transition-colors truncate">
                          {candidateName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(app.submittedAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", {
                            day: "2-digit", month: "short", year: "numeric",
                          })}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${STATUS_COLORS[app.status] ?? STATUS_COLORS.SUBMITTED}`}>
                        {STATUS_LABELS[app.status] ?? app.status}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Stats */}
          <div className="p-4 rounded-xl border border-border space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Statistics</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 rounded-lg bg-muted/40">
                <div className="flex items-center justify-center gap-1.5 text-lg font-bold text-foreground">
                  <Users size={16} className="text-accent" />
                  {job._count.applications}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Applications</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/40">
                <div className="flex items-center justify-center gap-1.5 text-lg font-bold text-foreground">
                  <Eye size={16} className="text-accent" />
                  {job.viewCount.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Views</p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="p-4 rounded-xl border border-border space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Briefcase size={14} className="shrink-0" />
                <span>{job.contractType.name}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin size={14} className="shrink-0" />
                <span>{job.city ? `${job.city.name}, ${job.country.name}` : job.country.name}</span>
              </div>
              {job.isRemote && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Monitor size={14} className="shrink-0" />
                  <span>Remote work possible</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock size={14} className="shrink-0" />
                <span>{job.experienceLevel.name}</span>
              </div>
              {job.educationLevel && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <GraduationCap size={14} className="shrink-0" />
                  <span>{job.educationLevel.name}</span>
                </div>
              )}
              {(job.salaryMin || job.salaryMax) && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign size={14} className="shrink-0" />
                  <span>
                    {job.salaryMin?.toLocaleString()}
                    {job.salaryMax ? ` – ${job.salaryMax.toLocaleString()}` : "+"} {job.salaryCurrency}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="p-4 rounded-xl border border-border space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Dates</h3>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                Created:{" "}
                <span className="text-foreground">
                  {new Date(job.createdAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}
                </span>
              </p>
              {job.publishedAt && (
                <p>
                  Published:{" "}
                  <span className="text-foreground">
                    {new Date(job.publishedAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </p>
              )}
              {job.expiresAt && (
                <p>
                  Expires:{" "}
                  <span className={new Date(job.expiresAt) < new Date() ? "text-destructive" : "text-foreground"}>
                    {new Date(job.expiresAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
