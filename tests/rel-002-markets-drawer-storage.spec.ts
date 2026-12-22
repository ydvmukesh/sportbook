import { expect, test } from "@playwright/test";
import { isValidMarketsDrawerState } from "@/lib/markets-drawer-storage";

test.describe("REL-002 markets drawer storage", () => {
  test("rejects invalid persisted shapes", () => {
    expect(isValidMarketsDrawerState(null)).toBe(false);
    expect(isValidMarketsDrawerState({ collapsedGroups: "nope" })).toBe(false);
    expect(
      isValidMarketsDrawerState({
        collapsedGroups: {},
        pinnedGroups: [1],
        quickEventsOpen: false,
        statsOpen: false,
      }),
    ).toBe(false);
    expect(
      isValidMarketsDrawerState({
        collapsedGroups: {},
        pinnedGroups: [],
        quickEventsOpen: false,
        statsOpen: true,
      }),
    ).toBe(true);
  });

  test("migrates legacy key when markets drawer mounts", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.removeItem("sportbook:markets-drawer:v1");
      localStorage.setItem(
        "sb_markets_drawer_state_v1",
        JSON.stringify({
          collapsedGroups: { "1x2": true },
          pinnedGroups: ["double-chance"],
          quickEventsOpen: true,
          statsOpen: false,
        }),
      );
    });
    await page.reload();
    await page.locator('[data-ui="match-markets-drawer"]').first().waitFor();

    const keys = await page.evaluate(() => ({
      newKey: localStorage.getItem("sportbook:markets-drawer:v1"),
      legacy: localStorage.getItem("sb_markets_drawer_state_v1"),
    }));
    expect(keys.newKey).toContain("1x2");
    expect(keys.newKey).toContain("double-chance");
    expect(keys.legacy).toBeNull();
  });

  test("invalid legacy data falls back to defaults on mount", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.removeItem("sportbook:markets-drawer:v1");
      localStorage.setItem("sb_markets_drawer_state_v1", "{not-json");
    });
    await page.reload();
    await page.locator('[data-ui="match-markets-drawer"]').first().waitFor();
    const newKey = await page.evaluate(() =>
      localStorage.getItem("sportbook:markets-drawer:v1"),
    );
    expect(newKey).toBeNull();
  });
});