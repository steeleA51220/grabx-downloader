"use client";

import { Chip } from "./ui/chip";
import { Youtube, Instagram, Facebook, Twitter, Pin, PlaySquare, HardDrive, Smartphone } from "lucide-react";

interface PlatformItem {
  name: string;
  slug: string;
  active: boolean;
  icon: any;
  isComingSoon?: boolean;
}

const PLATFORMS: PlatformItem[] = [
  { name: "YouTube", slug: "youtube", active: true, icon: Youtube },
  { name: "Instagram", slug: "instagram", active: true, icon: Instagram },
  { name: "Facebook", slug: "facebook", active: true, icon: Facebook },
  { name: "Pinterest", slug: "pinterest", active: true, icon: Pin },
  { name: "X / Twitter", slug: "x", active: true, icon: Twitter },
  { name: "Snapchat*", slug: "snapchat", active: false, icon: Smartphone, isComingSoon: true },
  { name: "Terabox*", slug: "terabox", active: false, icon: HardDrive, isComingSoon: true },
  { name: "MX Player*", slug: "mxplayer", active: false, icon: PlaySquare, isComingSoon: true },
];

export function PlatformChips({
  selectedPlatform,
  onSelect,
}: {
  selectedPlatform?: string;
  onSelect?: (slug: string) => void;
}) {
  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-none">
      <div className="flex items-center gap-2 min-w-max px-1">
        {PLATFORMS.map((p) => {
          const Icon = p.icon;
          return (
            <Chip
              key={p.slug}
              active={selectedPlatform === p.slug}
              disabled={p.isComingSoon}
              tooltip={p.isComingSoon ? "Coming soon in Phase 2" : `Download from ${p.name}`}
              badge={p.isComingSoon ? "Soon" : undefined}
              onClick={() => !p.isComingSoon && onSelect?.(p.slug)}
              className="py-2 px-4 shadow-sm"
            >
              <Icon className="w-3.5 h-3.5 opacity-80" />
              <span>{p.name}</span>
            </Chip>
          );
        })}
      </div>
    </div>
  );
}
