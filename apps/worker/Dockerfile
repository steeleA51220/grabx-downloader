FROM node:20-bookworm-slim

# Install system dependencies: python3, ffmpeg, curl for yt-dlp
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    python3 \
    ffmpeg \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install latest yt-dlp binary
RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

# Copy root configs & manifests
COPY package.json ./
COPY packages/database/package.json ./packages/database/
COPY apps/worker/package.json ./apps/worker/

# Install dependencies
RUN npm install

# Copy source files
COPY packages/database ./packages/database
COPY apps/worker ./apps/worker

# Generate Prisma Client
RUN npm run db:generate

# Build worker
WORKDIR /app/apps/worker
RUN npm run build

CMD ["npm", "start"]
