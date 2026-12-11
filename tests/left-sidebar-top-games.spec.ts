import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.6 top games @ 1920×1080",
  );
});

test("P3.6 top games deck row is visible with featured card", async ({ page }) => {
  await page.goto("/");

  const section = page.locator('[data-sb-region="left-sidebar-top-games"]');
  await expect(section).toBeVisible();
  await expect(section.getByText("Top Games")).toBeVisible();

  const mainRow = section.getByRole("button", { name: /Top Games/i });
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");

  await section.getByRole("button", { name: "Maximize" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "true");
  await expect(
    section.getByText("West Indies (Women) vs Pakistan (Women)"),
  ).toBeVisible();
  await expect(
    section.getByText("West Indies (Women)", { exact: true }),
  ).toBeVisible();
  await expect(
    section.getByRole("button", {
      name: /West Indies \(Women\) vs Pakistan \(Women\), W1/i,
    }),
  ).toContainText("1.342");
});

test("P3.6 top games stepper advances slide", async ({ page }) => {
  await page.goto("/");

  const section = page.locator('[data-sb-region="left-sidebar-top-games"]');
  await section.getByRole("button", { name: "Maximize" }).click();

  await expect(
    section.getByText("West Indies (Women)", { exact: true }),
  ).toBeVisible();
  await section.getByRole("button", { name: "Next" }).click();
  await expect(section.getByText("India. Cooch Behar Trophy U19")).toBeVisible();
  await expect(section.getByText("Sikkim U19")).toBeVisible();
});