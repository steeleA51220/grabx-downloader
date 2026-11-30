import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@grabx/database";

const COOKIE_NAME = "grabx_session";
const SESSION_SECRET =
  process.env.SESSION_SECRET || "grabx-super-secret-session-salt-change-in-production-min-32-chars";
const IP_PEPPER =
  process.env.IP_HASH_PEPPER || "grabx-ip-hash-pepper-value-for-sha256-privacy";

export function hashIp(ip: string): string {
  return crypto
    .createHash("sha256")
    .update(`${ip}:${IP_PEPPER}`)
    .digest("hex");
}

export function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function signSessionId(sessionId: string): string {
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(sessionId);
  const signature = hmac.digest("base64url");
  return `${sessionId}.${signature}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [sessionId, signature] = parts;
  const hmac = crypto.createHmac("sha256", SESSION_SECRET);
  hmac.update(sessionId);
  const expected = hmac.digest("base64url");
  if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return sessionId;
  }
  return null;
}

export interface SessionContext {
  sessionId: string;
  ipHash: string;
  isNew: boolean;
}

export async function getOrCreateSession(req: NextRequest): Promise<SessionContext> {
  const rawIp = extractClientIp(req);
  const ipHash = hashIp(rawIp);
  const cookieVal = req.cookies.get(COOKIE_NAME)?.value;

  if (cookieVal) {
    const verifiedId = verifySessionToken(cookieVal);
    if (verifiedId) {
      try {
        const existing = await prisma.session.findUnique({
          where: { id: verifiedId },
        });
        if (existing) {
          // Touch lastSeenAt asynchronously
          prisma.session
            .update({
              where: { id: existing.id },
              data: { lastSeenAt: new Date() },
            })
            .catch(() => {});

          return { sessionId: existing.id, ipHash, isNew: false };
        }
      } catch (err) {
        console.error("Session lookup error:", err);
      }
    }
  }

  // Create new session
  const newSession = await prisma.session.create({
    data: {
      ipHash,
      userAgent: req.headers.get("user-agent") || null,
    },
  });

  return { sessionId: newSession.id, ipHash, isNew: true };
}

export function attachSessionCookie(res: NextResponse, sessionId: string) {
  const token = signSessionId(sessionId);
  res.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}
