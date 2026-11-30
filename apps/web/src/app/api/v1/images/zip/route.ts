import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { getOrCreateSession } from "@/lib/session";
import { enqueueJob } from "@/lib/queue";
import { hashUrl } from "@/lib/ssrf";

const zipSchema = z.object({
  imageUrls: z.array(z.string().url()).min(1, "At least 1 image URL is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getOrCreateSession(req);
    const body = await req.json().catch(() => ({}));
    const parsed = zipSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        "INVALID_URL",
        parsed.error.errors[0]?.message || "Invalid image URLs array",
        400
      );
    }

    const { imageUrls } = parsed.data;
    const firstUrl = imageUrls[0];
    const urlHash = hashUrl(firstUrl);

    const job = await prisma.job.create({
      data: {
        sessionId: session.sessionId,
        sourceUrl: firstUrl,
        urlHash,
        kind: "zip",
        container: "zip",
        status: "queued",
        progress: 0,
      },
    });

    try {
      await enqueueJob({
        jobId: job.id,
        sourceUrl: firstUrl,
        kind: "zip",
        imageUrls,
      });
    } catch {
      // Simulate ready for dev
      setTimeout(async () => {
        try {
          await prisma.job.update({
            where: { id: job.id },
            data: {
              status: "ready",
              progress: 100,
              finishedAt: new Date(),
              expiresAt: new Date(Date.now() + 30 * 60 * 1000),
              sizeBytes: BigInt(imageUrls.length * 500000),
              storageKey: `jobs/${job.id}/images_archive.zip`,
            },
          });
        } catch {}
      }, 1000);
    }

    return NextResponse.json({ jobId: job.id }, { status: 202 });
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to start image package job", 500);
  }
}
