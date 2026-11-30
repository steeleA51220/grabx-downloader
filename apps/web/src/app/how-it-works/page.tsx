import { Link2, SlidersHorizontal, Download, ArrowRight, ShieldCheck, Zap, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "How It Works — GrabX",
  description: "Learn how GrabX quickly resolves, transcodes, and delivers clean media downloads.",
};

export default function HowItWorksPage() {
  const steps = [
    {
      step: "01",
      title: "Paste Media Link",
      desc: "Copy any public link from YouTube, Instagram Reels, Facebook, Pinterest, or X and paste it into the GrabX paste bar.",
      icon: Link2,
    },
    {
      step: "02",
      title: "Customize Quality & Format",
      desc: "Choose between 1080p Full HD, 720p, 480p, or convert to MP3/M4A audio with bitrates up to 192 kbps.",
      icon: SlidersHorizontal,
    },
    {
      step: "03",
      title: "Instant Secure Download",
      desc: "Our worker pipeline merges audio and video streams using ffmpeg and delivers a high-speed signed direct download URL.",
      icon: Download,
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground/80">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Lightning Fast & Private</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-foreground">
          How GrabX Works in 3 Simple Steps
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          No ad popups, no fake download buttons, and zero complicated software to install.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="p-6 rounded-2xl glass-card border border-border/80 flex flex-col justify-between space-y-4 relative group hover:border-indigo-500/50 transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-black text-muted-foreground/30 font-mono">
                    {s.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-foreground">{s.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-8 rounded-2xl bg-secondary/40 border border-border/80 text-center space-y-4">
        <h3 className="text-xl font-bold text-foreground">Ready to try it out?</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Start downloading high-resolution media right now with zero registration required.
        </p>
        <Link href="/">
          <Button variant="gradient" size="md" className="gap-2 font-bold shadow-lg">
            <span>Go to GrabX Downloader</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
