import * as Minio from "minio";

const endpoint = process.env.S3_ENDPOINT || "localhost";
const port = parseInt(process.env.S3_PORT || "9000", 10);
const useSSL = process.env.S3_USE_SSL === "true";
const accessKey = process.env.S3_ACCESS_KEY || "minioadmin";
const secretKey = process.env.S3_SECRET_KEY || "minioadmin";
export const S3_BUCKET = process.env.S3_BUCKET || "grabx-media";

export const minioClient = new Minio.Client({
  endPoint: endpoint,
  port,
  useSSL,
  accessKey,
  secretKey,
});

export async function ensureBucket() {
  try {
    const exists = await minioClient.bucketExists(S3_BUCKET);
    if (!exists) {
      await minioClient.makeBucket(S3_BUCKET, process.env.S3_REGION || "us-east-1");
    }
  } catch (err) {
    console.warn("Storage ensureBucket warning (MinIO might be starting):", err);
  }
}

export async function getPresignedDownloadUrl(
  storageKey: string,
  expiresSeconds: number = 900 // 15 mins
): Promise<string> {
  return await minioClient.presignedGetObject(S3_BUCKET, storageKey, expiresSeconds);
}

export async function deleteObject(storageKey: string): Promise<void> {
  try {
    await minioClient.removeObject(S3_BUCKET, storageKey);
  } catch (err) {
    console.error(`Failed to delete object ${storageKey} from storage:`, err);
  }
}
