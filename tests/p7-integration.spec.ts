import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "integration",
  "p-sb-7-integration-report.json",
);

const DESKTOP_LANDMARKS = [
  '[data-sb="left-sidebar"]',
  '[data-sb="right-rail"]',
  '[data-sb="main-hero"]',
  '[data-sb="top-events-strip"]',
  '[data-sb="match-dashboard"]',
  '[data-sb="express-panels"]',
] as const;

test.describe("P7 integration — desktop shell @ desktop-reference", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference", "desktop-reference");
  });

  test("service-fed home composes main column + side rails", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const selector of DESKTOP_LANDMARKS) {
      await expect(page.locator(selector).first()).toBeVisible();
    }

    await expect(page.locator('[data-sb="express-panel"]')).toHaveCount(2);
    await expect(page.locator('[data-sb-region="bet-slip-panel"]')).toBeVisible();
    await expect(
      page.locator('[data-sb-region="right-rail-favorite-bet"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-sb-region="right-rail-mobile-app"]'),
    ).toBeVisible();
    await expect(page.locator('[data-sb="coupon-save-load"]')).toBeVisible();
  });

  test("odds, express bundle, and coupon save/load share bet slip state", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));

    const panel = page.locator('[data-sb-region="bet-slip-panel"]');
    const saveLoad = panel.locator('[data-sb="coupon-save-load"]');
    const saveBtn = saveLoad.getByRole("button", { name: "Save" });
    const loadBtn = saveLoad.getByRole("button", { name: "Load" });

    const uefaEvent = page
      .getByRole("article")
      .filter({ hasText: "England" })
      .filter({ hasText: "Germany" });
    await uefaEvent
      .getByRole("button", { name: /England vs Germany, W1/ })
      .click();
    await expect(panel).toContainText("1.92");

    await page
      .locator('[data-sb-kind="sports"]')
      .getByRole("button", { name: "Add to bet slip" })
      .click();
    await expect(panel).toContainText("Los Angeles Lakers");

    await saveBtn.click();
    await expect(panel.getByRole("status")).toContainText("saved");
    await panel.getByRole("button", { name: "Clear" }).click();
    await loadBtn.click();
    await expect(panel).toContainText("England");
    await expect(panel).toContainText("Lakers");
  });
});

test.describe("P7 integration — mobile shell @ mobile-reference", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-reference", "mobile-reference");
  });

  test("mobile grid exposes icon rail, main stack, and edge slip", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator('[data-sb-region="mobile-icon-rail"]')).toBeVisible();
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator('[data-sb="main-hero"]')).toBeVisible();
    await expect(page.getByLabel("Sports shortcuts")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Open bet slip" }),
    ).toBeVisible();
    await expect(page.locator('[data-sb="left-sidebar"]')).toBeHidden();
    await expect(page.locator('[data-sb="right-rail"]')).toBeHidden();
  });
});

test.describe("P7 integration — tablet shell @ tablet-chrome", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "tablet-chrome", "tablet-chrome");
  });

  test("tablet shows expanded sidebar and bottom bet slip bar", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('[data-sb="left-sidebar"]')).toBeVisible();
    await expect(page.locator('[data-sb="match-dashboard"]')).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Sports" })).toBeVisible();
    await expect(page.locator('[data-sb="right-rail"]')).toBeHidden();
  });
});

test.afterAll(() => {
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(
    REPORT_PATH,
    JSON.stringify(
      {
        updated: new Date().toISOString(),
        task: "P7",
        scope:
          "Home page service → SportbookShell → client islands (bet slip, sports nav, sidebars)",
        projects: ["desktop-reference", "mobile-reference", "tablet-chrome"],
        visualAcceptance: "NOT_CLAIMED — structural integration only",
      },
      null,
      2,
    ),
  );
});