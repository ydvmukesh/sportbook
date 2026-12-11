import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.5 top competitions @ 1920×1080",
  );
});

test("P3.5 top competitions deck row is visible and expandable", async ({ page }) => {
  await page.goto("/");

  const section = page.locator('[data-sb-region="left-sidebar-top-competitions"]');
  await expect(section).toBeVisible();
  await expect(section.getByText("Top competitions")).toBeVisible();

  const mainRow = section.getByRole("button", { name: /Top competitions/i });
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");

  await section.getByRole("button", { name: "Maximize" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "true");
  await expect(
    section.getByRole("button", { name: "UEFA Champions League" }),
  ).toBeVisible();

  await section.getByRole("button", { name: "Collapse" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");
});