import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile-reference",
    "P3.11 mobile icon rail @ 390×844",
  );
});

test("P3.11 mobile icon rail shows sport icons and updates selection", async ({
  page,
}) => {
  await page.goto("/");

  const rail = page.locator('[data-sb-region="mobile-icon-rail"]');
  await expect(rail).toBeVisible();

  const football = rail.locator('[data-sb-sport-id="football"]');
  await expect(football.locator("svg")).toBeVisible();
  await football.click();
  await expect(football).toHaveAttribute("aria-current", "page");

  const basketball = rail.locator('[data-sb-sport-id="basketball"]');
  await basketball.click();
  await expect(basketball).toHaveAttribute("aria-current", "page");
  await expect(football).not.toHaveAttribute("aria-current", "page");
});