import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.4 recommended @ 1920×1080",
  );
});

test("P3.4 recommended deck row is visible and expandable", async ({ page }) => {
  await page.goto("/");

  const section = page.locator('[data-sb-region="left-sidebar-recommended"]');
  await expect(section).toBeVisible();
  await expect(section.getByText("Recommended")).toBeVisible();

  const mainRow = section.getByRole("button", { name: /Recommended/i });
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");

  await section.getByRole("button", { name: "Maximize" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "true");
  await expect(
    section.getByText("India. Cooch Behar Trophy U19"),
  ).toBeVisible();
  await expect(section.getByText("Sikkim U19")).toBeVisible();
  await expect(section.getByRole("button", { name: "Show all" })).toBeVisible();

  await section.getByRole("button", { name: "Collapse" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");
});