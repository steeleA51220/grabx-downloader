# ◈ GrabX — All-in-One Media Engine

Production-grade, fast, and beautiful all-in-one web media downloader for **YouTube, Instagram, Facebook, Pinterest, and X (Twitter)**. Built with Next.js 14 App Router, TypeScript, Tailwind CSS, BullMQ, Redis, PostgreSQL, MinIO S3, and yt-dlp/ffmpeg worker pipeline.

---

## ⚡ Key Highlights & Architecture

- **Next.js 14 (App Router) & React Server Components**: Ultra-responsive UI with glassy cards, Inter typography, and dark/light mode toggle without layout shift.
- **Micro-Animations & Mobile-First**: Fluid 150–250ms transitions respecting `prefers-reduced-motion`, responsive down to 360px.
- **Worker & Transcoding Pipeline**: Asynchronous BullMQ background worker wrapping `yt-dlp` and `ffmpeg` with automatic stream muxing into 1080p/720p/480p MP4 and high-bitrate MP3/M4A audio.
- **Image & DP Extraction**: Download high-resolution Instagram post photos, profile avatars (DP), Pinterest pins, and Facebook images, with optional one-click ZIP packaging.
- **Strict Anti-Abuse & Privacy Engine**:
  - Hashed client IP addresses (SHA-256 with server pepper) — no raw IPs stored in DB.
  - S3 Signed URL downloads with 15-minute TTL.
  - Automated 5-minute retention cron that wipes media files after 30 minutes.
  - Sliding-window rate limiting with Cloudflare Turnstile human verification.
- **Admin Operations Suite**:
  - Real-time telemetry: success rate per platform, p95 latency, total jobs (24h), rate limit blocks.
  - Emergency platform kill-switch (e.g. disabling YouTube takes effect within <1s).
  - Searchable jobs table with failure error inspection.
  - User feedback inbox for reported broken links.
- **Strict Legal Compliance**: Hard rejection of DRM-protected services (Netflix, Amazon Prime Video, Disney+, Hulu, Apple TV+).

---

## 🚀 Quickstart with Docker Compose

Running GrabX with the complete stack (Postgres, Redis, MinIO, Web, Worker):

```bash
# 1. Clone the repository
git clone https://github.com/your-org/grabx.git
cd grabx

# 2. Copy the environment configuration
cp .env.example .env

# 3. Spin up all services
docker-compose up --build
```

The services will start at:
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **MinIO S3 Console**: [http://localhost:9001](http://localhost:9001) (User: `minioadmin` / Pass: `minioadmin`)
- **Postgres DB**: `localhost:5432` (`grabx_db`)
- **Redis Queue**: `localhost:6379`

---

## 🛠 Local Development Setup

If running without Docker:

```bash
# 1. Install dependencies
npm install

# 2. Setup PostgreSQL and Redis connection in .env
# 3. Push database schema and seed initial platforms & admin
npm run db:push
npm run db:seed

# 4. Start Next.js development server
npm run dev

# 5. Start background worker (in separate terminal)
npm run dev:worker
```

---

## 🔑 Admin Access

- **URL**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Initial Email**: `admin@grabx.app`
- **Initial Password**: `AdminGrabX2026!Secure` (configured in `.env`)

---

## 🌐 Supported Platforms (MVP vs Phase 2)

| Platform | Video Support | Audio Extraction | Images / DP | Status |
| :--- | :--- | :--- | :--- | :--- |
| **YouTube** | Up to 1080p Full HD | Original, 192k MP3, M4A | Thumbnails (HD) | **Active (MVP)** |
| **Instagram** | Reels, Posts, IGTV (1080p) | Reel Audio (MP3/M4A) | Post Photos & DP (HD) | **Active (MVP)** |
| **Facebook** | Public Videos (1080p/720p) | Original & 128k MP3 | Public Photos & DP | **Active (MVP)** |
| **Pinterest** | Video Pins (720p HD) | Pin Audio | Ultra High-Res Pin Images | **Active (MVP)** |
| **X (Twitter)**| Public Tweet Videos (1080p) | 128k MP3 | Tweet Photos & Avatar DP | **Active (MVP)** |
| **Snapchat** | Public Spotlight & Stories | Spotlight Audio | Public Snaps | *Phase 2 (Stubbed)* |
| **Terabox** | Share Links | Audio Files | Supported | *Phase 2 (Stubbed)* |
| **MX Player** | Web Player Streams | Original Audio | N/A | *Phase 2 (Stubbed)* |

### ⛔ Hard DRM Exclusions
Netflix, Amazon Prime Video, Amazon MiniTV, Disney+, Hulu, Apple TV+. These platforms use encrypted Widevine/PlayReady DRM streams. GrabX immediately rejects these URLs with code `DRM_NOT_SUPPORTED`.

---

## 🧪 Testing Suite

### Unit Tests (Vitest)
Unit tests cover SSRF validation, DRM detection, regex platform detection, worker quality mapping, and filename sanitization:

```bash
npm test
```

### End-to-End Tests (Playwright)
Playwright tests verify happy-path downloads across platforms, compliance navigation, and theme toggling:

```bash
npm run test:e2e
```

---

## ⚖️ Legal Notice

Download only content you own or have explicit permission to download. GrabX does not circumvent DRM or technological protection measures. GrabX is not affiliated with Google LLC, Meta Platforms Inc., Pinterest Inc., or X Corp.
