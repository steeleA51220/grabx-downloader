import { prisma } from "@grabx/database";
import { httpClient } from "./ssrf";

const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY || "1x0000000000000000000000000000000AA";

export interface RateLimitStatus {
  allowed: boolean;
  requiresCaptcha: boolean;
  hardBlocked: boolean;
  remainingInHour: number;
  resetMinutes: number;
  reason?: string;
}

export async function verifyTurnstileToken(token?: string, ip?: string): Promise<boolean> {
  // If in dev or using test token, auto pass
  if (!token) return false;
  if (process.env.NODE_ENV !== "production" && (token === "dummy-turnstile-token" || token.startsWith("1x"))) {
    return true;
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", TURNSTILE_SECRET);
    formData.append("response", token);
    if (ip) formData.append("remoteip", ip);

    const res = await httpClient("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    const data = await res.json();
    return Boolean(data.success);
  } catch (err) {
    console.error("Turnstile verification error:", err);
    return false;
  }
}

export async function checkRateLimit(
  ipHash: string,
  endpoint: string = "/api/v1/jobs",
  turnstileToken?: string
): Promise<RateLimitStatus> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  // Check recent rate events in the last hour
  const hourlyCount = await prisma.rateEvent.count({
    where: {
      ipHash,
      endpoint,
      createdAt: { gte: oneHourAgo },
    },
  });

  const remaining = Math.max(0, 10 - hourlyCount);
  const resetMinutes = 60;

  // After 10 jobs/hour -> hard block
  if (hourlyCount >= 10) {
    return {
      allowed: false,
      requiresCaptcha: true,
      hardBlocked: true,
      remainingInHour: 0,
      resetMinutes,
      reason: "Rate limit exceeded (10 jobs/hour). Please try again in 1 hour.",
    };
  }

  // After 5 jobs/hour -> require Turnstile captcha
  if (hourlyCount >= 5) {
    const isCaptchaValid = await verifyTurnstileToken(turnstileToken);
    if (!isCaptchaValid) {
      return {
        allowed: false,
        requiresCaptcha: true,
        hardBlocked: false,
        remainingInHour: remaining,
        resetMinutes,
        reason: "Captcha verification required to continue downloading.",
      };
    }
  }

  // Check concurrent active jobs (max 3 concurrent)
  const activeJobs = await prisma.job.count({
    where: {
      session: { ipHash },
      status: { in: ["queued", "preparing", "downloading", "processing"] },
    },
  });

  if (activeJobs >= 3) {
    return {
      allowed: false,
      requiresCaptcha: false,
      hardBlocked: false,
      remainingInHour: remaining,
      resetMinutes,
      reason: "Maximum 3 concurrent jobs running. Please wait for previous jobs to complete.",
    };
  }

  return {
    allowed: true,
    requiresCaptcha: false,
    hardBlocked: false,
    remainingInHour: remaining,
    resetMinutes,
  };
}

export async function recordRateEvent(ipHash: string, endpoint: string) {
  try {
    await prisma.rateEvent.create({
      data: {
        ipHash,
        endpoint,
      },
    });
  } catch (err) {
    console.error("Failed to record rate event:", err);
  }
}
