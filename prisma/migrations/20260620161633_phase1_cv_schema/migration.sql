-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CvSectionType" ADD VALUE 'SUMMARY';
ALTER TYPE "CvSectionType" ADD VALUE 'PUBLICATIONS';
ALTER TYPE "CvSectionType" ADD VALUE 'OPEN_SOURCE';
ALTER TYPE "CvSectionType" ADD VALUE 'VOLUNTEERING';
ALTER TYPE "CvSectionType" ADD VALUE 'INTERESTS';
ALTER TYPE "CvSectionType" ADD VALUE 'REFERENCES';
ALTER TYPE "CvSectionType" ADD VALUE 'LINKS';

-- DropIndex
DROP INDEX "resume_versions_candidateId_idx";

-- AlterTable
ALTER TABLE "candidates" ADD COLUMN     "isAvailable" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "resume_versions" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ADD COLUMN     "pdfUrl" TEXT,
ADD COLUMN     "snapshotJson" JSONB,
ADD COLUMN     "thumbnailUrl" TEXT,
ALTER COLUMN "cvScore" SET DEFAULT 0,
ALTER COLUMN "cvScore" SET DATA TYPE DOUBLE PRECISION;

-- CreateIndex
CREATE INDEX "resume_versions_candidateId_isDefault_idx" ON "resume_versions"("candidateId", "isDefault");

-- CreateIndex
CREATE INDEX "resume_versions_candidateId_status_idx" ON "resume_versions"("candidateId", "status");
