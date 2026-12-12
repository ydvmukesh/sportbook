import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.3b registration reference chrome",
  );
});

test("P4.3b One-click tab shows promo, REGISTER, and bonus ribbon", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "One-click" }).click();

  await expect(page.getByLabel("Promo code (if you have one)")).toBeVisible();

  await expect(
    page.locator('[data-region="registration-widget"]').getByRole("button", {
      name: "REGISTER",
    }),
  ).toBeVisible();

  await expect(page.locator('[data-region="registration-bonus-ribbon"]')).toContainText(
    "BONUS ON YOUR 1ST DEPOSIT",
  );
});

test("P4.3b phone tab keeps mega field without one-click promo", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "By phone" }).click();

  await expect(page.locator('[data-region="registration-phone-mega"]')).toBeVisible();
  await expect(page.getByPlaceholder("Promo code (if you have one)")).toHaveCount(0);
});