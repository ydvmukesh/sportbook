import { expect, test } from "@playwright/test";
import { DEFAULT_LOCALE } from "@/lib/locale";
import {
  buildLivePathname,
  resolveLiveRoutePage,
} from "@/lib/live-route-page";
import { buildLegacyLiveMatchPath } from "@/lib/sports-route";

const VALID_LEGACY_ID = "ind-sl-odi-2";
const VALID_LEGACY_PATH =
  buildLegacyLiveMatchPath(VALID_LEGACY_ID, DEFAULT_LOCALE) ??
  `/${DEFAULT_LOCALE}/live/${VALID_LEGACY_ID}`;

test.describe("ROUTE-01.4 live catch-all resolution", () => {
  test("classifies landing, sport, championship, event and legacy depths", () => {
    expect(resolveLiveRoutePage(DEFAULT_LOCALE, undefined)).toMatchObject({
      kind: "live-landing",
    });
    expect(resolveLiveRoutePage(DEFAULT_LOCALE, [])).toMatchObject({
      kind: "live-landing",
    });
    expect(resolveLiveRoutePage(DEFAULT_LOCALE, ["cricket"])).toMatchObject({
      kind: "live-sport-listing",
    });
    expect(
      resolveLiveRoutePage(DEFAULT_LOCALE, [
        "cricket",
        "1852063-big-bash-league",
      ]),
    ).toMatchObject({ kind: "live-championship-listing" });
    expect(
      resolveLiveRoutePage(DEFAULT_LOCALE, [
        "cricket",
        "1852063-big-bash-league",
        "781665469-sydney-sixers-melbourne-renegades",
      ]),
    ).toMatchObject({ kind: "live-event-detail" });
    expect(
      resolveLiveRoutePage(DEFAULT_LOCALE, [VALID_LEGACY_ID]),
    ).toMatchObject({
      kind: "legacy-match",
      matchId: VALID_LEGACY_ID,
    });
    expect(resolveLiveRoutePage("fr", [VALID_LEGACY_ID])).toEqual({
      kind: "invalid",
    });
    expect(resolveLiveRoutePage(DEFAULT_LOCALE, ["Not_A_Legacy"])).toEqual({
      kind: "invalid",
    });
  });

  test("buildLivePathname mirrors segment join", () => {
    expect(buildLivePathname(DEFAULT_LOCALE, undefined)).toBe("/en/live");
    expect(buildLivePathname(DEFAULT_LOCALE, ["cricket"])).toBe("/en/live/cricket");
  });
});

test.describe("ROUTE-01.4 HTTP routing", () => {
  test("legacy live match still renders detail", async ({ page }) => {
    await page.goto(VALID_LEGACY_PATH);
    await expect(page.locator('[data-region="live-match-detail"]')).toBeVisible();
  });

  test("live sport listing returns infrastructure stub", async ({ page, request }) => {
    const path = `/${DEFAULT_LOCALE}/live/cricket`;
    expect((await request.get(path)).status()).toBe(200);
    await page.goto(path);
    await expect(page.locator('[data-ui="live-route-infrastructure"]')).toHaveAttribute(
      "data-route-kind",
      "live-sport-listing",
    );
  });

  test("unsupported locale returns 404", async ({ request }) => {
    expect(
      (await request.get(`/fr/live/cricket`, { maxRedirects: 0 })).status(),
    ).toBe(404);
  });
});