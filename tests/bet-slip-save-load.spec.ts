import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.6 save/load on desktop-reference",
  );
});

test("P4.6 save and load bet slip via localStorage", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));

  const panel = page.locator('[data-region="bet-slip-panel"]');
  const saveLoad = panel.locator('[data-ui="coupon-save-load"]');

  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await uefaEvent
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  await expect(panel).toContainText("1.92");
  await expect(saveLoad).toBeVisible();

  const saveBtn = saveLoad.getByRole("button", { name: "Save" });
  await expect(saveBtn).toBeEnabled();
  await saveBtn.click();
  await expect(panel.getByRole("status")).toContainText("saved");

  await panel.getByRole("button", { name: "Clear bet slip" }).click();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(panel).toContainText("Your bet slip is empty");

  await saveLoad.getByRole("tab", { name: "Load" }).click();
  const loadBtn = saveLoad.getByRole("button", { name: "Load" });
  await expect(loadBtn).toBeEnabled();
  await loadBtn.click();
  await expect(panel.getByRole("status")).toContainText("loaded");
  await expect(panel).toContainText("England");
  await expect(panel).toContainText("1.92");
});