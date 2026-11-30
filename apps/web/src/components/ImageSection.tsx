"use client";

import * as React from "react";
import { Download, Image as ImageIcon, ExternalLink, Archive } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { ImageInfo } from "@/lib/extractors/types";

interface ImageSectionProps {
  images: ImageInfo[];
  onZipDownload: (urls: string[]) => void;
  isZipping: boolean;
}

export function ImageSection({ images, onZipDownload, isZipping }: ImageSectionProps) {
  if (!images.length) return null;

  return (
    <div className="w-full mt-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-foreground">Extracted Photos & DP</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground border border-border">
            {images.length}
          </span>
        </div>

        {images.length > 1 && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onZipDownload(images.map((i) => i.url))}
            isLoading={isZipping}
            className="text-xs gap-1.5"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Download All as ZIP</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((img, idx) => (
          <Card key={idx} className="overflow-hidden border border-border/80 flex flex-col justify-between">
            <div className="relative aspect-square w-full bg-muted/40 overflow-hidden group">
              <img
                src={img.url}
                alt={img.caption || "Extracted image"}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-bold text-white uppercase">
                {img.type.replace("_", " ")}
              </div>
            </div>

            <div className="p-3 flex items-center justify-between gap-2 border-t border-border/50">
              <span className="text-xs text-muted-foreground truncate">
                {img.width ? `${img.width}x${img.height} px` : "High Resolution"}
              </span>

              <a
                href={img.url}
                target="_blank"
                download={`grabx_${img.type}_${idx + 1}.jpg`}
                rel="noreferrer"
              >
                <Button size="sm" variant="secondary" className="h-8 px-2.5 text-xs gap-1">
                  <Download className="w-3 h-3" />
                  <span>Save</span>
                </Button>
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
