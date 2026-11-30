import { Queue } from "bullmq";
import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

let redisClient: Redis | null = null;
let jobQueue: Queue | null = null;

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }
  return redisClient;
}

export function getJobQueue(): Queue {
  if (!jobQueue) {
    jobQueue = new Queue("grabx-jobs", {
      connection: getRedisClient(),
      defaultJobOptions: {
        attempts: 2,
        backoff: {
          type: "exponential",
          delay: 3000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
    });
  }
  return jobQueue;
}

export interface JobPayload {
  jobId: string;
  sourceUrl: string;
  kind: "video" | "audio" | "image" | "zip";
  videoQuality?: string;
  audioQuality?: string;
  format?: string;
  audioOnly?: boolean;
  imageUrls?: string[];
}

export async function enqueueJob(payload: JobPayload): Promise<void> {
  const queue = getJobQueue();
  await queue.add("process-media", payload, {
    jobId: payload.jobId,
  });
}
