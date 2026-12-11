import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5.3 top events @ 1920×1080",
  );
});

test("P5.3 TOP-EVENTS strip lives in main column below hero", async ({ page }) => {
  await page.goto("/");

  const main = page.locator('[data-layout-column="main"]');
  const strip = main.locator('[data-ui="top-events-strip"]');
  await expect(strip).toBeVisible();
  await expect(strip).toContainText("TOP-EVENTS");

  const metrics = await page.evaluate(() => {
    const hero = document.querySelector('[data-ui="main-hero-region"]');
    const topEvents = document.querySelector('[data-ui="top-events-strip"]');
    if (!hero || !topEvents) return null;
    const heroBox = hero.getBoundingClientRect();
    const stripBox = topEvents.getBoundingClientRect();
    const stripStyle = getComputedStyle(topEvents);
    return {
      stripBelowHero: stripBox.top >= heroBox.bottom - 2,
      stripHeight: Math.round(stripBox.height),
      minHeightToken: stripStyle.minHeight,
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.stripBelowHero).toBe(true);
  expect(metrics!.stripHeight).toBeGreaterThanOrEqual(72);
  expect(metrics!.stripHeight).toBeLessThanOrEqual(100);
});

test("P5.3 league chips visible", async ({ page }) => {
  await page.goto("/");
  const strip = page.locator('[data-ui="top-events-strip"]');
  await expect(strip.locator("article")).toHaveCount(6);
  await expect(strip.getByText("UCL")).toBeVisible();
  await expect(strip.getByText("EPL")).toBeVisible();
  await expect(strip.getByText("La Liga")).toBeVisible();
});