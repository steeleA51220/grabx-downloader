import { test, expect } from "@playwright/test";

test.describe("GrabX Media Downloader E2E Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("1. Renders home page shell with header, hero, and paste bar", async ({ page }) => {
    await expect(page.locator("text=◈ GrabX")).toBeVisible();
    await expect(page.locator("h1")).toContainText("Download anything.");
    await expect(
      page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…")
    ).toBeVisible();
  });

  test("2. YouTube happy path: resolves URL and displays quality chips", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    await page.getByRole("button", { name: "Resolve" }).click();

    // Preview Card should load
    await expect(page.locator("text=Video Quality")).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: "⬇ Download" })).toBeVisible();
  });

  test("3. Instagram happy path: resolves Reel link", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://www.instagram.com/reel/C7b18abc/");
    await page.getByRole("button", { name: "Resolve" }).click();

    await expect(page.locator("text=Instagram")).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: "⬇ Download" })).toBeVisible();
  });

  test("4. Facebook happy path: resolves public video link", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://www.facebook.com/watch/?v=1234567890");
    await page.getByRole("button", { name: "Resolve" }).click();

    await expect(page.locator("text=Facebook")).toBeVisible({ timeout: 10000 });
  });

  test("5. Pinterest happy path: resolves video pin", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://www.pinterest.com/pin/123456789/");
    await page.getByRole("button", { name: "Resolve" }).click();

    await expect(page.locator("text=Pinterest")).toBeVisible({ timeout: 10000 });
  });

  test("6. X (Twitter) happy path: resolves tweet video", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://x.com/OpenAI/status/123456789");
    await page.getByRole("button", { name: "Resolve" }).click();

    await expect(page.locator("text=X (Twitter)")).toBeVisible({ timeout: 10000 });
  });

  test("7. Hard DRM exclusion: Netflix URL is rejected with compliance notice", async ({ page }) => {
    const input = page.getByPlaceholder("Paste a link from YouTube, Instagram, Facebook, Pinterest, or X…");
    await input.fill("https://www.netflix.com/watch/80057281");
    await page.getByRole("button", { name: "Resolve" }).click();

    await expect(page.locator("text=DRM_NOT_SUPPORTED")).toBeVisible();
    await expect(page.locator("text=DRM-protected content")).toBeVisible();
  });

  test("8. Compliance pages navigation (Terms, Privacy, DMCA, Supported, How it Works)", async ({ page }) => {
    await page.goto("/terms");
    await expect(page.locator("h1")).toContainText("Terms of Service");

    await page.goto("/privacy");
    await expect(page.locator("h1")).toContainText("Privacy Policy");

    await page.goto("/dmca");
    await expect(page.locator("h1")).toContainText("DMCA Copyright Policy");

    await page.goto("/supported");
    await expect(page.locator("h1")).toContainText("Supported Platforms");

    await page.goto("/how-it-works");
    await expect(page.locator("h1")).toContainText("How GrabX Works");
  });

  test("9. Theme toggle switches dark/light mode smoothly", async ({ page }) => {
    const toggle = page.getByLabel("Toggle color theme");
    await expect(toggle).toBeVisible();
    await toggle.click();
    // HTML should change class
    await expect(page.locator("html")).toHaveClass(/(dark|light)/);
  });
});
