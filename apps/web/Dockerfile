FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json ./
COPY packages/database/package.json ./packages/database/
COPY apps/web/package.json ./apps/web/

RUN npm install

COPY packages/database ./packages/database
COPY apps/web ./apps/web

RUN npm run db:generate

WORKDIR /app/apps/web
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/database ./packages/database
COPY --from=builder /app/apps/web/package.json ./apps/web/
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/next.config.js ./apps/web/

EXPOSE 3000
ENV PORT=3000

WORKDIR /app/apps/web
CMD ["npm", "start"]
