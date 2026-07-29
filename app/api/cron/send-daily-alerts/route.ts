import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find all DAILY alerts with pending jobs
  const alerts = await prisma.jobAlert.findMany({
    where: {
      frequency: "DAILY",
      isActive: true,
      pendingJobs: { some: {} },
    },
    include: {
      user: { select: { email: true, name: true } },
      pendingJobs: {
        include: {
          job: {
            include: {
              company: { select: { name: true } },
              country: { select: { name: true } },
              jobCategory: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  let sent = 0;

  for (const alert of alerts) {
    if (!alert.user.email) continue;
    const jobs = alert.pendingJobs.map((p) => p.job);
    if (jobs.length === 0) continue;

    try {
      await resend.emails.send({
        from: "Recr8t Alertes <alerts@recr8t.com>",
        to: alert.user.email,
        subject: `${jobs.length} nouvelle${jobs.length > 1 ? "s" : ""} offre${jobs.length > 1 ? "s" : ""} pour vous`,
        html: `<p>Bonjour ${alert.user.name ?? ""},</p>
<p>Voici les offres correspondant à vos critères :</p>
<ul>
${jobs.map((j) => `<li><strong>${j.title}</strong> — ${j.company.name} (${j.country?.name ?? ""})<br/><a href="${process.env.NEXTAUTH_URL}/fr/jobs/${j.slug}">Voir l'offre →</a></li>`).join("\n")}
</ul>
<p style="font-size:12px;color:#94a3b8;">
  <a href="${process.env.NEXTAUTH_URL}/api/alerts/unsubscribe?token=${alert.unsubscribeToken}">Se désabonner</a>
</p>`,
      });

      // Delete sent pending entries
      await prisma.jobAlertPending.deleteMany({
        where: { alertId: alert.id },
      });

      sent++;
    } catch {}
  }

  return NextResponse.json({ alertsProcessed: alerts.length, sent });
}
