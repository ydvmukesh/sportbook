import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile-reference",
    "mobile shell geometry vs reference viewport",
  );
});

test("three-track mobile grid uses measured rail widths", async ({ page }) => {
  await page.goto("/");

  const metrics = await page.evaluate(() => {
    const left = document.querySelector('[data-layout-column="mobile-left"]');
    const main = document.querySelector('[data-layout-column="main"]');
    const right = document.querySelector('[data-layout-column="mobile-right"]');
    if (!left || !main || !right) return null;
    const leftBox = left.getBoundingClientRect();
    const mainBox = main.getBoundingClientRect();
    const rightBox = right.getBoundingClientRect();
    return {
      leftWidth: Math.round(leftBox.width),
      rightWidth: Math.round(rightBox.width),
      gapLeftToMain: Math.round(mainBox.left - leftBox.right),
      gapMainToRight: Math.round(rightBox.left - mainBox.right),
    };
  });

  expect(metrics).not.toBeNull();
  const m = metrics!;
  expect(m.leftWidth).toBeGreaterThanOrEqual(46);
  expect(m.leftWidth).toBeLessThanOrEqual(52);
  expect(m.rightWidth).toBeGreaterThanOrEqual(40);
  expect(m.rightWidth).toBeLessThanOrEqual(48);
  expect(m.gapLeftToMain).toBeLessThanOrEqual(2);
  expect(m.gapMainToRight).toBeLessThanOrEqual(2);
});