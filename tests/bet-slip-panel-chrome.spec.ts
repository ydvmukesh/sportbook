import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.4 bet slip reference chrome",
  );
});

test("P4.4 empty bet slip shows Your bets, settings, and reference copy", async ({
  page,
}) => {
  await page.goto("/");

  const panel = page.locator('[data-region="bet-slip-panel"]');
  await expect(panel).toBeVisible();

  await expect(panel.getByText("Your bets")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Settings" })).toBeVisible();
  await expect(panel).toContainText("Your bet slip is empty");
  await expect(panel).toContainText("press the odds to add it to your bet slip");
});

test("P4.4 Bet slip tab shows tooltip on focus", async ({ page }) => {
  await page.goto("/");

  const betSlipTab = page.getByRole("tab", { name: "Bet slip" });
  await betSlipTab.focus();

  const tooltip = page.getByRole("tooltip", { name: "Bet slip" });
  await expect(tooltip).toBeVisible({ timeout: 3000 });
});

test("P4.4 My bets tab switches panel", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "My bets" }).click();
  await expect(page.locator('[data-region="bet-slip-panel"]')).toContainText(
    "You have no settled bets yet",
  );
});