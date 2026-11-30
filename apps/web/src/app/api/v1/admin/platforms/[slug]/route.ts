import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";
import { getAdminFromRequest } from "@/lib/admin-auth";

const patchSchema = z.object({
  enabled: z.boolean(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return apiError("UNAUTHORIZED", "Admin authentication required", 401);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("INVALID_URL", "Field 'enabled' (boolean) is required", 400);
    }

    const updated = await prisma.platform.update({
      where: { slug: params.slug },
      data: { enabled: parsed.data.enabled },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return apiError("NOT_FOUND", `Platform ${params.slug} not found`, 404);
  }
}
