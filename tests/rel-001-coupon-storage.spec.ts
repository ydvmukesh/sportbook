import { expect, test } from "@playwright/test";
import {
  isValidBetSelection,
  parseSavedCouponSnapshot,
  sanitizeBetSelections,
} from "@/lib/bet-slip-storage";

const VALID_SELECTION = {
  id: "229827-w1",
  eventId: "229827",
  homeNameKey: "teams.normal.england",
  awayNameKey: "teams.normal.germany",
  outcomeLabelKey: "markets.normal.w1",
  odds: 1.92,
} as const;

test.describe("REL-001 coupon storage validation", () => {
  test("accepts a complete valid selection row", () => {
    expect(isValidBetSelection(VALID_SELECTION)).toBe(true);
  });

  test("rejects malformed rows and drops them from arrays", () => {
    expect(isValidBetSelection(null)).toBe(false);
    expect(isValidBetSelection({ ...VALID_SELECTION, odds: "1.92" })).toBe(false);
    expect(isValidBetSelection({ ...VALID_SELECTION, id: "" })).toBe(false);
    expect(isValidBetSelection({ ...VALID_SELECTION, trend: "flat" })).toBe(false);

    const mixed = sanitizeBetSelections([
      VALID_SELECTION,
      { id: "bad" },
      { ...VALID_SELECTION, id: "second-valid" },
    ]);
    expect(mixed).toHaveLength(2);
    expect(mixed[0].id).toBe("229827-w1");
    expect(mixed[1].id).toBe("second-valid");
  });

  test("parseSavedCouponSnapshot handles malformed JSON and partial corruption", () => {
    expect(parseSavedCouponSnapshot("not-json")).toBeNull();
    expect(parseSavedCouponSnapshot("{}")).toBeNull();
    expect(parseSavedCouponSnapshot(JSON.stringify({ savedAt: "2026-01-01T00:00:00.000Z" }))).toBeNull();

    const partial = parseSavedCouponSnapshot(
      JSON.stringify({
        savedAt: "2026-01-01T00:00:00.000Z",
        selections: [VALID_SELECTION, { odds: 2 }],
      }),
    );
    expect(partial?.selections).toHaveLength(1);
    expect(partial?.selections[0].id).toBe("229827-w1");
  });
});

test.describe("REL-001 coupon storage browser resilience", () => {
  test("load ignores corrupt storage without breaking save/load flow", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem(
        "sportbook:coupon:v1",
        JSON.stringify({
          savedAt: "2026-01-01T00:00:00.000Z",
          selections: [{ id: "only-id" }],
        }),
      );
    });
    await page.reload();

    const saveLoad = page.locator('[data-ui="coupon-save-load"]');
    await expect(saveLoad).toBeVisible();
    await saveLoad.getByRole("tab", { name: "Load" }).click();
    const loadBtn = saveLoad.getByRole("button", { name: "Load" });
    await expect(loadBtn).toBeDisabled();

    const uefaEvent = page
      .getByRole("article")
      .filter({ hasText: "England" })
      .filter({ hasText: "Germany" });
    await uefaEvent
      .getByRole("button", { name: /England vs Germany, W1/ })
      .click();

    await saveLoad.getByRole("button", { name: "Save" }).click();
    await expect(
      page.locator('[data-region="bet-slip-panel"]').getByRole("status"),
    ).toContainText("saved");
  });

  test("save survives localStorage setItem throw", async ({ page }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function setItem(key: string, value: string) {
        if (key === "sportbook:coupon:v1") {
          throw new DOMException("QuotaExceededError");
        }
        return original.call(this, key, value);
      };
    });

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

    await expect(saveLoad.getByRole("button", { name: "Save" })).toBeEnabled();
    await saveLoad.getByRole("button", { name: "Save" }).click();
    await expect(panel).toContainText("England");
    const stored = await page.evaluate(() =>
      localStorage.getItem("sportbook:coupon:v1"),
    );
    expect(stored).toBeNull();
  });
});