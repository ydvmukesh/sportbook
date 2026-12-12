import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.3 favorites @ 1920×1080",
  );
});

test("P3.3 favorite matches deck row is visible and expandable", async ({
  page,
}) => {
  await page.goto("/");

  const section = page.locator('[data-region="left-sidebar-favorites"]');
  await expect(section).toBeVisible();
  await expect(section.getByText("Favorite matches")).toBeVisible();

  const mainRow = section.getByRole("button", { name: /Favorite matches/i });
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");

  const maximizeToggle = section.getByRole("button", { name: "Maximize" });
  await maximizeToggle.click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "true");
  await expect(section.getByText(/to add the game to Favorites/i)).toBeVisible();

  await section.getByRole("button", { name: "Collapse" }).click();
  await expect(mainRow).toHaveAttribute("aria-expanded", "false");
});

test("P3.3 maximize toggle shows tooltip on hover", async ({ page }) => {
  await page.goto("/");

  const section = page.locator('[data-region="left-sidebar-favorites"]');
  const maximizeToggle = section.getByRole("button", { name: "Maximize" });
  await maximizeToggle.focus();

  const tooltip = page.getByRole("tooltip", { name: "Maximize" });
  await expect(tooltip).toBeVisible({ timeout: 3000 });
  await expect(tooltip).toHaveAttribute("data-side", "top");
});
