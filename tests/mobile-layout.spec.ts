import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome", "mobile viewport only");
});

test("mobile shell uses icon rail, main feed, and edge bet slip", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("navigation", { name: "Sports", exact: true }),
  ).toBeHidden();

  await expect(page.getByRole("navigation", { name: "Sports filter" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Sports shortcuts" })).toBeVisible();

  await expect(page.locator('[data-ui="main-hero"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Football" })).toBeVisible();

  await page
    .getByRole("article")
    .filter({ hasText: "England" })
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  await page.getByRole("button", { name: "Open bet slip" }).click();
  await expect(page.getByRole("dialog")).toContainText("England");
  await expect(page.getByRole("dialog")).toContainText("1.92");
});