import { spawn } from "child_process";
import { MediaInfo, FormatOption } from "./types";

export interface YtDlpResult {
  success: boolean;
  data?: MediaInfo;
  errorCode?: string;
  errorMessage?: string;
}

export function parseYtDlpJson(raw: Record<string, any>, platformSlug: string): MediaInfo {
  const formats: FormatOption[] = (raw.formats || []).map((f: any) => ({
    formatId: String(f.format_id || ""),
    ext: String(f.ext || "mp4"),
    resolution: f.resolution || (f.height ? `${f.height}p` : undefined),
    height: f.height || 0,
    width: f.width || 0,
    filesizeApprox: f.filesize_approx || f.filesize || undefined,
    vcodec: f.vcodec,
    acodec: f.acodec,
    hasVideo: f.vcodec && f.vcodec !== "none",
    hasAudio: f.acodec && f.acodec !== "none",
    qualityLabel: f.format_note || (f.height ? `${f.height}p` : undefined),
  }));

  const heights = Array.from(
    new Set(
      formats
        .filter((f) => f.hasVideo && f.height && f.height > 0)
        .map((f) => f.height as number)
    )
  ).sort((a, b) => b - a);

  const standardHeights = [1080, 720, 480, 360, 240, 144];
  const availableVideoQualities = [
    "Auto",
    ...standardHeights
      .filter((h) => heights.some((actual) => actual >= h))
      .map((h) => `${h}p`),
  ];

  const availableAudioQualities = ["Original", "64 kbps", "128 kbps", "192 kbps"];

  return {
    platformSlug,
    platformName: raw.extractor_key || platformSlug.toUpperCase(),
    title: raw.title || "Untitled Media",
    durationSec: Math.round(raw.duration || 0),
    thumbnailUrl: raw.thumbnail || (raw.thumbnails && raw.thumbnails[0]?.url) || null,
    author: raw.uploader || raw.channel || raw.creator,
    availableVideoQualities,
    availableAudioQualities,
    formats,
    rawInfo: {
      id: raw.id,
      uploader: raw.uploader,
      view_count: raw.view_count,
    },
  };
}

export async function runYtDlpDumpJson(url: string, platformSlug: string): Promise<YtDlpResult> {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    const args = [
      "--dump-json",
      "--no-playlist",
      "--no-warnings",
      "--socket-timeout",
      "15",
      url,
    ];

    let child;
    try {
      child = spawn("yt-dlp", args, { timeout: 30000 });
    } catch (err: any) {
      return resolve({
        success: false,
        errorCode: "EXTRACTOR_FAILED",
        errorMessage: err.message || "Failed to spawn yt-dlp",
      });
    }

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (err: any) => {
      return resolve({
        success: false,
        errorCode: "EXTRACTOR_FAILED",
        errorMessage: err.message || "yt-dlp execution error",
      });
    });

    child.on("close", (code) => {
      if (code !== 0 || !stdout.trim()) {
        const lastErrLines = stderr.trim().split("\n").slice(-5).join(" ");
        let errCode = "EXTRACTOR_FAILED";
        if (/private|login|account/i.test(lastErrLines)) {
          errCode = "PRIVATE_CONTENT";
        } else if (/geo|country|region/i.test(lastErrLines)) {
          errCode = "GEO_BLOCKED";
        } else if (/copyright|dmca/i.test(lastErrLines)) {
          errCode = "DRM_NOT_SUPPORTED";
        }

        return resolve({
          success: false,
          errorCode: errCode,
          errorMessage: lastErrLines || "Failed to extract media information",
        });
      }

      try {
        const parsed = JSON.parse(stdout);
        const mediaInfo = parseYtDlpJson(parsed, platformSlug);
        return resolve({
          success: true,
          data: mediaInfo,
        });
      } catch (e: any) {
        return resolve({
          success: false,
          errorCode: "EXTRACTOR_FAILED",
          errorMessage: "Failed to parse metadata",
        });
      }
    });
  });
}
