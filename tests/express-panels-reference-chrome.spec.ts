import { test, expect } from "@playwright/test";

test.describe("P6.1 express panel reference chrome", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference", "desktop-reference");
    await page.goto("/");
    await page.locator('[data-sb="express-panels"]').scrollIntoViewIfNeeded();
  });

  test("dual panels with stepper headers and reference titles", async ({ page }) => {
    await expect(page.locator('[data-sb="express-panel"]')).toHaveCount(2);
    await expect(
      page.getByRole("heading", { name: "Accumulator Of The Day", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Live Accumulator Of The Day" }),
    ).toBeVisible();
    await expect(page.locator('[data-sb="express-stepper"]')).toHaveCount(2);
    await expect(page.getByText("/25")).toBeVisible();
    await expect(page.getByText("/4")).toBeVisible();
  });

  test("leg rows expose crests, odds pill, and market meta", async ({ page }) => {
    const sportsPanel = page.locator('[data-sb-kind="sports"]');
    await expect(sportsPanel.getByText("Milan")).toBeVisible();
    await expect(sportsPanel.getByText("1.257")).toBeVisible();
    await expect(sportsPanel.getByText("150439 / UEFA Europa League")).toBeVisible();
    await expect(
      sportsPanel.locator('[data-sb="express-leg-crest"]').first(),
    ).toBeVisible();
  });
});