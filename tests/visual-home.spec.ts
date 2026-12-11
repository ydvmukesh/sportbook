import { test, expect } from "@playwright/test";

const VISUAL_PROJECTS = new Set(["chromium", "mobile-chrome", "tablet-chrome"]);

test.beforeEach(({}, testInfo) => {
  test.skip(!VISUAL_PROJECTS.has(testInfo.project.name), "visual snapshots per viewport project");
});

test("home page matches visual baseline", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UEFA Nations League" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page).toHaveScreenshot("home.png", {
    fullPage: true,
    maxDiffPixelRatio: 0.02,
  });
});