import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveCvTheme } from "@/src/features/resume/lib/cv-theme";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const candidate = await prisma.candidate.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!candidate) return new NextResponse("Forbidden", { status: 403 });

  const resume = await prisma.resumeVersion.findUnique({
    where: { id: params.id },
    include: { sections: { orderBy: { order: "asc" } } },
  });

  if (!resume) return new NextResponse("Not found", { status: 404 });
  if (resume.candidateId !== candidate.id) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // Dynamic import of react-pdf to avoid SSR bundling issues
  const { renderToBuffer } = await import("@react-pdf/renderer");
  const { ResumePdfDocument } = await import(
    "@/src/features/resume/lib/pdf/ResumePdfDocument"
  );

  const theme = resolveCvTheme(
    resume.templateKey,
    resume.themeJson as object | null
  );

  const buffer = await renderToBuffer(
    ResumePdfDocument({ resume, theme })
  );

  const name = resume.label
    ? `cv-${resume.label.toLowerCase().replace(/\s+/g, "-")}.pdf`
    : `cv-${resume.id}.pdf`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  });
}
