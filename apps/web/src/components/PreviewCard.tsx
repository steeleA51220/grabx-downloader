"use client";

import * as React from "react";
import Image from "next/image";
import {
  Download,
  Clock,
  Video,
  Music,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Layers,
  FileCheck,
  Check,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Chip } from "./ui/chip";
import { Skeleton } from "./ui/skeleton";
import { formatDuration } from "@/lib/utils";
import { MediaInfo } from "@/lib/extractors/types";

interface PreviewCardProps {
  state: "idle" | "resolving" | "ready" | "error" | "rate_limited";
  mediaInfo: MediaInfo | null;
  errorMessage?: string;
  errorCode?: string;
  onDownload: (config: {
    videoQuality: string;
    audioQuality: string;
    format: "mp4" | "mp3" | "m4a";
    audioOnly: boolean;
  }) => void;
  onClear: () => void;
  isDownloading: boolean;
}

const ALL_QUALITIES = ["Auto", "1080p", "720p", "480p", "360p", "240p", "144p"];
const AUDIO_QUALITIES = ["Original", "64 kbps", "128 kbps", "192 kbps"];

export function PreviewCard({
  state,
  mediaInfo,
  errorMessage,
  errorCode,
  onDownload,
  onClear,
  isDownloading,
}: PreviewCardProps) {
  const [selectedQuality, setSelectedQuality] = React.useState("Auto");
  const [selectedAudioQuality, setSelectedAudioQuality] = React.useState("Original");
  const [selectedFormat, setSelectedFormat] = React.useState<"mp4" | "mp3" | "m4a">("mp4");
  const [audioOnly, setAudioOnly] = React.useState(false);

  React.useEffect(() => {
    setSelectedQuality("Auto");
    setSelectedAudioQuality("Original");
    setSelectedFormat("mp4");
    setAudioOnly(false);
  }, [mediaInfo]);

  if (state === "idle") {
    return null;
  }

  if (state === "resolving") {
    return (
      <Card className="w-full overflow-hidden p-6 animate-pulse">
        <div className="flex flex-col sm:flex-row gap-6">
          <Skeleton className="w-full sm:w-64 h-44 rounded-xl shrink-0" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-6 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
            <div className="pt-4 space-y-3">
              <Skeleton className="h-8 w-full rounded-md" />
              <Skeleton className="h-8 w-2/3 rounded-md" />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (state === "error") {
    return (
      <Card className="w-full p-6 border-red-500/30 bg-red-950/20 text-red-200">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-xl bg-red-500/20 text-red-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-red-300">Extraction Error</h4>
              {errorCode && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-900/60 text-red-200 border border-red-800">
                  {errorCode}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-red-200/90 leading-relaxed">
              {errorMessage || "Unable to download from this link. Please ensure the URL is public and valid."}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Button size="sm" variant="outline" onClick={onClear} className="text-xs">
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Try Another Link
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (state === "rate_limited") {
    return (
      <Card className="w-full p-6 border-amber-500/30 bg-amber-950/20 text-amber-200">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-amber-300">Rate Limit Exceeded</h4>
            <p className="mt-1 text-sm text-amber-200/90">
              {errorMessage || "Hourly guest download limit reached. Please wait or verify via captcha."}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (!mediaInfo) return null;

  const availableQualities = mediaInfo.availableVideoQualities || ["Auto"];

  const handleDownloadClick = () => {
    onDownload({
      videoQuality: selectedQuality,
      audioQuality: selectedAudioQuality,
      format: audioOnly ? (selectedFormat === "mp4" ? "mp3" : selectedFormat) : selectedFormat,
      audioOnly,
    });
  };

  return (
    <Card className="w-full overflow-hidden p-5 sm:p-7 shadow-xl border border-border/80">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Thumbnail */}
        <div className="relative w-full md:w-72 h-48 rounded-xl overflow-hidden bg-muted/60 shrink-0 group border border-border/50">
          {mediaInfo.thumbnailUrl ? (
            <img
              src={mediaInfo.thumbnailUrl}
              alt={mediaInfo.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <Video className="w-12 h-12 opacity-40 mb-2" />
              <span className="text-xs">Media Preview</span>
            </div>
          )}

          {/* Duration Badge */}
          {mediaInfo.durationSec > 0 && (
            <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-[11px] font-semibold text-white flex items-center gap-1 shadow-sm">
              <Clock className="w-3 h-3" />
              <span>{formatDuration(mediaInfo.durationSec)}</span>
            </div>
          )}

          {/* Platform Tag */}
          <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[11px] font-semibold text-white uppercase tracking-wider">
            {mediaInfo.platformName || mediaInfo.platformSlug}
          </div>
        </div>

        {/* Right Details & Configuration */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-foreground line-clamp-2 leading-snug">
              {mediaInfo.title}
            </h3>
            {mediaInfo.author && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">
                by {mediaInfo.author}
              </p>
            )}

            {/* Quality Chips */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Video Quality
                </span>
                {audioOnly && (
                  <span className="text-xs text-indigo-400 font-medium">(Disabled in Audio-Only mode)</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {ALL_QUALITIES.map((q) => {
                  const isAvailable = availableQualities.includes(q);
                  const isSelected = selectedQuality === q;
                  return (
                    <Chip
                      key={q}
                      active={isSelected && !audioOnly}
                      disabled={!isAvailable || audioOnly}
                      tooltip={
                        !isAvailable
                          ? "Not available for this video"
                          : `Download in ${q} resolution`
                      }
                      onClick={() => setSelectedQuality(q)}
                      className="text-xs py-1 px-3"
                    >
                      {q}
                    </Chip>
                  );
                })}
              </div>
            </div>

            {/* Audio & Format Controls */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Format selection */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                  Format
                </label>
                <div className="flex rounded-xl bg-secondary/80 p-1 border border-border/70">
                  {(["mp4", "mp3", "m4a"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setSelectedFormat(fmt);
                        if (fmt === "mp3" || fmt === "m4a") {
                          setAudioOnly(true);
                        }
                      }}
                      className={`flex-1 py-1.5 text-xs font-bold uppercase rounded-lg transition-all duration-150 ${
                        selectedFormat === fmt
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio Bitrate */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                  Audio Quality
                </label>
                <select
                  value={selectedAudioQuality}
                  onChange={(e) => setSelectedAudioQuality(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-secondary/80 border border-border/70 text-xs sm:text-sm text-foreground outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {AUDIO_QUALITIES.map((aq) => (
                    <option key={aq} value={aq}>
                      {aq}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Audio Only Checkbox */}
            <div className="mt-4 flex items-center gap-2">
              <input
                id="audio-only"
                type="checkbox"
                checked={audioOnly}
                onChange={(e) => {
                  setAudioOnly(e.target.checked);
                  if (e.target.checked && selectedFormat === "mp4") {
                    setSelectedFormat("mp3");
                  }
                }}
                className="w-4 h-4 rounded border-border text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="audio-only" className="text-xs sm:text-sm font-medium text-foreground cursor-pointer flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-indigo-400" />
                Extract Audio Only (MP3/M4A)
              </label>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between gap-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClear}
              className="text-xs"
            >
              Clear
            </Button>

            <Button
              type="button"
              variant="gradient"
              size="md"
              onClick={handleDownloadClick}
              isLoading={isDownloading}
              className="flex-1 sm:flex-initial sm:min-w-[200px] gap-2 shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>⬇ Download</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
