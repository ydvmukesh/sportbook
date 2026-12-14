import { test, expect } from "@playwright/test";

test.describe("P6.1 express panel reference chrome", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference", "desktop-reference");
    await page.goto("/");
    await page.locator('[data-ui="express-panels"]').scrollIntoViewIfNeeded();
  });

  test("dual panels with stepper headers and reference titles", async ({ page }) => {
    await expect(page.locator('[data-ui="express-panel"]')).toHaveCount(2);
    await expect(
      page.getByRole("heading", { name: "Accumulator Of The Day", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Live Accumulator Of The Day" }),
    ).toBeVisible();
    await expect(page.locator('[data-ui="express-stepper"]')).toHaveCount(2);
    await expect(page.getByText("/12")).toBeVisible();
    await expect(page.getByText("/4")).toBeVisible();
  });

  test("leg rows expose crests, odds pill, and market meta", async ({ page }) => {
    const sportsPanel = page.locator('[data-kind="sports"]');
    await expect(sportsPanel.getByText("India A (Women)", { exact: true })).toBeVisible();
    await expect(sportsPanel.getByText("1.5")).toBeVisible();
    await expect(
      sportsPanel.getByText("229827 / India A (Women) vs England A (Women)"),
    ).toBeVisible();
    await expect(
      sportsPanel.locator('[data-ui="express-leg-crest"]').first(),
    ).toBeVisible();
  });
});