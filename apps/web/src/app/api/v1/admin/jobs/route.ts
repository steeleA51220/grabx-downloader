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

  const { searchParams } = new URL(req.url);
  const platform = searchParams.get("platform");
  const status = searchParams.get("status");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = 25;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (platform) {
    where.platform = { slug: platform };
  }
  if (status) {
    where.status = status;
  }

  try {
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { platform: true },
      }),
      prisma.job.count({ where }),
    ]);

    const serialized = jobs.map((j) => ({
      ...j,
      sizeBytes: j.sizeBytes ? Number(j.sizeBytes) : null,
    }));

    return NextResponse.json({
      jobs: serialized,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to retrieve jobs list", 500);
  }
}
