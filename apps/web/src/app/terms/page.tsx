import { ShieldAlert, CheckCircle, Scale } from "lucide-react";

export const metadata = {
  title: "Terms of Service — GrabX",
  description: "Terms of Service and legal policies governing GrabX usage.",
};

export default function TermsPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground/80 mb-2">
          <Scale className="w-3.5 h-3.5 text-indigo-400" />
          <span>Legal Agreement</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Last updated: November 2026</p>
      </div>

      <div className="prose dark:prose-invert max-w-none text-foreground/90 space-y-6 text-sm sm:text-base leading-relaxed">
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200">
          <strong>Crucial Requirement: </strong>
          You may only download content you own or have explicit permission to download. GrabX does not circumvent DRM. GrabX is not affiliated with any listed platform.
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">1. Permitted Personal Use</h2>
          <p>
            GrabX provides media extraction software designed for personal archiving, creative commentary, educational backup, and fair use under applicable copyright laws. You agree that you are solely responsible for ensuring that your usage complies with all local, national, and international copyright regulations.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">2. Prohibited Uses & DRM Circumvention</h2>
          <p>
            GrabX explicitly refuses and blocks the processing of any digital rights management (DRM) protected services including Netflix, Amazon Prime Video, Disney+, Hulu, or similar subscription services. Any attempt to exploit, scrape, or bypass security mechanisms will result in immediate IP termination.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">3. Disclaimer of Affiliation</h2>
          <p>
            GrabX is an independent utility. We are not sponsored, endorsed, or affiliated with YouTube, Google LLC, Meta Platforms Inc. (Instagram, Facebook), Pinterest Inc., X Corp., or any other third-party trademark holders. All trademarks, service marks, and logos belong to their respective owners.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">4. Termination of Access</h2>
          <p>
            We reserve the right to limit access, enforce rate limits, require anti-bot verifications, or block access to any IP hash found to be abusing server capacity or performing automated crawling.
          </p>
        </section>
      </div>
    </div>
  );
}
