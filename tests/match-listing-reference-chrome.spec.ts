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

  await expect(page.locator('[data-ui="match-dashboard-toolbar"]')).toBeVisible();
  await expect(page.getByRole("tab", { name: "Matches" })).toBeVisible();
  await expect(page.getByPlaceholder("Search by match")).toBeVisible();

  const feed = page.locator('[data-ui="match-feed"]');
  await expect(feed).toBeVisible();

  const liveRow = page
    .locator('[data-ui="match-champ"]')
    .filter({ hasText: "UEFA Nations League" })
    .locator('[data-ui="match-row"]')
    .first();

  await expect(liveRow).toContainText("Event in progress");
  await expect(liveRow.getByText("England")).toBeVisible();

  const controls = liveRow.locator('[data-region="match-row-controls"]');
  await expect(controls).toBeVisible();
  await expect(controls.getByRole("button", { name: "Pin" })).toBeVisible();
  await expect(controls.getByRole("button", { name: "Add to favorites" })).toBeVisible();
  await expect(liveRow.getByRole("button", { name: "More markets" })).toBeVisible();

  const champHead = page
    .locator('[data-ui="match-champ"]')
    .filter({ hasText: "UEFA Nations League" })
    .locator('[data-ui="match-champ-head"]');
  await expect(champHead.locator('[data-ui="match-champ-icon"]')).toBeVisible();
});

test("ACCESS-003 championship markets head is not aria-hidden while interactive", async ({
  page,
}) => {
  await page.goto("/");
  const marketsHead = page.locator('[data-ui="match-champ-markets-head"]').first();
  await expect(marketsHead).toBeVisible();
  await expect(marketsHead).not.toHaveAttribute("aria-hidden", "true");
  const exposedTabbable = await marketsHead
    .getByRole("button")
    .first()
    .evaluate((btn) => btn.closest("[aria-hidden=true]") === null);
  expect(exposedTabbable).toBe(true);
});