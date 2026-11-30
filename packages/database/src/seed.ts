import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PLATFORMS = [
  // MVP Platforms
  {
    slug: "youtube",
    name: "YouTube",
    enabled: true,
    supportsVideo: true,
    supportsImage: false,
    maxHeight: 1080,
    notes: "Supports public videos and shorts up to 1080p and audio",
  },
  {
    slug: "instagram",
    name: "Instagram",
    enabled: true,
    supportsVideo: true,
    supportsImage: true,
    maxHeight: 1080,
    notes: "Supports public Reels, Posts, IGTV, post images, and profile pictures (DP)",
  },
  {
    slug: "facebook",
    name: "Facebook",
    enabled: true,
    supportsVideo: true,
    supportsImage: true,
    maxHeight: 1080,
    notes: "Supports public videos, post images, and profile pictures",
  },
  {
    slug: "pinterest",
    name: "Pinterest",
    enabled: true,
    supportsVideo: true,
    supportsImage: true,
    maxHeight: 1080,
    notes: "Supports video pins and high-resolution pin images",
  },
  {
    slug: "x",
    name: "X (Twitter)",
    enabled: true,
    supportsVideo: true,
    supportsImage: true,
    maxHeight: 1080,
    notes: "Supports public video tweets, photos, and user avatar DP",
  },
  // Phase 2 Platforms (Disabled MVP, coming soon)
  {
    slug: "snapchat",
    name: "Snapchat",
    enabled: false,
    supportsVideo: true,
    supportsImage: true,
    maxHeight: 1080,
    notes: "Coming soon in Phase 2",
  },
  {
    slug: "terabox",
    name: "Terabox",
    enabled: false,
    supportsVideo: true,
    supportsImage: false,
    maxHeight: 1080,
    notes: "Coming soon in Phase 2",
  },
  {
    slug: "mxplayer",
    name: "MX Player",
    enabled: false,
    supportsVideo: true,
    supportsImage: false,
    maxHeight: 1080,
    notes: "Coming soon in Phase 2",
  },
];

async function main() {
  console.log("🌱 Seeding GrabX database...");

  // Seed platforms
  for (const p of PLATFORMS) {
    await prisma.platform.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        enabled: p.enabled,
        supportsVideo: p.supportsVideo,
        supportsImage: p.supportsImage,
        maxHeight: p.maxHeight,
        notes: p.notes,
      },
      create: p,
    });
  }
  console.log(`✅ Seeded ${PLATFORMS.length} platforms.`);

  // Seed admin user
  const adminEmail = process.env.ADMIN_INITIAL_EMAIL || "admin@grabx.app";
  const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "AdminGrabX2026!Secure";
  const passwordHash = await bcrypt.hash(adminPass, 10);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      passwordHash,
      role: "superadmin",
    },
  });
  console.log(`✅ Seeded admin user (${adminEmail}).`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
