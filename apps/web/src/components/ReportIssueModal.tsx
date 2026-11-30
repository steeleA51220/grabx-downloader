"use client";

import * as React from "react";
import { AlertCircle, X } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "./ui/toast";

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

export function ReportIssueModal({ isOpen, onClose, url }: ReportIssueModalProps) {
  const [issue, setIssue] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, issue }),
      });

      if (res.ok) {
        toast({
          type: "success",
          message: "Report received! Our team will investigate this link.",
        });
        onClose();
      } else {
        toast({ type: "error", message: "Failed to submit report. Please try again." });
      }
    } catch {
      toast({ type: "error", message: "Network error while submitting report." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-card border border-border p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <AlertCircle className="w-5 h-5 text-indigo-400" />
            <span>Report Broken Link</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              URL with issue
            </label>
            <input
              type="text"
              readOnly
              value={url}
              className="mt-1 w-full rounded-xl bg-secondary/80 border border-border px-3 py-2 text-xs font-mono text-muted-foreground outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Describe what happened
            </label>
            <textarea
              required
              rows={3}
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="e.g. Video failed to download in 1080p, audio had no sound..."
              className="mt-1 w-full rounded-xl bg-background border border-border px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              size="sm"
              isLoading={isSubmitting}
            >
              Submit Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
