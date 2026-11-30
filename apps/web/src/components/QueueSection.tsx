"use client";

import * as React from "react";
import {
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCcw,
  FileVideo,
  FileAudio,
  FileArchive,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { formatBytes } from "@/lib/utils";

export interface QueueJobItem {
  id: string;
  sourceUrl: string;
  kind: "video" | "audio" | "image" | "zip";
  videoQuality?: string | null;
  audioQuality?: string | null;
  container?: string | null;
  status: "queued" | "preparing" | "downloading" | "processing" | "ready" | "failed" | "expired";
  progress: number;
  errorCode?: string | null;
  sizeBytes?: number | null;
  resolution?: string | null;
  createdAt: string;
  expiresAt?: string | null;
  downloadUrl?: string | null;
}

interface QueueSectionProps {
  jobs: QueueJobItem[];
  onRetry: (job: QueueJobItem) => void;
  onRefresh: () => void;
}

function calculateTimeRemaining(expiresAt?: string | null): string {
  if (!expiresAt) return "30:00";
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "00:00";
  const m = Math.floor(diff / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function QueueSection({ jobs, onRetry, onRefresh }: QueueSectionProps) {
  const [timeLefts, setTimeLefts] = React.useState<Record<string, string>>({});

  // Countdown timer for ready jobs
  React.useEffect(() => {
    const timer = setInterval(() => {
      const updated: Record<string, string> = {};
      jobs.forEach((job) => {
        if (job.status === "ready" && job.expiresAt) {
          updated[job.id] = calculateTimeRemaining(job.expiresAt);
        }
      });
      setTimeLefts(updated);
    }, 1000);

    return () => clearInterval(timer);
  }, [jobs]);

  if (!jobs.length) {
    return null;
  }

  return (
    <section className="w-full mt-12 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Active & Recent Downloads
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground border border-border">
            {jobs.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {jobs.map((job) => {
          const isReady = job.status === "ready";
          const isFailed = job.status === "failed";
          const isExpired = job.status === "expired";
          const isProcessing = ["queued", "preparing", "downloading", "processing"].includes(
            job.status
          );

          const timeRemaining = timeLefts[job.id] || calculateTimeRemaining(job.expiresAt);

          return (
            <Card
              key={job.id}
              className="p-4 sm:p-5 flex flex-col gap-3 transition-all duration-200 border border-border/80"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2 rounded-xl bg-secondary shrink-0 mt-0.5">
                    {job.kind === "audio" ? (
                      <FileAudio className="w-5 h-5 text-indigo-400" />
                    ) : job.kind === "zip" ? (
                      <FileArchive className="w-5 h-5 text-amber-400" />
                    ) : (
                      <FileVideo className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-foreground truncate max-w-md">
                      {job.sourceUrl}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="uppercase font-bold text-foreground/80">
                        {job.container || (job.kind === "audio" ? "MP3" : "MP4")}
                      </span>
                      {job.resolution && <span>• {job.resolution}</span>}
                      {job.sizeBytes && <span>• {formatBytes(job.sizeBytes)}</span>}
                    </div>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="shrink-0 flex items-center gap-2">
                  {isReady && <Badge variant="success">Ready</Badge>}
                  {isFailed && <Badge variant="destructive">Failed</Badge>}
                  {isExpired && <Badge variant="secondary">Expired</Badge>}
                  {isProcessing && (
                    <Badge variant="default" className="animate-pulse">
                      {job.status === "preparing"
                        ? "Preparing"
                        : job.status === "downloading"
                        ? "Downloading"
                        : "Processing"}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Progress Bar for Active Jobs */}
              {isProcessing && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="capitalize">{job.status} media…</span>
                    <span className="font-semibold">{job.progress}%</span>
                  </div>
                  <Progress value={job.progress} />
                </div>
              )}

              {/* Ready State CTA & Expiry */}
              {isReady && (
                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Expires in {timeRemaining}</span>
                  </div>

                  <a
                    href={`/api/v1/jobs/${job.id}/download`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="gradient" className="gap-1.5 text-xs font-semibold py-1 px-4 shadow-sm">
                      <Download className="w-3.5 h-3.5" />
                      <span>Download File</span>
                    </Button>
                  </a>
                </div>
              )}

              {/* Failed State CTA */}
              {isFailed && (
                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-red-400">
                  <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Error: {job.errorCode || "Extraction failed"}</span>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRetry(job)}
                    className="gap-1.5 text-xs py-1 px-3"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry</span>
                  </Button>
                </div>
              )}

              {/* Expired State */}
              {isExpired && (
                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-muted-foreground">
                  <span>File removed per 30-minute privacy retention policy.</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRetry(job)}
                    className="gap-1.5 text-xs py-1 px-3"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Re-download</span>
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
