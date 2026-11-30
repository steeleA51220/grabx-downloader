# GrabX Changelog

All notable changes and architectural releases for GrabX are documented here.

## [v1.0.0] - MVP Release (2026-11-30)

### Added
- **Core Engine & Extractors**:
  - Full-featured extractors for YouTube, Instagram, Facebook, Pinterest, and X (Twitter).
  - High-res image and profile photo (DP) resolver for Instagram, Facebook, Pinterest, and X.
  - Multi-image bulk archive ZIP download generator.
  - Asynchronous BullMQ background worker with `yt-dlp` child_process execution, progress event streaming, and `ffmpeg` transcode muxing.
- **Frontend & Design System**:
  - Next.js 14 App Router with responsive glassy dark/light theme, Inter typography, and micro-animations.
  - Auto-paste clipboard reader, platform filter chips, quality selector chips (144p to 1080p), audio bitrate selector, and format toggle.
  - Active download queue section with live percentage progress, ETA, time-to-live countdown, and instant download buttons.
  - Cloudflare Turnstile human verification modal and broken link reporting modal.
- **Security & Privacy Infrastructure**:
  - Outbound SSRF guard blocking loopbacks, private RFC1918 subnets, and cloud metadata IPs.
  - Peppered SHA-256 IP hashing (no plaintext IPs stored in database).
  - S3 Signed URL downloads with 15-minute validity.
  - Automated 5-minute cron sweeping files older than 30 minutes.
- **Admin Control Panel**:
  - JWT-authenticated operations dashboard (`/admin`).
  - Real-time platform success rate telemetry and p95 latency tracking.
  - Sub-second emergency platform kill-switch.
  - Searchable jobs log and user bug report feedback inbox.
- **Compliance & Legal Pages**:
  - Static compliance pages: `/terms`, `/privacy`, `/dmca`, `/supported`, and `/how-it-works`.
  - SEO XML sitemap and robots.txt.
- **Testing & Verification**:
  - Vitest test suite for SSRF guard, DRM patterns, format mappers, and platform extractors.
  - Playwright E2E test specs for all supported platforms and mobile viewport (360px).

---

## [Phase 2 Roadmap] - Stubs & Future Releases

The following features have been stubbed in the UI with "Coming soon" indicators:
- **Snapchat Public Spotlight & Story Extractor**: Extraction of public snap stories.
- **Terabox Share Link Resolver**: Direct streaming from Terabox cloud shares.
- **MX Player Integration**: Support for public MX Player web media.
- **2K (1440p) & 4K (2160p) Ultra-HD**: High-tier GPU-accelerated transcode tier.
- **320 kbps Studio Quality Audio**: Audiophile bitrate transcoding.
