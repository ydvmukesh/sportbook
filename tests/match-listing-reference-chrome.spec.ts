import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5.5 match listing chrome @ desktop-reference",
  );
});

test("P5.5 live row has reference action bar + controls + live minute", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator('[data-sb="match-dashboard-toolbar"]')).toBeVisible();
  await expect(page.getByRole("tab", { name: "Matches" })).toBeVisible();
  await expect(page.getByPlaceholder("Search by match")).toBeVisible();

  const feed = page.locator('[data-sb="match-feed"]');
  await expect(feed).toBeVisible();

  const liveRow = page
    .locator('[data-sb="match-champ"]')
    .filter({ hasText: "UEFA Nations League" })
    .locator('[data-sb="match-row"]')
    .first();

  await expect(liveRow).toContainText("67'");
  await expect(liveRow.getByText("England")).toBeVisible();

  const controls = liveRow.locator('[data-sb-region="match-row-controls"]');
  await expect(controls).toBeVisible();
  await expect(controls.getByRole("button", { name: "Pin" })).toBeVisible();
  await expect(controls.getByRole("button", { name: "Add to favorites" })).toBeVisible();

  const actionBar = liveRow.locator('[data-sb-region="match-action-bar"]');
  await expect(actionBar).toBeVisible();
  await expect(actionBar.getByRole("button", { name: "Show video stream" })).toBeVisible();
  await expect(actionBar.getByRole("button", { name: "Statistics" })).toBeVisible();
  await expect(actionBar.getByRole("button")).toHaveCount(5);
  await expect(liveRow.getByRole("button", { name: "More markets" })).toBeVisible();

  const champHead = page
    .locator('[data-sb="match-champ"]')
    .filter({ hasText: "UEFA Nations League" })
    .locator('[data-sb="match-champ-head"]');
  await expect(champHead.locator('[data-sb="match-champ-icon"]')).toBeVisible();
});