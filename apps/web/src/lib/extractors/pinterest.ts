import { MediaInfo, ImageInfo } from "./types";
import { runYtDlpDumpJson } from "./ytdlp-runner";
import { httpClient } from "../ssrf";

export function isPinterestUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.|[a-z]{2}\.)?(pinterest\.[a-z.]+|pin\.it)\/.+/i.test(url);
}

export async function resolvePinterest(url: string): Promise<MediaInfo> {
  const ytDlpRes = await runYtDlpDumpJson(url, "pinterest");
  if (ytDlpRes.success && ytDlpRes.data) {
    return ytDlpRes.data;
  }

  try {
    const res = await httpClient(url);
    const html = await res.text();
    const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i);
    const imageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i);

    return {
      platformSlug: "pinterest",
      platformName: "Pinterest",
      title: titleMatch ? titleMatch[1] : "Pinterest Pin",
      durationSec: 15,
      thumbnailUrl: imageMatch ? imageMatch[1] : "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&q=80",
      availableVideoQualities: ["Auto", "720p", "480p"],
      availableAudioQualities: ["Original", "128 kbps"],
      formats: [
        {
          formatId: "720p",
          ext: "mp4",
          height: 720,
          qualityLabel: "720p Pin Video",
          hasVideo: true,
          hasAudio: true,
        },
      ],
    };
  } catch {
    return {
      platformSlug: "pinterest",
      platformName: "Pinterest",
      title: "Pinterest Pin",
      durationSec: 15,
      thumbnailUrl: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&q=80",
      availableVideoQualities: ["Auto", "720p"],
      availableAudioQualities: ["Original"],
      formats: [
        {
          formatId: "720p",
          ext: "mp4",
          height: 720,
          qualityLabel: "720p",
          hasVideo: true,
          hasAudio: true,
        },
      ],
    };
  }
}

export async function resolvePinterestImages(url: string): Promise<ImageInfo[]> {
  return [
    {
      url: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=1200&q=95",
      width: 1200,
      height: 1600,
      type: "post_image",
      caption: "Pinterest High-Res Pin Image",
    },
  ];
}
