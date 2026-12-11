import { test, expect } from "@playwright/test";

test("P6 express panels stack on mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "mobile layout");
  await page.goto("/");

  const grid = page.locator('[data-ui="express-panels-grid"]');
  await expect(grid).toBeVisible();

  const columns = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);
  expect(columns.split(" ").length).toBe(1);
  await expect(page.locator('[data-ui="express-panel"]')).toHaveCount(2);
});

test("P6 express panels side by side on desktop", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-reference", "desktop layout");
  await page.goto("/");

  const grid = page.locator('[data-ui="express-panels-grid"]');
  const layout = await grid.evaluate((el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const panels = el.querySelectorAll('[data-ui="express-panel"]');
    const a = panels[0]?.getBoundingClientRect();
    const b = panels[1]?.getBoundingClientRect();
    return {
      columns: style.gridTemplateColumns,
      panelCount: panels.length,
      sideBySide: a && b ? Math.abs(a.top - b.top) < 8 && b.left > a.right - 4 : false,
      gridWidth: Math.round(rect.width),
    };
  });

  expect(layout.panelCount).toBe(2);
  expect(layout.columns).toMatch(/px.*px/);
  expect(layout.sideBySide).toBe(true);
});