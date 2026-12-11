import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5 hero chrome @ 1920×1080",
  );
});

test("P5.1 hero Serie A promo copy and CTA", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const carousel = page.locator('[data-sb="main-hero-carousel"]');
  await expect(carousel).toBeVisible();
  await expect(carousel.locator('img[src*="hero-serie-a-1440x248"]')).toBeVisible();
  await expect(carousel.locator('[data-sb="hero-a11y"]')).toContainText("Serie A");
  await expect(carousel.getByRole("button", { name: "Previous slide" })).toBeVisible();
  await expect(carousel.getByRole("button", { name: "Next slide" })).toBeVisible();
});

test("P5.2 compact game strip without section heading", async ({ page }) => {
  await page.goto("/");

  const strip = page.locator('[data-sb-region="main-game-strip"]');
  await expect(strip).toBeVisible();
  await expect(strip.getByRole("heading")).toHaveCount(0);
  await expect(strip.locator('[data-sb="game-strip-card"]').first()).toBeVisible();
});