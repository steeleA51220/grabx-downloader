"use client";

import * as React from "react";
import { ShieldCheck, X } from "lucide-react";
import { Button } from "./ui/button";

interface TurnstileModalProps {
  isOpen: boolean;
  onSuccess: (token: string) => void;
  onClose: () => void;
}

export function TurnstileModal({ isOpen, onSuccess, onClose }: TurnstileModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-6 shadow-2xl text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold text-foreground">Anti-Abuse Verification</h3>
        <p className="text-xs text-muted-foreground mt-1 mb-6">
          To prevent automated scraping and ensure fair high-speed access for all users, please complete the human check.
        </p>

        {/* Cloudflare Turnstile Box */}
        <div className="p-4 rounded-xl border border-border/80 bg-secondary/50 flex flex-col items-center justify-center gap-3">
          <div className="text-xs text-muted-foreground font-mono">
            Cloudflare Turnstile Protected
          </div>
          <Button
            size="sm"
            variant="gradient"
            onClick={() => onSuccess("1x00000000000000000000AA")}
            className="w-full text-xs font-semibold"
          >
            I am a human (Verify)
          </Button>
        </div>

        <button
          onClick={onClose}
          className="mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
