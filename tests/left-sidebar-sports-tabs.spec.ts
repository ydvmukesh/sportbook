import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.8 LIVE/SPORTS tabs @ 1920×1080",
  );
});

test("P3.8 LIVE/SPORTS tabs switch menu mode and live subheader", async ({
  page,
}) => {
  await page.goto("/");

  const tabs = page.locator('[data-region="left-sidebar-sports-menu-tabs"]');
  await expect(tabs).toBeVisible();

  await expect(
    page.locator('[data-region="left-sidebar-live-menu-header"]'),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /All/i }).first()).toContainText(
    "1489",
  );

  const sportsTab = tabs.getByText("Sports", { exact: true });
  await sportsTab.click();
  await expect(
    page.locator('[data-region="left-sidebar-live-menu-header"]'),
  ).toBeHidden();
  const tree = page.locator('[data-region="left-sidebar-sports-tree"]');
  await expect(
    tree.getByRole("button", { name: /^Cricket\b/ }),
  ).toBeVisible();

  const liveTab = tabs.getByText("Live", { exact: true });
  await liveTab.click();
  await expect(
    page.locator('[data-region="left-sidebar-live-menu-header"]'),
  ).toBeVisible();
  await expect(
    tree.getByRole("button", { name: /^Cricket\b/ }),
  ).toBeVisible();
});

test("P3.8 LIVE tab shows tooltip on focus", async ({ page }) => {
  await page.goto("/");

  const tabs = page.locator('[data-region="left-sidebar-sports-menu-tabs"]');
  const liveTab = tabs.getByRole("tab", { name: /Live/i });
  await liveTab.focus();

  const tooltip = page.getByRole("tooltip", { name: "Live" });
  await expect(tooltip).toBeVisible({ timeout: 3000 });
  await expect(tooltip).toHaveAttribute("data-side", "top");
});