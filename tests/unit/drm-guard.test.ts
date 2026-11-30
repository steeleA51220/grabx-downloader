import { describe, it, expect } from "vitest";
import { checkIsDrmProtected } from "../../apps/web/src/lib/extractors/drm-guard";

describe("DRM Guard Policy", () => {
  it("detects and flags Netflix URLs", () => {
    expect(checkIsDrmProtected("https://www.netflix.com/watch/80057281")).toBe(true);
  });

  it("detects and flags Amazon Prime Video & MiniTV URLs", () => {
    expect(checkIsDrmProtected("https://www.primevideo.com/detail/0S8J...")).toBe(true);
    expect(checkIsDrmProtected("https://www.amazon.com/gp/video/detail/B0...")).toBe(true);
    expect(checkIsDrmProtected("https://www.amazon.in/minitv/tp/12345")).toBe(true);
  });

  it("detects other DRM services (Disney+, Hulu, HBO Max)", () => {
    expect(checkIsDrmProtected("https://www.disneyplus.com/video/123")).toBe(true);
    expect(checkIsDrmProtected("https://www.hulu.com/watch/123")).toBe(true);
    expect(checkIsDrmProtected("https://www.max.com/shows/123")).toBe(true);
  });

  it("does not flag public creator media platforms", () => {
    expect(checkIsDrmProtected("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(false);
    expect(checkIsDrmProtected("https://www.instagram.com/reel/C7b18/")).toBe(false);
    expect(checkIsDrmProtected("https://x.com/user/status/123")).toBe(false);
    expect(checkIsDrmProtected("https://pinterest.com/pin/12345/")).toBe(false);
  });
});
