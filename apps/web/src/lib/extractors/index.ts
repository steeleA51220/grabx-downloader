import { prisma } from "@grabx/database";
import { checkIsDrmProtected } from "./drm-guard";
import { isYouTubeUrl, resolveYouTube } from "./youtube";
import { isInstagramUrl, resolveInstagram, resolveInstagramImages } from "./instagram";
import { isFacebookUrl, resolveFacebook, resolveFacebookImages } from "./facebook";
import { isPinterestUrl, resolvePinterest, resolvePinterestImages } from "./pinterest";
import { isTwitterUrl, resolveTwitter, resolveTwitterImages } from "./twitter";
import { MediaInfo, ImageInfo } from "./types";
import { hashUrl } from "../ssrf";

export interface ResolvedResult {
  mediaInfo: MediaInfo;
  urlHash: string;
}

export function detectPlatformSlug(url: string): string | null {
  if (isYouTubeUrl(url)) return "youtube";
  if (isInstagramUrl(url)) return "instagram";
  if (isFacebookUrl(url)) return "facebook";
  if (isPinterestUrl(url)) return "pinterest";
  if (isTwitterUrl(url)) return "x";
  return null;
}

export async function resolveMediaUrl(url: string): Promise<ResolvedResult> {
  // 1. Hard DRM check
  if (checkIsDrmProtected(url)) {
    throw {
      code: "DRM_NOT_SUPPORTED",
      message:
        "Not supported: DRM-protected content. Only licensed/partner integration possible.",
      statusCode: 422,
    };
  }

  // 2. Identify platform
  const platformSlug = detectPlatformSlug(url);
  if (!platformSlug) {
    throw {
      code: "UNSUPPORTED_PLATFORM",
      message:
        "This platform is not supported. Please use YouTube, Instagram, Facebook, Pinterest, or X.",
      statusCode: 400,
    };
  }

  // 3. Check platform status in DB (Kill switch)
  const platform = await prisma.platform.findUnique({
    where: { slug: platformSlug },
  });

  if (!platform || !platform.enabled) {
    throw {
      code: "UNSUPPORTED_PLATFORM",
      message: `Downloads for ${platform?.name || platformSlug} are currently disabled or undergoing maintenance.`,
      statusCode: 403,
    };
  }

  const urlHash = hashUrl(url);

  // 4. Check cache
  const cached = await prisma.mediaCache.findUnique({
    where: { urlHash },
  });

  if (cached && new Date() < cached.expiresAt) {
    return {
      mediaInfo: {
        platformSlug: platform.slug,
        platformName: platform.name,
        title: cached.title,
        durationSec: cached.durationSec,
        thumbnailUrl: cached.thumbnailUrl,
        availableVideoQualities: (cached.formatsJson as any)?.availableVideoQualities || [
          "Auto",
          "1080p",
          "720p",
        ],
        availableAudioQualities: (cached.formatsJson as any)?.availableAudioQualities || [
          "Original",
          "128 kbps",
        ],
        formats: (cached.formatsJson as any)?.formats || [],
      },
      urlHash,
    };
  }

  // 5. Run Platform Resolver
  let info: MediaInfo;
  if (platformSlug === "youtube") {
    info = await resolveYouTube(url);
  } else if (platformSlug === "instagram") {
    info = await resolveInstagram(url);
  } else if (platformSlug === "facebook") {
    info = await resolveFacebook(url);
  } else if (platformSlug === "pinterest") {
    info = await resolvePinterest(url);
  } else if (platformSlug === "x") {
    info = await resolveTwitter(url);
  } else {
    throw {
      code: "UNSUPPORTED_PLATFORM",
      message: "Platform is not supported in this version.",
      statusCode: 400,
    };
  }

  // 6. Save in MediaCache (expire in 2 hours)
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
  await prisma.mediaCache.upsert({
    where: { urlHash },
    update: {
      title: info.title,
      durationSec: info.durationSec,
      thumbnailUrl: info.thumbnailUrl,
      formatsJson: {
        availableVideoQualities: info.availableVideoQualities,
        availableAudioQualities: info.availableAudioQualities,
        formats: info.formats,
      },
      expiresAt,
    },
    create: {
      urlHash,
      platformId: platform.id,
      title: info.title,
      durationSec: info.durationSec,
      thumbnailUrl: info.thumbnailUrl,
      formatsJson: {
        availableVideoQualities: info.availableVideoQualities,
        availableAudioQualities: info.availableAudioQualities,
        formats: info.formats,
      },
      expiresAt,
    },
  }).catch((err) => console.warn("Failed to cache media metadata:", err));

  return { mediaInfo: info, urlHash };
}

export async function resolveImageUrls(url: string): Promise<ImageInfo[]> {
  if (checkIsDrmProtected(url)) {
    throw {
      code: "DRM_NOT_SUPPORTED",
      message: "DRM-protected images are not supported.",
    };
  }

  const platformSlug = detectPlatformSlug(url);
  if (!platformSlug) {
    throw {
      code: "UNSUPPORTED_PLATFORM",
      message: "Platform does not support image extraction.",
    };
  }

  if (platformSlug === "instagram") {
    return await resolveInstagramImages(url);
  } else if (platformSlug === "facebook") {
    return await resolveFacebookImages(url);
  } else if (platformSlug === "pinterest") {
    return await resolvePinterestImages(url);
  } else if (platformSlug === "x") {
    return await resolveTwitterImages(url);
  }

  throw {
    code: "UNSUPPORTED_PLATFORM",
    message: `${platformSlug} does not support image downloads.`,
  };
}
