import { test, expect } from "@playwright/test";

const DISMISS_KEY = "sportbook:right-rail-app-promo:dismissed";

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

  const widget = page.locator('[data-sb-region="right-rail-mobile-app"]');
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