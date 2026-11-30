import Link from "next/link";
import { ShieldAlert, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-border/40 bg-background/50 backdrop-blur-sm mt-24 py-12 text-sm text-muted-foreground transition-colors">
      <div className="max-w-6xl mx-auto px-4 flex flex-col gap-8">
        {/* Compliance Notice */}
        <div className="p-4 rounded-xl bg-secondary/50 border border-border/60 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed text-foreground/80">
            <strong className="text-foreground font-semibold">Legal & Compliance Notice: </strong>
            Download only content you own or have explicit permission to download. GrabX respects intellectual property and does not circumvent DRM or access controls. GrabX is not affiliated with YouTube, Instagram, Facebook, Pinterest, or X.
          </p>
        </div>

        {/* Links & Brand */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">◈ GrabX Media Engine</span>
            <span className="text-xs text-muted-foreground">© {new Date().getFullYear()}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm">
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/dmca" className="hover:text-foreground transition-colors">
              DMCA & Takedown
            </Link>
            <Link href="/supported" className="hover:text-foreground transition-colors">
              Supported Platforms
            </Link>
            <Link href="/how-it-works" className="hover:text-foreground transition-colors">
              How It Works
            </Link>
            <a
              href="mailto:contact@grabx.app"
              className="hover:text-foreground transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
