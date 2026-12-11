import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P5.8 extended markets @ desktop-reference",
  );
});

test("P5.8 UEFA row shows double chance odds and +5 affordance", async ({ page }) => {
  await page.goto("/");

  const uefaRow = page
    .locator('[data-ui="match-champ"]')
    .filter({ hasText: "UEFA Nations League" })
    .locator('[data-ui="match-row"]')
    .first();

  await expect(uefaRow.locator('[data-ui="match-team-flag"]')).toHaveCount(2);
  await expect(uefaRow.getByRole("button", { name: "More markets" })).toHaveText("+5");
  await expect(uefaRow.locator('[data-ui="match-odds-cell"]')).toHaveCount(6);
});