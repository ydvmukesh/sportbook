import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "desktop viewport only");
});

test("odds selection and express day populate bet slip", async ({ page }) => {
  await page.goto("/");

  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await uefaEvent
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  const slip = page.getByRole("region", { name: "Bet slip" });
  await expect(slip).toContainText("England");
  await expect(slip).toContainText("1.92");

  await page
    .locator('[data-sb-kind="sports"]')
    .getByRole("button", { name: "Add to bet slip" })
    .click();
  await expect(slip).toContainText("Los Angeles Lakers");
  await expect(slip).toContainText("Total odds");
});