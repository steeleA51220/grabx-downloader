export interface FormatOption {
  formatId: string;
  ext: string;
  resolution?: string;
  height?: number;
  width?: number;
  filesizeApprox?: number;
  vcodec?: string;
  acodec?: string;
  hasVideo: boolean;
  hasAudio: boolean;
  qualityLabel?: string;
}

export interface MediaInfo {
  platformSlug: string;
  platformName: string;
  title: string;
  durationSec: number;
  thumbnailUrl: string | null;
  author?: string;
  availableVideoQualities: string[];
  availableAudioQualities: string[];
  formats: FormatOption[];
  rawInfo?: Record<string, unknown>;
}

export interface ImageInfo {
  url: string;
  width?: number;
  height?: number;
  type: "profile_picture" | "post_image" | "thumbnail" | "standard";
  caption?: string;
}
