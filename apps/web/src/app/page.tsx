"use client";

import * as React from "react";
import { Sparkles, Shield, Zap, ArrowDownCircle, RefreshCw } from "lucide-react";
import { PasteBar } from "@/components/PasteBar";
import { PlatformChips } from "@/components/PlatformChips";
import { PreviewCard } from "@/components/PreviewCard";
import { QueueSection, QueueJobItem } from "@/components/QueueSection";
import { ImageSection } from "@/components/ImageSection";
import { ReportIssueModal } from "@/components/ReportIssueModal";
import { TurnstileModal } from "@/components/TurnstileModal";
import { useToast } from "@/components/ui/toast";
import { MediaInfo, ImageInfo } from "@/lib/extractors/types";

export default function HomePage() {
  const [url, setUrl] = React.useState("");
  const [selectedPlatform, setSelectedPlatform] = React.useState<string | undefined>(undefined);
  const [cardState, setCardState] = React.useState<
    "idle" | "resolving" | "ready" | "error" | "rate_limited"
  >("idle");
  const [mediaInfo, setMediaInfo] = React.useState<MediaInfo | null>(null);
  const [images, setImages] = React.useState<ImageInfo[]>([]);
  const [errorCode, setErrorCode] = React.useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>(undefined);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [isZipping, setIsZipping] = React.useState(false);

  const [queueJobs, setQueueJobs] = React.useState<QueueJobItem[]>([]);
  const [reportModalOpen, setReportModalOpen] = React.useState(false);
  const [turnstileOpen, setTurnstileOpen] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | undefined>(undefined);

  const { toast } = useToast();

  // Load session recent jobs on mount
  const fetchRecentJobs = React.useCallback(async () => {
    try {
      const res = await fetch("/api/v1/jobs");
      if (res.ok) {
        const data = await res.json();
        setQueueJobs(data);
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    fetchRecentJobs();
  }, [fetchRecentJobs]);

  // Polling active jobs
  React.useEffect(() => {
    const hasActive = queueJobs.some((j) =>
      ["queued", "preparing", "downloading", "processing"].includes(j.status)
    );

    if (!hasActive) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/v1/jobs");
        if (res.ok) {
          const data: QueueJobItem[] = await res.json();
          setQueueJobs(data);
        }
      } catch {}
    }, 1500);

    return () => clearInterval(interval);
  }, [queueJobs]);

  // Resolve media URL
  const handleResolve = async () => {
    if (!url.trim()) return;

    setCardState("resolving");
    setErrorMessage(undefined);
    setErrorCode(undefined);
    setImages([]);

    try {
      const res = await fetch("/api/v1/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        const code = data.error?.code || "EXTRACTOR_FAILED";
        const message = data.error?.message || "Failed to resolve link.";
        setErrorCode(code);
        setErrorMessage(message);

        if (code === "RATE_LIMITED") {
          setCardState("rate_limited");
        } else if (code === "CAPTCHA_REQUIRED") {
          setTurnstileOpen(true);
          setCardState("idle");
        } else {
          setCardState("error");
        }
        return;
      }

      setMediaInfo(data);
      setSelectedPlatform(data.platformSlug);
      setCardState("ready");

      // Also attempt resolving image / DP if applicable
      if (["instagram", "facebook", "pinterest", "x"].includes(data.platformSlug)) {
        fetch("/api/v1/images/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        })
          .then((r) => r.json())
          .then((imgData) => {
            if (Array.isArray(imgData) && imgData.length > 0) {
              setImages(imgData);
            }
          })
          .catch(() => {});
      }
    } catch (err: any) {
      setCardState("error");
      setErrorMessage("Network error occurred while contacting media extractor.");
    }
  };

  // Start download job
  const handleDownload = async (config: {
    videoQuality: string;
    audioQuality: string;
    format: "mp4" | "mp3" | "m4a";
    audioOnly: boolean;
  }) => {
    setIsDownloading(true);
    try {
      const res = await fetch("/api/v1/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          ...config,
          turnstileToken,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error?.code === "CAPTCHA_REQUIRED") {
          setTurnstileOpen(true);
        } else {
          toast({
            type: "error",
            message: data.error?.message || "Could not queue download.",
          });
        }
        return;
      }

      toast({
        type: "success",
        message: "Download queued! Progress will show below.",
      });

      fetchRecentJobs();
    } catch {
      toast({ type: "error", message: "Failed to connect to job service." });
    } finally {
      setIsDownloading(false);
    }
  };

  // Download all images as ZIP
  const handleZipDownload = async (imageUrls: string[]) => {
    setIsZipping(true);
    try {
      const res = await fetch("/api/v1/images/zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrls }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({ type: "success", message: "Image ZIP job started!" });
        fetchRecentJobs();
      } else {
        toast({ type: "error", message: data.error?.message || "Failed to package images." });
      }
    } catch {
      toast({ type: "error", message: "Failed to create image archive." });
    } finally {
      setIsZipping(false);
    }
  };

  const handleClear = () => {
    setUrl("");
    setMediaInfo(null);
    setCardState("idle");
    setImages([]);
    setErrorMessage(undefined);
    setErrorCode(undefined);
  };

  return (
    <div className="w-full max-w-4xl px-4 py-8 sm:py-16 flex flex-col items-center">
      {/* Hero Section */}
      <div className="text-center space-y-3 max-w-[720px] mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/80 border border-border text-xs font-semibold text-foreground/80 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>High-speed media extraction • 1080p Full HD</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
          Download anything.{" "}
          <span className="bg-accent-gradient bg-clip-text text-transparent">
            Beautifully.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-muted-foreground font-medium pt-1">
          Video · Audio · Images · Profile Photos
        </p>
      </div>

      {/* Main Interactive Container */}
      <div className="w-full space-y-4">
        {/* Paste Bar */}
        <PasteBar
          url={url}
          onChange={(val) => {
            setUrl(val);
            if (!val) handleClear();
          }}
          onSubmit={handleResolve}
          isLoading={cardState === "resolving"}
          onClear={handleClear}
        />

        {/* Platform Chips */}
        <PlatformChips
          selectedPlatform={selectedPlatform}
          onSelect={(slug) => setSelectedPlatform(slug)}
        />

        {/* Preview Card */}
        <div className="pt-2">
          <PreviewCard
            state={cardState}
            mediaInfo={mediaInfo}
            errorMessage={errorMessage}
            errorCode={errorCode}
            onDownload={handleDownload}
            onClear={handleClear}
            isDownloading={isDownloading}
          />
        </div>

        {/* Images & DP section */}
        <ImageSection
          images={images}
          onZipDownload={handleZipDownload}
          isZipping={isZipping}
        />

        {/* Active & Recent Queue Section */}
        <QueueSection
          jobs={queueJobs}
          onRetry={(job) => {
            setUrl(job.sourceUrl);
            handleResolve();
          }}
          onRefresh={fetchRecentJobs}
        />
      </div>

      {/* Feature Highlights Grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 pt-8 border-t border-border/40">
        <div className="p-4 rounded-xl bg-secondary/30 border border-border/50 space-y-1.5">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Hardware Accelerated</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Direct streams merged with fast ffmpeg transcoders for minimal wait times.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-secondary/30 border border-border/50 space-y-1.5">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Privacy Guaranteed</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Hashed IP addresses, zero ad tracking, and automatic file purging after 30 minutes.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-secondary/30 border border-border/50 space-y-1.5">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <ArrowDownCircle className="w-4 h-4 text-indigo-400" />
            <span>Multiple Formats</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pick from 1080p, 720p, 480p videos or lossless M4A and 192k MP3 audio tracks.
          </p>
        </div>
      </div>

      {/* Modals */}
      <ReportIssueModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        url={url}
      />

      <TurnstileModal
        isOpen={turnstileOpen}
        onClose={() => setTurnstileOpen(false)}
        onSuccess={(token) => {
          setTurnstileToken(token);
          setTurnstileOpen(false);
          toast({ type: "success", message: "Verification successful! You can now proceed." });
        }}
      />
    </div>
  );
}
