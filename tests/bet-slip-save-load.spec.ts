import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.6 save/load on desktop-reference",
  );
});

test("P4.6 save and load bet slip via localStorage", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));

  const panel = page.locator('[data-region="bet-slip-panel"]');
  const saveLoad = panel.locator('[data-ui="coupon-save-load"]');

  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await uefaEvent
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  await expect(panel).toContainText("1.92");
  await expect(saveLoad).toBeVisible();

  const saveBtn = saveLoad.getByRole("button", { name: "Save" });
  await expect(saveBtn).toBeEnabled();
  await saveBtn.click();
  await expect(panel.getByRole("status")).toContainText("saved");

  const clearTrigger = panel.getByRole("button", { name: "Clear bet slip" });
  await clearTrigger.click();
  const dialog = page.locator('[data-ui="clear-bet-slip-dialog"] [role="dialog"]');
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  const trappedInDialog = await page.evaluate(() => {
    const panel = document.querySelector(
      '[data-ui="clear-bet-slip-dialog"] [role="dialog"]',
    );
    return Boolean(panel && panel.contains(document.activeElement));
  });
  expect(trappedInDialog).toBe(true);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(async () => {
    const focused = await page.evaluate((label) => {
      const active = document.activeElement;
      return (
        active instanceof HTMLButtonElement &&
        active.getAttribute("aria-label") === label
      );
    }, "Clear bet slip");
    expect(focused).toBe(true);
  }).toPass();

  await clearTrigger.click();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(panel).toContainText("Your bet slip is empty");

  await saveLoad.getByRole("tab", { name: "Load" }).click();
  const loadBtn = saveLoad.getByRole("button", { name: "Load" });
  await expect(loadBtn).toBeEnabled();
  await loadBtn.click();
  await expect(panel.getByRole("status")).toContainText("loaded");
  await expect(panel).toContainText("England");
  await expect(panel).toContainText("1.92");
});

test("NEXT-002 saved coupon reload without hydration error", async ({ page }) => {
  const hydrationIssues: string[] = [];
  page.on("console", (msg) => {
    const text = msg.text();
    if (
      /hydration|did not match|Hydration failed/i.test(text) &&
      msg.type() === "error"
    ) {
      hydrationIssues.push(text);
    }
  });
  page.on("pageerror", (err) => {
    if (/hydration|did not match/i.test(err.message)) {
      hydrationIssues.push(err.message);
    }
  });

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "sportbook:coupon:v1",
      JSON.stringify({
        savedAt: new Date().toISOString(),
        selections: [
          {
            id: "test-sel-1",
            eventId: "mock-event",
            homeNameKey: "teams.normal.england",
            awayNameKey: "teams.normal.germany",
            outcomeLabelKey: "markets.normal.w1",
            odds: 1.92,
          },
        ],
      }),
    );
  });
  await page.reload();

  const saveLoad = page.locator('[data-ui="coupon-save-load"]');
  await expect(saveLoad).toBeVisible();
  await saveLoad.getByRole("tab", { name: "Load" }).click();
  const loadBtn = saveLoad.getByRole("button", { name: "Load" });
  await expect(loadBtn).toBeEnabled();

  expect(hydrationIssues).toEqual([]);
});