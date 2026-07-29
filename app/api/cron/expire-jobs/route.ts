import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { subDays } from "date-fns";

const resend = new Resend(process.env.RESEND_API_KEY);

// Called by Vercel Cron or external scheduler daily at 01:00 UTC.
// Authorization: Bearer ${CRON_SECRET}
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const warningDate = subDays(now, 53); // published 53 days ago = 7 days left before 60-day expiry

  // 1. Expire jobs that passed their expiresAt
  const expired = await prisma.job.updateMany({
    where: {
      status: "PUBLISHED",
      expiresAt: { lte: now },
      deletedAt: null,
    },
    data: { status: "EXPIRED" },
  });

  // 2. Send E16 expiry warning for jobs expiring in ~7 days (published 53 days ago)
  const expiringJobs = await prisma.job.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: {
        gte: subDays(warningDate, 1),
        lte: warningDate,
      },
      deletedAt: null,
    },
    include: {
      company: {
        include: {
          members: {
            where: { role: "OWNER" },
            include: { user: { select: { email: true, name: true } } },
            take: 1,
          },
        },
      },
    },
  });

  let emailsSent = 0;
  for (const job of expiringJobs) {
    const owner = job.company.members[0]?.user;
    if (!owner?.email) continue;

    try {
      await resend.emails.send({
        from: "Recr8t <no-reply@recr8t.com>",
        to: owner.email,
        subject: `Votre offre "${job.title}" expire dans 7 jours`,
        html: `<p>Bonjour,</p>
<p>Votre offre <strong>${job.title}</strong> expire dans 7 jours. Renouvelez-la depuis votre tableau de bord pour continuer à recevoir des candidatures.</p>
<p><a href="${process.env.NEXTAUTH_URL}/fr/company/jobs">Gérer mes offres →</a></p>`,
      });
      emailsSent++;
    } catch {}
  }

  return NextResponse.json({
    expired: expired.count,
    warnings: expiringJobs.length,
    emailsSent,
  });
}
