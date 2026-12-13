import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.3 registration form @ desktop-reference",
  );
});

test("P4.3 By phone tab shows compact phone mega + SMS select", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "By phone" }).click();

  const phoneMega = page.locator('[data-region="registration-phone-mega"]');
  await expect(phoneMega).toBeVisible();

  await expect(phoneMega.getByRole("button", { name: /India \(\+91\)/ })).toBeVisible();
  await expect(phoneMega.getByText("+ 91")).toBeVisible();
  await expect(
    page.getByPlaceholder("81234 56789"),
  ).toBeVisible();

  const delivery = phoneMega.locator('select[name="codeDelivery"]');
  await expect(delivery).toBeVisible();
  await expect(delivery).toHaveValue("sms");
});

test("P4.3 One-click tab shows country and currency selects", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "One-click" }).click();

  const oneClick = page.locator('[data-region="registration-one-click-fields"]');
  await expect(oneClick).toBeVisible();
  await expect(oneClick.locator('[data-ui="sb-scroll-select"][data-name="country"]')).toBeVisible();
  await expect(oneClick.locator('[data-ui="sb-scroll-select"][data-name="currency"]')).toBeVisible();
  await expect(page.locator('[data-region="registration-phone-mega"]')).toHaveCount(0);
});