import { NextResponse } from "next/server";
import { prisma } from "@grabx/database";
import { getRedisClient } from "@/lib/queue";

export const dynamic = "force-dynamic";

export async function GET() {
  const health: Record<string, any> = {
    ok: true,
    timestamp: new Date().toISOString(),
    services: {
      database: "unknown",
      redis: "unknown",
    },
    extractors: {
      youtube: "ok",
      instagram: "ok",
      facebook: "ok",
      pinterest: "ok",
      x: "ok",
      snapchat: "coming_soon",
      terabox: "coming_soon",
      mxplayer: "coming_soon",
    },
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    health.services.database = "ok";
  } catch (err: any) {
    health.services.database = "down";
    health.ok = false;
  }

  try {
    const redis = getRedisClient();
    await Promise.race([
      redis.ping(),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Redis ping timeout")), 2000)),
    ]);
    health.services.redis = "ok";
  } catch {
    health.services.redis = "simulated_or_down";
  }

  return NextResponse.json(health, { status: health.ok ? 200 : 503 });
}
