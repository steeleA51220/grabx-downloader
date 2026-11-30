import crypto from "crypto";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
]);

export function hashUrl(url: string): string {
  try {
    const parsed = new URL(url);
    // Strip sensitive search params for hashing or storage
    return crypto
      .createHash("sha256")
      .update(parsed.origin + parsed.pathname)
      .digest("hex");
  } catch {
    return crypto.createHash("sha256").update(url).digest("hex");
  }
}

export function isSafeUrl(urlString: string): { safe: boolean; reason?: string } {
  try {
    const parsed = new URL(urlString);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { safe: false, reason: "Only HTTP and HTTPS protocols are allowed" };
    }

    const host = parsed.hostname.toLowerCase();

    if (BLOCKED_HOSTNAMES.has(host)) {
      return { safe: false, reason: "Access to loopback/local resources is forbidden" };
    }

    // Check private/local IPv4 ranges
    // 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16 (metadata)
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    const ipMatch = host.match(ipv4Regex);
    if (ipMatch) {
      const octet1 = parseInt(ipMatch[1], 10);
      const octet2 = parseInt(ipMatch[2], 10);

      if (octet1 === 127 || octet1 === 10 || octet1 === 0) {
        return { safe: false, reason: "Access to private IP range is forbidden" };
      }
      if (octet1 === 172 && octet2 >= 16 && octet2 <= 31) {
        return { safe: false, reason: "Access to private IP range is forbidden" };
      }
      if (octet1 === 192 && octet2 === 168) {
        return { safe: false, reason: "Access to private IP range is forbidden" };
      }
      if (octet1 === 169 && octet2 === 254) {
        return { safe: false, reason: "Access to cloud metadata IP range is forbidden" };
      }
    }

    return { safe: true };
  } catch {
    return { safe: false, reason: "Malformed URL" };
  }
}

export async function httpClient(
  urlString: string,
  options: RequestInit = {}
): Promise<Response> {
  const check = isSafeUrl(urlString);
  if (!check.safe) {
    throw new Error(`SSRF Blocked: ${check.reason}`);
  }

  const controller = new AbortController();
  const timeoutMs = 15000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(urlString, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 GrabX/1.0",
        ...(options.headers || {}),
      },
    });
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}
