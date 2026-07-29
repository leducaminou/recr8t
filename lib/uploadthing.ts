import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UTApi } from "uploadthing/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const f = createUploadthing();

export const utapi = new UTApi();

export const ourFileRouter = {
  cvPhoto: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      const session = await getServerSession(authOptions);
      if (!session) throw new Error("Unauthorized");

      // Retrieve current photo URL to delete after upload
      const candidate = await prisma.candidate.findUnique({
        where: { userId: session.user.id },
        select: { photo: true },
      });

      return { userId: session.user.id, oldPhotoUrl: candidate?.photo ?? null };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // Delete the old photo from UploadThing storage if it was hosted there
      if (metadata.oldPhotoUrl) {
        try {
          const oldKey = extractFileKey(metadata.oldPhotoUrl);
          if (oldKey) await utapi.deleteFiles(oldKey);
        } catch {
          // Non-critical — don't fail the upload
        }
      }

      // Update the candidate's photo in the DB
      await prisma.candidate.update({
        where: { userId: metadata.userId },
        data: { photo: file.ufsUrl },
      });

      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

function extractFileKey(url: string): string | null {
  try {
    // UploadThing URLs look like: https://utfs.io/f/<key> or https://<app>.ufs.sh/f/<key>
    const match = url.match(/\/f\/([^/?#]+)/);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}
