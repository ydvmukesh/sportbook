import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "tablet-chrome", "tablet viewport only");
});

test("tablet shows sidebar and bottom bet slip, not mobile chips", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("navigation", { name: "Sports filter" })).toBeHidden();

  await expect(page.locator("aside").getByRole("navigation", { name: "Sports" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open bet slip" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Bet slip" })).toBeHidden();

  const registerBtn = page
    .locator('[data-region="tablet-header-actions"]')
    .getByRole("button", { name: "Register" });
  await expect(registerBtn).toBeVisible();
  await registerBtn.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.locator('[data-region="registration-widget"]'),
  ).toBeVisible();
});