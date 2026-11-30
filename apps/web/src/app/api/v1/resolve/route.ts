import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveMediaUrl } from "@/lib/extractors";
import { apiError } from "@/lib/errors";
import { getOrCreateSession, attachSessionCookie } from "@/lib/session";

const resolveSchema = z.object({
  url: z.string().url("A valid URL is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getOrCreateSession(req);
    const body = await req.json().catch(() => ({}));
    const parseRes = resolveSchema.safeParse(body);

    if (!parseRes.success) {
      return apiError(
        "INVALID_URL",
        parseRes.error.errors[0]?.message || "Invalid URL provided",
        400
      );
    }

    const { url } = parseRes.data;
    const { mediaInfo } = await resolveMediaUrl(url);

    const response = NextResponse.json(mediaInfo);
    if (session.isNew) {
      attachSessionCookie(response, session.sessionId);
    }
    return response;
  } catch (err: any) {
    const code = err.code || "EXTRACTOR_FAILED";
    const message = err.message || "Failed to resolve media from this link.";
    const status = err.statusCode || 400;
    return apiError(code, message, status);
  }
}
