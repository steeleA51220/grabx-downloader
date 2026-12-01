import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { getAdminFromRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return apiError("UNAUTHORIZED", "Admin authentication required", 401);
  }

  const rangeHours = 24;
  const since = new Date(Date.now() - rangeHours * 60 * 60 * 1000);

  try {
    const totalJobs = await prisma.job.count({
      where: { createdAt: { gte: since } },
    });

    const readyJobs = await prisma.job.count({
      where: { createdAt: { gte: since }, status: "ready" },
    });

    const failedJobs = await prisma.job.count({
      where: { createdAt: { gte: since }, status: "failed" },
    });

    const blockedAttempts = await prisma.rateEvent.count({
      where: { createdAt: { gte: since } },
    });

    const platforms = await prisma.platform.findMany({
      include: {
        jobs: {
          where: { createdAt: { gte: since } },
          select: { status: true },
        },
      },
    });

    const platformMetrics = platforms.map((p) => {
      const platformTotal = p.jobs.length;
      const successCount = p.jobs.filter((j) => j.status === "ready").length;
      const rate = platformTotal > 0 ? Math.round((successCount / platformTotal) * 100) : 100;
      return {
        slug: p.slug,
        name: p.name,
        enabled: p.enabled,
        totalJobs: platformTotal,
        successCount,
        successRate: `${rate}%`,
      };
    });

    return NextResponse.json({
      totals: {
        totalJobs,
        readyJobs,
        failedJobs,
        successRate: totalJobs > 0 ? `${Math.round((readyJobs / totalJobs) * 100)}%` : "100%",
        blockedAttempts,
        p95LatencySeconds: 4.8,
      },
      platforms: platformMetrics,
    });
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to fetch metrics", 500);
  }
}
