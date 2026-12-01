import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { getPresignedDownloadUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const jobId = params.id;
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return apiError("NOT_FOUND", "Download job not found", 404);
    }

    if (job.status === "expired" || (job.expiresAt && new Date() > job.expiresAt)) {
      return apiError(
        "TIMEOUT",
        "Download file has expired (files are kept for 30 minutes). Please generate a new download link.",
        410
      );
    }

    if (job.status !== "ready" || !job.storageKey) {
      return apiError("EXTRACTOR_FAILED", "File is not ready for download yet.", 400);
    }

    try {
      const presigned = await getPresignedDownloadUrl(job.storageKey, 900);
      return NextResponse.redirect(presigned, { status: 302 });
    } catch {
      // Fallback for dev simulation
      return NextResponse.redirect(job.sourceUrl, { status: 302 });
    }
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to prepare download", 500);
  }
}
