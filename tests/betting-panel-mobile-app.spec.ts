import { test, expect } from "@playwright/test";

const DISMISS_KEY = "sportbook:betting-panel-app-promo:dismissed";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.7 mobile app promo @ desktop-reference",
  );
});

test("P4.7 mobile app promo tabs, content, and dismiss", async ({ page }) => {
  await page.goto("/");
  await page.evaluate((key) => localStorage.removeItem(key), DISMISS_KEY);

  await page.reload();

  const widget = page.locator('[data-region="betting-panel-mobile-app"]');
  await expect(widget).toBeVisible();
  await expect(widget.getByRole("heading", { name: "Mobile application" })).toBeVisible();
  await expect(widget.getByText("Free download")).toBeVisible();

  await widget.getByRole("tab", { name: "iOS" }).click();
  await expect(widget.getByRole("tab", { name: "iOS" })).toHaveAttribute("aria-selected", "true");

  await widget.getByRole("button", { name: "Close" }).click();
  await expect(widget).toBeHidden();

  await page.reload();
  await expect(widget).toBeHidden();
});

test("NEXT-002 no React hydration error after dismiss reload", async ({ page }) => {
  const hydrationIssues: string[] = [];
  page.on("console", (msg) => {
    const text = msg.text();
    if (
      /hydration|did not match|Hydration failed/i.test(text) &&
      msg.type() === "error"
    ) {
      hydrationIssues.push(text);
    }
  });
  page.on("pageerror", (err) => {
    if (/hydration|did not match/i.test(err.message)) {
      hydrationIssues.push(err.message);
    }
  });

  await page.goto("/");
  await page.evaluate((key) => localStorage.setItem(key, "1"), DISMISS_KEY);

  await page.reload({ waitUntil: "networkidle" });

  const widget = page.locator('[data-region="betting-panel-mobile-app"]');
  await expect(widget).toBeHidden();

  await page.reload({ waitUntil: "networkidle" });
  await expect(widget).toBeHidden();

  expect(hydrationIssues).toEqual([]);
});