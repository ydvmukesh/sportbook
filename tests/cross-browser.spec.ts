import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  if (testInfo.project.name === "edge" && process.env.CI) {
    test.skip(true, "Edge channel not available in CI");
  }
  test.skip(
    !["firefox", "webkit", "edge"].includes(testInfo.project.name),
    "cross-browser smoke only",
  );
});

test("home page core shell loads", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Sportbook/);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.locator('[data-sb="main-hero"]')).toBeVisible();
  await expect(page.getByRole("heading", { name: "UEFA Nations League" })).toBeVisible();
});