/*
  Warnings:

  - You are about to drop the column `cvId` on the `applications` table. All the data in the column will be lost.
  - You are about to drop the column `cvSnapshot` on the `applications` table. All the data in the column will be lost.
  - You are about to drop the `candidate_cvs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `cv_sections` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `resumeVersionId` to the `applications` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "applications" DROP CONSTRAINT "applications_cvId_fkey";

-- DropForeignKey
ALTER TABLE "candidate_cvs" DROP CONSTRAINT "candidate_cvs_candidateId_fkey";

-- DropForeignKey
ALTER TABLE "cv_sections" DROP CONSTRAINT "cv_sections_cvId_fkey";

-- AlterTable
ALTER TABLE "applications" DROP COLUMN "cvId",
DROP COLUMN "cvSnapshot",
ADD COLUMN     "resumeVersionId" TEXT NOT NULL;

-- DropTable
DROP TABLE "candidate_cvs";

-- DropTable
DROP TABLE "cv_sections";

-- CreateTable
CREATE TABLE "resume_versions" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "parentResumeId" TEXT,
    "versionNumber" INTEGER NOT NULL DEFAULT 1,
    "label" TEXT,
    "status" "CvStatus" NOT NULL DEFAULT 'DRAFT',
    "style" "CvStyle" NOT NULL DEFAULT 'CLASSIC',
    "templateKey" TEXT NOT NULL DEFAULT 'default',
    "lang" "JobLang" NOT NULL DEFAULT 'FR',
    "cvScore" INTEGER NOT NULL DEFAULT 0,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resume_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resume_sections" (
    "id" TEXT NOT NULL,
    "resumeVersionId" TEXT NOT NULL,
    "type" "CvSectionType" NOT NULL,
    "order" INTEGER NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resume_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resume_versions_candidateId_idx" ON "resume_versions"("candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "resume_versions_candidateId_versionNumber_key" ON "resume_versions"("candidateId", "versionNumber");

-- CreateIndex
CREATE INDEX "resume_sections_resumeVersionId_idx" ON "resume_sections"("resumeVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "resume_sections_resumeVersionId_type_key" ON "resume_sections"("resumeVersionId", "type");

-- AddForeignKey
ALTER TABLE "resume_versions" ADD CONSTRAINT "resume_versions_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_versions" ADD CONSTRAINT "resume_versions_parentResumeId_fkey" FOREIGN KEY ("parentResumeId") REFERENCES "resume_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_sections" ADD CONSTRAINT "resume_sections_resumeVersionId_fkey" FOREIGN KEY ("resumeVersionId") REFERENCES "resume_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_resumeVersionId_fkey" FOREIGN KEY ("resumeVersionId") REFERENCES "resume_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
