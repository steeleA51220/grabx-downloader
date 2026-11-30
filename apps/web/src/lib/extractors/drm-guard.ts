const DRM_PATTERNS = [
  /netflix\.com/i,
  /primevideo\.com/i,
  /amazon\.[a-z.]+\/(gp\/video|minitv)/i,
  /hotstar\.com/i,
  /disneyplus\.com/i,
  /hulu\.com/i,
  /hbomax\.com/i,
  /max\.com/i,
  /apple\.com\/apple-tv-plus/i,
];

export function checkIsDrmProtected(url: string): boolean {
  return DRM_PATTERNS.some((pattern) => pattern.test(url));
}
