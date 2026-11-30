import { describe, it, expect } from "vitest";
import { getFormatSelector, sanitizeFilename } from "../../apps/worker/src/processor";

describe("Worker Processor & Format Selector", () => {
  it("maps Auto quality selector to bestvideo <= 1080", () => {
    expect(getFormatSelector("Auto", false)).toBe("bestvideo[height<=1080]+bestaudio/best[height<=1080]");
  });

  it("maps 1080p, 720p, 480p correctly", () => {
    expect(getFormatSelector("1080p", false)).toBe("bestvideo[height<=1080]+bestaudio/best[height<=1080]");
    expect(getFormatSelector("720p", false)).toBe("bestvideo[height<=720]+bestaudio/best[height<=720]");
    expect(getFormatSelector("480p", false)).toBe("bestvideo[height<=480]+bestaudio/best[height<=480]");
  });

  it("maps audio only to bestaudio/best", () => {
    expect(getFormatSelector("Auto", true)).toBe("bestaudio/best");
    expect(getFormatSelector("1080p", true)).toBe("bestaudio/best");
  });

  it("sanitizes filenames and strips illegal filesystem chars", () => {
    const dirty = 'Video: "Best / Moments" <2026> | Top *?';
    const clean = sanitizeFilename(dirty);
    expect(clean).not.toContain(":");
    expect(clean).not.toContain('"');
    expect(clean).not.toContain("/");
    expect(clean).not.toContain("<");
    expect(clean).not.toContain(">");
    expect(clean).not.toContain("|");
    expect(clean).not.toContain("*");
    expect(clean).not.toContain("?");
  });

  it("caps filename length at 120 characters", () => {
    const veryLong = "a".repeat(200);
    expect(sanitizeFilename(veryLong).length).toBe(120);
  });
});
