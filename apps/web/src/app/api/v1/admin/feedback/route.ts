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

  try {
    const feedbackList = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json(feedbackList);
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to retrieve feedback list", 500);
  }
}
