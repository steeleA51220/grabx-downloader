import { CheckCircle2, XCircle, Clock, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Supported Platforms & Formats — GrabX",
  description: "Complete matrix of supported social networks, resolutions, and media types.",
};

const PLATFORMS_MATRIX = [
  {
    name: "YouTube",
    video: "Up to 1080p Full HD",
    audio: "Original, 192k MP3, M4A",
    images: "Thumbnails (HD)",
    dp: "No",
    status: "operational",
    notes: "Public videos, Shorts, live replays",
  },
  {
    name: "Instagram",
    video: "Reels, Posts, IGTV (1080p)",
    audio: "Reel Audio, 192k MP3",
    images: "High-Res Carousel & Post Images",
    dp: "Yes (Full-Res DP)",
    status: "operational",
    notes: "Public accounts and links only",
  },
  {
    name: "Facebook",
    video: "Public Videos (1080p / 720p)",
    audio: "Original & 128k MP3",
    images: "Public Photos & Albums",
    dp: "Yes",
    status: "operational",
    notes: "Public groups and pages supported",
  },
  {
    name: "Pinterest",
    video: "Video Pins (720p HD)",
    audio: "Pin Audio Track",
    images: "Ultra High-Res Pin Images",
    dp: "No",
    status: "operational",
    notes: "Standard & Idea pins supported",
  },
  {
    name: "X (Twitter)",
    video: "Tweet Videos (1080p)",
    audio: "Tweet Audio, 128k MP3",
    images: "Tweet Photos (High-Res)",
    dp: "Yes (Profile Avatar)",
    status: "operational",
    notes: "Public status posts",
  },
  {
    name: "Snapchat",
    video: "Public Stories & Spotlight",
    audio: "Spotlight Audio",
    images: "Public Snaps",
    dp: "Yes",
    status: "coming_soon",
    notes: "Phase 2 Roadmap",
  },
  {
    name: "Terabox",
    video: "Share Links (720p)",
    audio: "Audio Files",
    images: "Supported",
    dp: "No",
    status: "coming_soon",
    notes: "Phase 2 Roadmap",
  },
  {
    name: "MX Player",
    video: "Web Player Streams",
    audio: "Original",
    images: "No",
    dp: "No",
    status: "coming_soon",
    notes: "Phase 2 Roadmap",
  },
];

export default function SupportedPlatformsPage() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-2 border-b border-border/60 pb-6 text-center sm:text-left">
        <h1 className="text-3xl sm:text-4xl font-black text-foreground">
          Supported Platforms & Feature Matrix
        </h1>
        <p className="text-sm text-muted-foreground">
          Comprehensive overview of capabilities, resolutions, and planned integrations
        </p>
      </div>

      {/* Main Table */}
      <div className="rounded-2xl border border-border/80 overflow-hidden shadow-xl bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-secondary/60 text-muted-foreground uppercase text-[10px] font-bold border-b border-border/60">
              <tr>
                <th className="px-5 py-3.5">Platform</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Video Support</th>
                <th className="px-5 py-3.5">Audio Extraction</th>
                <th className="px-5 py-3.5">Images / DP</th>
                <th className="px-5 py-3.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {PLATFORMS_MATRIX.map((item) => (
                <tr key={item.name} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-4 font-bold text-foreground">{item.name}</td>
                  <td className="px-5 py-4">
                    {item.status === "operational" ? (
                      <Badge variant="success">Active (MVP)</Badge>
                    ) : (
                      <Badge variant="secondary">Phase 2 (Soon)</Badge>
                    )}
                  </td>
                  <td className="px-5 py-4 text-foreground/90">{item.video}</td>
                  <td className="px-5 py-4 text-foreground/90">{item.audio}</td>
                  <td className="px-5 py-4 text-foreground/90">
                    {item.images} {item.dp === "Yes" && <span className="text-indigo-400 font-bold">• DP</span>}
                  </td>
                  <td className="px-5 py-4 text-muted-foreground text-xs">{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excluded Platforms Box */}
      <div className="p-6 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive-foreground space-y-3">
        <div className="flex items-center gap-2 font-bold text-red-400">
          <ShieldAlert className="w-5 h-5" />
          <span>Permanently Excluded DRM Platforms</span>
        </div>
        <p className="text-xs sm:text-sm text-red-200/90 leading-relaxed">
          GrabX will <strong>never</strong> support or circumvent DRM-protected subscription streaming services including <strong>Netflix, Amazon Prime Video, Amazon MiniTV, Disney+, Hulu, HBO Max, or Apple TV+</strong>. Requests to download content from these domains are rejected instantly at the network boundary.
        </p>
      </div>
    </div>
  );
}
