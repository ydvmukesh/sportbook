import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "desktop viewport only");
});

test("sports menu filters the event feed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UEFA Nations League" })).toBeVisible();

  await page
    .locator("aside")
    .getByRole("button", { name: /Basketball/i })
    .click();
  await expect(page.getByRole("heading", { name: "NBA" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "UEFA Nations League" })).toBeHidden();

  await page.locator("aside").getByRole("button", { name: /Tennis/i }).click();
  await expect(page.getByText("No events for this sport right now.")).toBeVisible();
});

test("hero carousel advances to second slide", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-sb="hero-a11y-title"]')).toContainText(
    "International partner of Serie A",
  );
  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(
    page.getByRole("heading", { name: "Live odds boost" }),
  ).toBeVisible();
});