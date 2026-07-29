/*
  Warnings:

  - You are about to drop the column `fileName` on the `candidate_cvs` table. All the data in the column will be lost.
  - You are about to drop the column `filePath` on the `candidate_cvs` table. All the data in the column will be lost.
  - You are about to drop the column `fileSize` on the `candidate_cvs` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "CvStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'HIDDEN', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CvStyle" AS ENUM ('CLASSIC', 'ANGLOSAXON', 'CANADIAN');

-- CreateEnum
CREATE TYPE "CvSectionType" AS ENUM ('PERSONAL_INFO', 'EXPERIENCE', 'EDUCATION', 'SKILLS', 'LANGUAGES', 'CERTIFICATIONS', 'PROJECTS', 'ACHIEVEMENTS', 'PORTFOLIO', 'CUSTOM');

-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "cvSnapshot" JSONB;

-- AlterTable
ALTER TABLE "candidate_cvs" DROP COLUMN "fileName",
DROP COLUMN "filePath",
DROP COLUMN "fileSize",
ADD COLUMN     "cvScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lang" "JobLang" NOT NULL DEFAULT 'FR',
ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "status" "CvStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "style" "CvStyle" NOT NULL DEFAULT 'CLASSIC',
ADD COLUMN     "templateKey" TEXT NOT NULL DEFAULT 'default';

-- CreateTable
CREATE TABLE "cv_sections" (
    "id" TEXT NOT NULL,
    "cvId" TEXT NOT NULL,
    "type" "CvSectionType" NOT NULL,
    "order" INTEGER NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cv_sections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cv_sections_cvId_idx" ON "cv_sections"("cvId");

-- CreateIndex
CREATE UNIQUE INDEX "cv_sections_cvId_type_key" ON "cv_sections"("cvId", "type");

-- AddForeignKey
ALTER TABLE "cv_sections" ADD CONSTRAINT "cv_sections_cvId_fkey" FOREIGN KEY ("cvId") REFERENCES "candidate_cvs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
