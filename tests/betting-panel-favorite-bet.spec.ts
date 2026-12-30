import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.5 favorite bet widget @ desktop-reference",
  );
});

test("P4.5 Bet on the favorite widget with carousel and add to slip", async ({ page }) => {
  await page.goto("/");

  const widget = page.locator('[data-region="betting-panel-favorite-bet"]');
  await expect(widget).toBeVisible();
  await expect(widget.getByRole("heading", { name: "Bet on the favorite!" })).toBeVisible();
  await expect(widget).toContainText("The Blossoms (Women)");
  await expect(widget).toContainText("LIVE");
  await expect(widget.getByRole("button", { name: "Add to bet slip" })).toBeVisible();

  await widget.getByRole("button", { name: "Next" }).click();
  await expect(widget).toContainText("South Africa");

  await widget.getByRole("button", { name: "Add to bet slip" }).click();

  const slip = page.locator('[data-region="bet-slip-panel"]');
  await expect(slip).toContainText("South Africa");
});