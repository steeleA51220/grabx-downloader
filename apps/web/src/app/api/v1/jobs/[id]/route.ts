import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { getOrCreateSession } from "@/lib/session";
import { getPresignedDownloadUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getOrCreateSession(req);
    const jobId = params.id;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { platform: true },
    });

    if (!job) {
      return apiError("NOT_FOUND", "Download job not found.", 404);
    }

    // Check expiration
    if (job.expiresAt && new Date() > job.expiresAt) {
      if (job.status !== "expired") {
        await prisma.job.update({
          where: { id: job.id },
          data: { status: "expired" },
        });
      }
      return NextResponse.json({
        jobId: job.id,
        status: "expired",
        progress: 100,
        error: "This download link has expired (files are kept for 30 minutes).",
      });
    }

    let downloadUrl: string | null = null;
    if (job.status === "ready" && job.storageKey) {
      downloadUrl = `/api/v1/jobs/${job.id}/download`;
    }

    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      media: {
        platform: job.platform?.name || "Generic",
        sourceUrl: job.sourceUrl,
        kind: job.kind,
        resolution: job.resolution,
        videoQuality: job.videoQuality,
        audioQuality: job.audioQuality,
        container: job.container,
        sizeBytes: job.sizeBytes ? Number(job.sizeBytes) : null,
      },
      downloadUrl,
      expiresAt: job.expiresAt,
      error: job.errorCode,
    });
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to retrieve job status", 500);
  }
}
