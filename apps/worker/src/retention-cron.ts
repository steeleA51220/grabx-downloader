import cron from "node-cron";
import { prisma } from "@grabx/database";
import * as Minio from "minio";

const S3_BUCKET = process.env.S3_BUCKET || "grabx-media";
const minioClient = new Minio.Client({
  endPoint: process.env.S3_ENDPOINT || "localhost",
  port: parseInt(process.env.S3_PORT || "9000", 10),
  useSSL: process.env.S3_USE_SSL === "true",
  accessKey: process.env.S3_ACCESS_KEY || "minioadmin",
  secretKey: process.env.S3_SECRET_KEY || "minioadmin",
});

export function startRetentionCron() {
  // Run every 5 minutes
  cron.schedule("*/5 * * * *", async () => {
    console.log("[Retention Cron] Checking for expired media files...");
    try {
      const expiredJobs = await prisma.job.findMany({
        where: {
          status: "ready",
          expiresAt: { lt: new Date() },
          storageKey: { not: null },
        },
      });

      console.log(`[Retention Cron] Found ${expiredJobs.length} expired jobs to clean.`);

      for (const job of expiredJobs) {
        if (job.storageKey) {
          try {
            await minioClient.removeObject(S3_BUCKET, job.storageKey);
            console.log(`[Retention Cron] Deleted expired object: ${job.storageKey}`);
          } catch (delErr) {
            console.error(`[Retention Cron] Failed to delete object ${job.storageKey}:`, delErr);
          }
        }

        await prisma.job.update({
          where: { id: job.id },
          data: { status: "expired" },
        });
      }
    } catch (err) {
      console.error("[Retention Cron] Error executing retention sweep:", err);
    }
  });

  console.log("⏰ Retention cron scheduled to run every 5 minutes.");
}
