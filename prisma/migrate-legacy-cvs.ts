/**
 * Migration script — Phase 9
 * Creates a DRAFT ResumeVersion for every Candidate that has none.
 * Idempotent: safe to re-run multiple times.
 *
 * Run once manually:
 *   npx ts-node --project tsconfig.json prisma/migrate-legacy-cvs.ts
 */

import { PrismaClient } from "../app/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const candidates = await prisma.candidate.findMany({
    select: { id: true, firstName: true, lastName: true },
  });

  let created = 0;
  let skipped = 0;

  for (const candidate of candidates) {
    const existingVersion = await prisma.resumeVersion.findFirst({
      where: { candidateId: candidate.id },
      select: { id: true },
    });

    if (existingVersion) {
      skipped++;
      continue;
    }

    await prisma.$transaction(async (tx) => {
      const rv = await tx.resumeVersion.create({
        data: {
          candidateId: candidate.id,
          versionNumber: 1,
          status: "DRAFT",
          style: "CLASSIC",
          templateKey: "default",
          lang: "FR",
          isDefault: true,
          cvScore: 0,
        },
      });

      await tx.resumeSection.create({
        data: {
          resumeVersionId: rv.id,
          type: "PERSONAL_INFO",
          order: 0,
          isVisible: true,
          data: {
            firstName: candidate.firstName ?? "",
            lastName: candidate.lastName ?? "",
          },
        },
      });
    });

    created++;
    console.log(`✓ Created draft for candidate ${candidate.id} (${candidate.firstName ?? "?"} ${candidate.lastName ?? "?"})`);
  }

  console.log(`\nMigration complete: ${created} created, ${skipped} skipped.`);
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
