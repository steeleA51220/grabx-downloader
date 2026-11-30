import { describe, it, expect } from "vitest";
import { isYouTubeUrl, extractYouTubeId } from "../../apps/web/src/lib/extractors/youtube";
import { isInstagramUrl, isInstagramProfileUrl } from "../../apps/web/src/lib/extractors/instagram";
import { isFacebookUrl } from "../../apps/web/src/lib/extractors/facebook";
import { isPinterestUrl } from "../../apps/web/src/lib/extractors/pinterest";
import { isTwitterUrl, isTwitterProfileUrl } from "../../apps/web/src/lib/extractors/twitter";
import { detectPlatformSlug } from "../../apps/web/src/lib/extractors";

describe("Platform Detection & Pattern Matching", () => {
  it("detects YouTube standard and Shorts URLs", () => {
    expect(isYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(true);
    expect(isYouTubeUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(true);
    expect(isYouTubeUrl("https://www.youtube.com/shorts/abc12345")).toBe(true);
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(detectPlatformSlug("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("youtube");
  });

  it("detects Instagram Reels, Posts, and Profile URLs", () => {
    expect(isInstagramUrl("https://www.instagram.com/reel/C3zY5zK/")).toBe(true);
    expect(isInstagramUrl("https://www.instagram.com/p/C3zY5zK/")).toBe(true);
    expect(isInstagramProfileUrl("https://www.instagram.com/natgeo/")).toBe(true);
    expect(isInstagramProfileUrl("https://www.instagram.com/reel/123/")).toBe(false);
    expect(detectPlatformSlug("https://www.instagram.com/reel/C3zY5zK/")).toBe("instagram");
  });

  it("detects Facebook video URLs", () => {
    expect(isFacebookUrl("https://www.facebook.com/watch/?v=123456789")).toBe(true);
    expect(isFacebookUrl("https://fb.watch/abc123xyz/")).toBe(true);
    expect(detectPlatformSlug("https://www.facebook.com/watch/?v=123456789")).toBe("facebook");
  });

  it("detects Pinterest pin URLs", () => {
    expect(isPinterestUrl("https://www.pinterest.com/pin/123456789/")).toBe(true);
    expect(isPinterestUrl("https://pin.it/abc1234")).toBe(true);
    expect(detectPlatformSlug("https://www.pinterest.com/pin/123456789/")).toBe("pinterest");
  });

  it("detects X (Twitter) URLs and profiles", () => {
    expect(isTwitterUrl("https://twitter.com/elonmusk/status/123456789")).toBe(true);
    expect(isTwitterUrl("https://x.com/OpenAI/status/987654321")).toBe(true);
    expect(isTwitterProfileUrl("https://x.com/elonmusk")).toBe(true);
    expect(detectPlatformSlug("https://x.com/OpenAI/status/987654321")).toBe("x");
  });

  it("returns null for unsupported domains", () => {
    expect(detectPlatformSlug("https://example.com/video.mp4")).toBeNull();
  });
});
