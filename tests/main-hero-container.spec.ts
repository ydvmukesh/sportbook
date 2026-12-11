import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5.1 hero metrics @ 1920×1080",
  );
});

/** P5.1 — carousel band height + main column alignment (not pixel crop acceptance). */
test("P5.1 main hero container contract", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const hero = page.locator('[data-ui="main-hero"]');
  await expect(hero).toBeVisible();

  const metrics = await page.evaluate(() => {
    const heroEl = document.querySelector('[data-ui="main-hero"]');
    const carouselEl = document.querySelector('[data-ui="main-hero-carousel"]');
    const mainEl = document.querySelector('[data-layout-column="main"]');
    if (!heroEl || !carouselEl || !mainEl) return null;

    const heroBox = heroEl.getBoundingClientRect();
    const carouselBox = carouselEl.getBoundingClientRect();
    const carouselStyle = getComputedStyle(carouselEl);
    const mainBox = mainEl.getBoundingClientRect();
    const mainStyle = getComputedStyle(mainEl);
    const padL = parseFloat(mainStyle.paddingLeft) || 0;
    const padR = parseFloat(mainStyle.paddingRight) || 0;
    const contentWidth = mainBox.width - padL - padR;

    return {
      carouselHeight: Math.round(carouselBox.height),
      layoutHeroToken: carouselStyle.height,
      widthVsContent: Math.round(heroBox.width) - Math.round(contentWidth),
      leftDeltaVsContent:
        Math.round(heroBox.left) - Math.round(mainBox.left + padL),
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.carouselHeight).toBeGreaterThanOrEqual(246);
  expect(metrics!.carouselHeight).toBeLessThanOrEqual(250);
  expect(metrics!.layoutHeroToken).toBe("248px");
  expect(Math.abs(metrics!.widthVsContent)).toBeLessThanOrEqual(4);
  expect(Math.abs(metrics!.leftDeltaVsContent)).toBeLessThanOrEqual(4);
});