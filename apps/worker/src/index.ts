import { Worker } from "bullmq";
import Redis from "ioredis";
import { processJob, MediaJobData, ensureStorageBucket } from "./processor";
import { startRetentionCron } from "./retention-cron";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const concurrency = parseInt(process.env.WORKER_CONCURRENCY || "5", 10);

console.log("🚀 Starting GrabX Media Processing Worker...");

// Initialize bucket
ensureStorageBucket().catch((err) => {
  console.warn("Storage initialization warning:", err);
});

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const worker = new Worker<MediaJobData>(
  "grabx-jobs",
  async (job) => {
    console.log(`[Worker] Received job ${job.id} for url: ${job.data.sourceUrl}`);
    await processJob(job.data);
  },
  {
    connection,
    concurrency,
  }
);

worker.on("completed", (job) => {
  console.log(`[Worker] Job ${job.id} completed successfully.`);
});

worker.on("failed", (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);
});

// Start the retention cleanup cron
startRetentionCron();

process.on("SIGTERM", async () => {
  console.log("Shutting down worker...");
  await worker.close();
  process.exit(0);
});
