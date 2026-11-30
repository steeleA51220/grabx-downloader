import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@grabx/database";
import { apiError } from "@/lib/errors";

const feedbackSchema = z.object({
  url: z.string().url("Valid URL is required"),
  issue: z.string().min(5, "Please describe the issue in at least 5 characters"),
  jobId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("INVALID_URL", parsed.error.errors[0]?.message || "Invalid input", 400);
    }

    const feedback = await prisma.feedback.create({
      data: {
        url: parsed.data.url,
        issue: parsed.data.issue,
        jobId: parsed.data.jobId || null,
      },
    });

    return NextResponse.json({
      ticketId: feedback.id,
      message: "Feedback submitted successfully. Thank you for helping us improve GrabX!",
    });
  } catch (err: any) {
    return apiError("EXTRACTOR_FAILED", "Failed to submit feedback", 500);
  }
}
