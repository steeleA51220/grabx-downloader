import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveImageUrls } from "@/lib/extractors";
import { apiError } from "@/lib/errors";
import { getOrCreateSession, attachSessionCookie } from "@/lib/session";

const imageResolveSchema = z.object({
  url: z.string().url("A valid URL is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getOrCreateSession(req);
    const body = await req.json().catch(() => ({}));
    const parsed = imageResolveSchema.safeParse(body);

    if (!parsed.success) {
      return apiError(
        "INVALID_URL",
        parsed.error.errors[0]?.message || "Invalid image URL provided",
        400
      );
    }

    const images = await resolveImageUrls(parsed.data.url);
    const response = NextResponse.json(images);

    if (session.isNew) {
      attachSessionCookie(response, session.sessionId);
    }

    return response;
  } catch (err: any) {
    const code = err.code || "EXTRACTOR_FAILED";
    const message = err.message || "Failed to extract images from this link.";
    const status = err.statusCode || 400;
    return apiError(code, message, status);
  }
}
