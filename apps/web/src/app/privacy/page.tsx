import { Shield, Lock, EyeOff, Trash2 } from "lucide-react";

export const metadata = {
  title: "Privacy Policy — GrabX",
  description: "Strict privacy safeguards, hashed IP architecture, and zero-ad data policies.",
};

export default function PrivacyPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground/80 mb-2">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>Zero-Ad Privacy Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">Effective Date: November 2026</p>
      </div>

      <div className="space-y-6 text-foreground/90 text-sm sm:text-base leading-relaxed">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-secondary/40 border border-border/60 space-y-2">
            <Lock className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-foreground text-sm">Hashed IP Addresses</h3>
            <p className="text-xs text-muted-foreground">
              We never store your raw IP address. All network addresses are transformed using salted SHA-256 peppered hashes immediately upon request arrival.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-secondary/40 border border-border/60 space-y-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            <h3 className="font-bold text-foreground text-sm">30-Min File Purge</h3>
            <p className="text-xs text-muted-foreground">
              Temporary media files stored in our S3 storage buckets are permanently removed by automated sweep crons 30 minutes after completion.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-secondary/40 border border-border/60 space-y-2">
            <EyeOff className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-foreground text-sm">Zero Ad Trackers</h3>
            <p className="text-xs text-muted-foreground">
              GrabX runs zero third-party advertising scripts, telemetry pixels, or commercial surveillance networks. Cookies are only used for anonymous session tokens.
            </p>
          </div>
        </div>

        <section className="space-y-3 pt-4">
          <h2 className="text-lg font-bold text-foreground">1. Data We Collect</h2>
          <p>
            When you use GrabX, we only record:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
            <li>An irreversible, peppered SHA-256 hash of your IP address (for rate limiting and anti-abuse defense).</li>
            <li>Your browser User-Agent string to adjust responsive layout delivery.</li>
            <li>Media job metadata (video title, duration, selected resolution). Job records are retained for a maximum of 30 days and then purged.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">2. Downloaded Media Lifecycle</h2>
          <p>
            Downloaded files are placed in an encrypted object storage bucket with a strict 30-minute time-to-live (TTL). Once the expiration window lapses, the file is unrecoverably deleted. We do not maintain any permanent video, audio, or image repositories.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">3. Security & Cloudflare Turnstile</h2>
          <p>
            To prevent botnets and distributed denial of service attacks, we employ Cloudflare Turnstile human verification widgets. Turnstile verifies visitors without ever harvesting biometric or cross-site tracking profiles.
          </p>
        </section>
      </div>
    </div>
  );
}
