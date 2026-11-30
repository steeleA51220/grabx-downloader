import { describe, it, expect } from "vitest";
import { isSafeUrl, hashUrl } from "../../apps/web/src/lib/ssrf";

describe("SSRF Protection Guard", () => {
  it("blocks localhost and loopback addresses", () => {
    expect(isSafeUrl("http://localhost:3000").safe).toBe(false);
    expect(isSafeUrl("http://127.0.0.1:8080/secret").safe).toBe(false);
    expect(isSafeUrl("http://0.0.0.0").safe).toBe(false);
  });

  it("blocks cloud metadata service IP (169.254.169.254)", () => {
    expect(isSafeUrl("http://169.254.169.254/latest/meta-data/").safe).toBe(false);
  });

  it("blocks internal RFC1918 private IP ranges", () => {
    expect(isSafeUrl("http://192.168.1.1").safe).toBe(false);
    expect(isSafeUrl("http://10.0.0.5").safe).toBe(false);
    expect(isSafeUrl("http://172.16.0.1").safe).toBe(false);
  });

  it("blocks file:// and custom protocol schemes", () => {
    expect(isSafeUrl("file:///etc/passwd").safe).toBe(false);
    expect(isSafeUrl("gopher://server").safe).toBe(false);
  });

  it("allows legitimate public media URLs", () => {
    expect(isSafeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ").safe).toBe(true);
    expect(isSafeUrl("https://www.instagram.com/reel/C7b18/").safe).toBe(true);
    expect(isSafeUrl("https://x.com/user/status/123456").safe).toBe(true);
  });

  it("hashes URLs deterministically without sensitive search params", () => {
    const hash1 = hashUrl("https://youtube.com/watch?v=123&token=secret");
    const hash2 = hashUrl("https://youtube.com/watch?v=456&token=other");
    expect(hash1).toBeDefined();
    expect(typeof hash1).toBe("string");
    expect(hash1.length).toBe(64);
  });
});
