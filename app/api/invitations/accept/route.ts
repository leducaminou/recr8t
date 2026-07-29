import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/fr/login?error=invalid-token", request.url));
  }

  const invitation = await prisma.companyInvitation.findUnique({
    where: { token },
    include: { company: true },
  });

  if (!invitation || invitation.expiresAt < new Date() || invitation.acceptedAt) {
    return NextResponse.redirect(new URL("/fr/login?error=invitation-expired", request.url));
  }

  let user = await prisma.user.findUnique({ where: { email: invitation.email } });

  if (!user) {
    const tempPassword = crypto.randomBytes(16).toString("hex");
    user = await prisma.user.create({
      data: {
        email: invitation.email,
        password: await bcrypt.hash(tempPassword, 12),
        role: "COMPANY_MEMBER",
        emailVerified: new Date(),
      },
    });
  }

  const existingMember = await prisma.companyMember.findUnique({
    where: { companyId_userId: { companyId: invitation.companyId, userId: user.id } },
  });

  if (!existingMember) {
    await prisma.companyMember.create({
      data: {
        companyId: invitation.companyId,
        userId: user.id,
        role: invitation.role,
      },
    });
  }

  await prisma.companyInvitation.update({
    where: { id: invitation.id },
    data: { acceptedAt: new Date() },
  });

  return NextResponse.redirect(
    new URL(`/fr/login?invited=1&email=${encodeURIComponent(invitation.email)}`, request.url)
  );
}
