import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5.4 density metrics: desktop-reference only",
  );
});

/** P5.4 structural gate — not pixel acceptance vs reference. */
test("P5.4 match listing density contract", async ({ page }) => {
  await page.goto("/");

  const feed = page.locator('[data-sb="match-feed"]');
  await expect(feed).toBeVisible();

  const row = page.locator('[data-sb="match-row"]').first();
  await expect(row).toBeVisible();

  const metrics = await page.evaluate(() => {
    const rowEl = document.querySelector('[data-sb="match-row"]');
    const oddsEl = document.querySelector(
      '[data-sb="match-odds-cell"]:not([data-sb-empty])',
    );
    const headEl = document.querySelector('[data-sb="match-champ-head"]');
    if (!rowEl || !oddsEl || !headEl) return null;

    const rowStyle = getComputedStyle(rowEl);
    const oddsStyle = getComputedStyle(oddsEl);
    const headStyle = getComputedStyle(headEl);

    return {
      rowMinHeight: rowStyle.minHeight,
      rowHeight: Math.round(rowEl.getBoundingClientRect().height),
      oddsHeight: Math.round(oddsEl.getBoundingClientRect().height),
      oddsFontSize: oddsStyle.fontSize,
      headBg: headStyle.backgroundColor,
      marketHeadFirst: document
        .querySelector('[data-sb="match-champ-markets-head"] span.text-center')
        ?.textContent,
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.rowMinHeight).toBe("52px");
  expect(metrics!.rowHeight).toBeGreaterThanOrEqual(48);
  expect(metrics!.oddsHeight).toBeGreaterThanOrEqual(26);
  expect(metrics!.oddsHeight).toBeLessThanOrEqual(32);
  expect(metrics!.oddsFontSize).toMatch(/^11px|12px$/);
  expect(metrics!.headBg).toBe("rgb(212, 222, 232)");
  expect(metrics!.marketHeadFirst).toBe("1");
});