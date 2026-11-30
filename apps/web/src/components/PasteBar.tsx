"use client";

import * as React from "react";
import { Link2, Clipboard, X, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "./ui/button";

interface PasteBarProps {
  url: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onClear: () => void;
}

export function PasteBar({
  url,
  onChange,
  onSubmit,
  isLoading,
  onClear,
}: PasteBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
        inputRef.current?.focus();
      }
    } catch {
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && url && !isLoading) {
      onSubmit();
    }
  };

  return (
    <div className="w-full relative group">
      <div className="flex items-center gap-2 p-2 sm:p-2.5 rounded-2xl bg-card border border-border shadow-lg shadow-black/5 dark:shadow-indigo-950/10 transition-all duration-200 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500">
        <div className="pl-3 text-muted-foreground">
          <Link2 className="w-5 h-5 text-indigo-500 shrink-0" />
        </div>

        <input
          ref={inputRef}
          type="url"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…"
          className="flex-1 bg-transparent px-2 py-2 text-sm sm:text-base outline-none text-foreground placeholder:text-muted-foreground/70"
          disabled={isLoading}
          autoComplete="off"
          spellCheck="false"
        />

        {url && !isLoading && (
          <button
            type="button"
            onClick={onClear}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg transition-colors"
            title="Clear URL"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {!url ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handlePaste}
            className="shrink-0 gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl"
          >
            <Clipboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Paste</span>
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="gradient"
            onClick={onSubmit}
            isLoading={isLoading}
            className="shrink-0 gap-1.5 px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-xl"
          >
            <span>Resolve</span>
            {!isLoading && <ArrowRight className="w-3.5 h-3.5" />}
          </Button>
        )}
      </div>
    </div>
  );
}
