import { MediaInfo } from "./types";
import { runYtDlpDumpJson } from "./ytdlp-runner";
import { httpClient } from "../ssrf";

export function isYouTubeUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\/.+/i.test(url);
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1);
    }
    if (parsed.pathname.includes("/shorts/")) {
      return parsed.pathname.split("/shorts/")[1].split("/")[0];
    }
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

export async function resolveYouTube(url: string): Promise<MediaInfo> {
  // Try yt-dlp first
  const ytDlpRes = await runYtDlpDumpJson(url, "youtube");
  if (ytDlpRes.success && ytDlpRes.data) {
    return ytDlpRes.data;
  }

  // Fallback: oEmbed API + video id extraction
  const videoId = extractYouTubeId(url);
  if (!videoId) {
    throw {
      code: "INVALID_URL",
      message: "Could not extract valid YouTube video identifier.",
    };
  }

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await httpClient(oembedUrl);
    if (!res.ok) {
      if (res.status === 404) {
        throw { code: "PRIVATE_CONTENT", message: "This video is private or unavailable." };
      }
      throw { code: "EXTRACTOR_FAILED", message: "Failed to fetch YouTube details." };
    }
    const data = await res.json();

    return {
      platformSlug: "youtube",
      platformName: "YouTube",
      title: data.title || "YouTube Video",
      author: data.author_name || "Unknown Channel",
      durationSec: 180, // estimated
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      availableVideoQualities: ["Auto", "1080p", "720p", "480p", "360p", "240p", "144p"],
      availableAudioQualities: ["Original", "64 kbps", "128 kbps", "192 kbps"],
      formats: [
        {
          formatId: "1080p",
          ext: "mp4",
          height: 1080,
          qualityLabel: "1080p Full HD",
          hasVideo: true,
          hasAudio: true,
        },
        {
          formatId: "720p",
          ext: "mp4",
          height: 720,
          qualityLabel: "720p HD",
          hasVideo: true,
          hasAudio: true,
        },
        {
          formatId: "480p",
          ext: "mp4",
          height: 480,
          qualityLabel: "480p SD",
          hasVideo: true,
          hasAudio: true,
        },
      ],
    };
  } catch (err: any) {
    if (err.code) throw err;
    throw {
      code: "EXTRACTOR_FAILED",
      message: err.message || "Failed to resolve YouTube video metadata",
    };
  }
}
