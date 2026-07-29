import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return new NextResponse("Token manquant", { status: 400 });
  }

  const alert = await prisma.jobAlert.findUnique({ where: { unsubscribeToken: token } });
  if (!alert) {
    return new NextResponse("Lien invalide ou expiré", { status: 404 });
  }

  await prisma.jobAlert.update({
    where: { unsubscribeToken: token },
    data: { isActive: false },
  });

  return new NextResponse(
    `<!DOCTYPE html><html><body style="font-family:Inter,sans-serif;max-width:500px;margin:60px auto;text-align:center;padding:0 24px;">
      <h2 style="color:#0f172a;font-size:20px;margin-bottom:8px;">Désabonnement confirmé</h2>
      <p style="color:#64748b;font-size:14px;">Vous ne recevrez plus d'emails d'alerte emploi pour ces critères.</p>
      <a href="${process.env.NEXTAUTH_URL ?? "https://recr8t.com"}" style="display:inline-block;margin-top:20px;color:#6366f1;font-size:14px;">Retour à Recr8t</a>
    </body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
