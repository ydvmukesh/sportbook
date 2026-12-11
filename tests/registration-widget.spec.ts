import { test, expect } from "@playwright/test";

function isDesktopReference(projectName: string) {
  return projectName === "desktop-reference";
}

test.beforeEach(({}, testInfo) => {
  test.skip(
    !isDesktopReference(testInfo.project.name),
    "Registration widget: desktop-reference only",
  );
});

test("P4.1 registration exposes only One-click and By phone tabs", async ({ page }) => {
  await page.goto("/");

  const tablist = page.getByRole("tablist", { name: "Registration method" });
  await expect(tablist).toBeVisible();

  const tabs = tablist.getByRole("tab");
  await expect(tabs).toHaveCount(2);
  await expect(tabs.nth(0)).toHaveAccessibleName("By phone");
  await expect(tabs.nth(1)).toHaveAccessibleName("One-click");
  await expect(page.getByRole("tab", { name: "By email" })).toHaveCount(0);

  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
});

test("P4.1 coupon panel exposes Bet slip and My bets tabs", async ({ page }) => {
  await page.goto("/");

  const tablist = page.getByRole("tablist", { name: "Bet slip views" });
  await expect(tablist).toBeVisible();

  const tabs = tablist.getByRole("tab");
  await expect(tabs).toHaveCount(2);
  await expect(tabs.nth(0)).toHaveAccessibleName("Bet slip");
  await expect(tabs.nth(1)).toHaveAccessibleName("My bets");
});