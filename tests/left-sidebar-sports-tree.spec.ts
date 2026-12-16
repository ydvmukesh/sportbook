import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.9 sports tree @ 1920×1080",
  );
});

test("P3.9/P3.10 sports rows show icon, count, and expand toggle", async ({
  page,
}) => {
  await page.goto("/");

  const tree = page.locator('[data-region="left-sidebar-sports-tree"]');
  await expect(tree.getByText("Top")).toBeVisible();

  const football = tree.locator('[data-sport-id="football"]');
  await expect(football.getByText("Football")).toBeVisible();
  await expect(football.locator('[data-ui="sport-row-count"]')).toHaveText(
    "(313)",
  );
  await expect(football.locator("svg").first()).toBeVisible();

  const cricket = tree.locator('[data-sport-id="cricket"]');
  const toggle = cricket.getByRole("button", { name: "Maximize" });
  await toggle.click();
  await expect(cricket.getByRole("button", { name: "Collapse" })).toBeVisible();
});