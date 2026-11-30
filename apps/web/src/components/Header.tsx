"use client";

import Link from "next/link";
import { ThemeToggle } from "./ui/theme-toggle";
import { Sparkles, Layers, ShieldCheck } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-background/80 border-b border-border/40 transition-colors">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 group transition-transform active:scale-95"
          aria-label="GrabX Home"
        >
          <span className="text-2xl font-black bg-accent-gradient bg-clip-text text-transparent select-none">
            ◈ GrabX
          </span>
          <span className="hidden sm:inline-block text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            PRO
          </span>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/how-it-works"
            className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden md:block"
          >
            How it works
          </Link>
          <Link
            href="/supported"
            className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Supported platforms</span>
          </Link>
          <Link
            href="/admin"
            className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:flex items-center gap-1"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
