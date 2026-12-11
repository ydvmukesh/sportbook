import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "layout grid contract at desktop reference viewport",
  );
});

test("betting layout grid exposes page background and main panel surface", async ({
  page,
}) => {
  await page.goto("/");

  const grid = page.locator('[data-layout="betting-grid"]');
  await expect(grid).toBeVisible();

  const gridBg = await grid.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(gridBg).toBe("rgb(28, 66, 104)");

  const main = page.getByRole("main");
  const mainBg = await main.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(mainBg).toBe("rgb(226, 232, 238)");
});

test("desktop three-column grid uses measured tracks and dual gutters", async ({
  page,
}) => {
  await page.goto("/");

  const metrics = await page.evaluate(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    const left = document.querySelector('[data-layout-column="left"]');
    const main = document.querySelector('[data-layout-column="main"]');
    const right = document.querySelector('[data-layout-column="right"]');
    if (!grid || !left || !main || !right) {
      return null;
    }
    const gridStyle = getComputedStyle(grid);
    const leftBox = left.getBoundingClientRect();
    const mainBox = main.getBoundingClientRect();
    const rightBox = right.getBoundingClientRect();
    return {
      gridTemplateColumns: gridStyle.gridTemplateColumns,
      leftWidth: Math.round(leftBox.width),
      mainWidth: Math.round(mainBox.width),
      rightWidth: Math.round(rightBox.width),
      gapLeftToMain: Math.round(mainBox.left - leftBox.right),
      gapMainToRight: Math.round(rightBox.left - mainBox.right),
    };
  });

  expect(metrics).not.toBeNull();
  const m = metrics!;

  expect(m.leftWidth).toBeGreaterThanOrEqual(252);
  expect(m.leftWidth).toBeLessThanOrEqual(256);
  expect(m.rightWidth).toBeGreaterThanOrEqual(252);
  expect(m.rightWidth).toBeLessThanOrEqual(256);
  expect(m.gapLeftToMain).toBeGreaterThanOrEqual(10);
  expect(m.gapLeftToMain).toBeLessThanOrEqual(14);
  expect(m.gapMainToRight).toBeGreaterThanOrEqual(6);
  expect(m.gapMainToRight).toBeLessThanOrEqual(10);
  expect(m.mainWidth).toBeGreaterThanOrEqual(1360);
  expect(m.mainWidth).toBeLessThanOrEqual(1385);
  expect(m.gridTemplateColumns).toMatch(/254px/);
});

test("site chrome reserves measured header band on desktop", async ({ page }) => {
  await page.goto("/");
  const chrome = page.locator('[data-layout="site-chrome"]');
  await expect(chrome).toBeVisible();
  const height = await chrome.evaluate((el) => el.getBoundingClientRect().height);
  expect(height).toBeGreaterThanOrEqual(146);
});