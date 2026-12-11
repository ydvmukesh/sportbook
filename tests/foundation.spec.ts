import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "desktop viewport only");
});

test("home page loads desktop sportbook shell", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Sportbook/);
  await expect(
    page.locator("aside").getByRole("navigation", { name: "Sports" }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.locator('[data-sb="main-hero"]')).toBeVisible();
  await expect(page.getByRole("region", { name: "Quick games" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "UEFA Nations League" })).toBeVisible();
  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await expect(
    uefaEvent.getByRole("button", { name: /England vs Germany, W1/ }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "Bet slip" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Top events" })).toBeVisible();
  await expect(
    page
      .getByRole("main")
      .getByRole("heading", { name: "Accumulator Of The Day", exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("main").getByRole("heading", {
      name: "Live Accumulator Of The Day",
    }),
  ).toHaveCount(1);
});