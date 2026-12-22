import { expect, test } from "@playwright/test";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  buildLocalePath,
  isSupportedLocale,
} from "@/lib/locale";
import {
  LIVE_FEED_SEGMENT,
  buildLegacyLiveMatchPath,
  buildLiveChampionshipPath,
  buildLiveEventPath,
  buildLiveLandingPath,
  buildLiveSportPath,
  composeIdSlugSegment,
  eventSlugNeedsCanonicalization,
  extractNumericId,
  parseIdSlugSegment,
  isLivePathname,
  parseLegacyLiveMatchPath,
  parseLivePath,
  resolveLocaleFromPathname,
} from "@/lib/sports-route";
import type { EventNavItem } from "@/types/sportbook";

const LIVE_PREFIX = `/${DEFAULT_LOCALE}/${LIVE_FEED_SEGMENT}`;

const BBL_CHAMP = {
  id: "1852063",
  displaySlug: "big-bash-league",
} as const;

const MAIN_EVENT: EventNavItem = {
  id: "781665469",
  displaySlug: "sydney-sixers-melbourne-renegades",
  labelKey: "sidebar.normal.champIndiaVsSriLanka",
  kind: "match",
};

const QUICK_EVENTS: EventNavItem = {
  id: "781658019",
  displaySlug: "sydney-sixers-melbourne-renegades",
  labelKey: "match.normal.subGameQuickEvents",
  kind: "sub-game",
  parentMatchId: MAIN_EVENT.id,
};

const STATS_EVENT: EventNavItem = {
  id: "781665417",
  displaySlug: "sydney-sixers-melbourne-renegades",
  labelKey: "match.normal.subGameStats",
  kind: "sub-game",
  parentMatchId: MAIN_EVENT.id,
};

const REFERENCE_EVENT_PATH = `${LIVE_PREFIX}/cricket/1852063-big-bash-league/781665469-sydney-sixers-melbourne-renegades`;

test.describe("ROUTE-01.2 sports route helpers", () => {
  test("builds verified live landing, sport, championship and event URLs", () => {
    expect(SUPPORTED_LOCALES).toEqual(["en"]);
    expect(isSupportedLocale(DEFAULT_LOCALE)).toBe(true);
    expect(buildLiveLandingPath()).toBe(LIVE_PREFIX);
    expect(buildLiveLandingPath(DEFAULT_LOCALE)).toBe(LIVE_PREFIX);
    expect(buildLiveSportPath("cricket")).toBe(`${LIVE_PREFIX}/cricket`);
    expect(buildLiveSportPath("table-tennis", DEFAULT_LOCALE)).toBe(
      `${LIVE_PREFIX}/table-tennis`,
    );
    expect(buildLiveChampionshipPath("cricket", BBL_CHAMP)).toBe(
      `${LIVE_PREFIX}/cricket/1852063-big-bash-league`,
    );
    expect(buildLiveEventPath("cricket", BBL_CHAMP, MAIN_EVENT)).toBe(
      REFERENCE_EVENT_PATH,
    );
  });

  test("keeps identical display slugs distinct by numeric id", () => {
    const mainPath = buildLiveEventPath("cricket", BBL_CHAMP, MAIN_EVENT);
    const quickPath = buildLiveEventPath("cricket", BBL_CHAMP, QUICK_EVENTS);
    const statsPath = buildLiveEventPath("cricket", BBL_CHAMP, STATS_EVENT);

    expect(mainPath).toBe(REFERENCE_EVENT_PATH);
    expect(quickPath).toBe(
      `${LIVE_PREFIX}/cricket/1852063-big-bash-league/781658019-sydney-sixers-melbourne-renegades`,
    );
    expect(statsPath).toBe(
      `${LIVE_PREFIX}/cricket/1852063-big-bash-league/781665417-sydney-sixers-melbourne-renegades`,
    );
    expect(new Set([mainPath, quickPath, statsPath]).size).toBe(3);
    expect(MAIN_EVENT.displaySlug).toBe(QUICK_EVENTS.displaySlug);
    expect(QUICK_EVENTS.displaySlug).toBe(STATS_EVENT.displaySlug);
    expect(MAIN_EVENT.id).not.toBe(QUICK_EVENTS.id);
  });

  test("round-trips composed id-slug segments without numeric conversion", () => {
    const segment = composeIdSlugSegment(
      "781665469",
      "sydney-sixers-melbourne-renegades",
    );
    expect(segment).toBe("781665469-sydney-sixers-melbourne-renegades");
    expect(parseIdSlugSegment(segment!)).toEqual({
      id: "781665469",
      displaySlug: "sydney-sixers-melbourne-renegades",
    });
    expect(extractNumericId(segment!)).toBe("781665469");
    expect(typeof extractNumericId(segment!)).toBe("string");
  });

  test("parses the representative nested event URL", () => {
    const parsed = parseLivePath(REFERENCE_EVENT_PATH);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.route.kind).toBe("live-event");
    if (parsed.route.kind !== "live-event") return;
    expect(parsed.route.sportSlug).toBe("cricket");
    expect(parsed.route.championship).toMatchObject({
      form: "id-slug",
      id: "1852063",
      displaySlug: "big-bash-league",
    });
    expect(parsed.route.event).toMatchObject({
      form: "id-slug",
      id: "781665469",
      displaySlug: "sydney-sixers-melbourne-renegades",
    });
  });

  test("parses landing, sport, championship, query and fragment forms", () => {
    expect(parseLivePath(LIVE_PREFIX)).toMatchObject({
      ok: true,
      route: { kind: "live-landing", locale: DEFAULT_LOCALE },
    });
    expect(parseLivePath(`${LIVE_PREFIX}/cricket`)).toMatchObject({
      ok: true,
      route: {
        kind: "live-single",
        locale: DEFAULT_LOCALE,
        segment: "cricket",
        sportSlugSyntax: true,
      },
    });
    expect(parseLivePath(`${LIVE_PREFIX}/table-tennis`)).toMatchObject({
      ok: true,
      route: { kind: "live-single", segment: "table-tennis" },
    });
    expect(
      parseLivePath(`${LIVE_PREFIX}/cricket/1852063-big-bash-league`),
    ).toMatchObject({
      ok: true,
      route: { kind: "live-championship", sportSlug: "cricket" },
    });
    expect(parseLivePath(`${REFERENCE_EVENT_PATH}?market=1#odds`)).toMatchObject({
      ok: true,
      route: { kind: "live-event", pathname: REFERENCE_EVENT_PATH },
    });
  });

  test("treats a wrong display slug as canonicalizable, not as a different entity", () => {
    const wrong = `${LIVE_PREFIX}/cricket/1852063-big-bash-league/781665469-wrong-slug`;
    const parsed = parseLivePath(wrong);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || parsed.route.kind !== "live-event") return;
    expect(parsed.route.event.id).toBe("781665469");
    expect(
      eventSlugNeedsCanonicalization(
        parsed.route.event.segment,
        MAIN_EVENT.displaySlug,
      ),
    ).toBe(true);
    expect(
      eventSlugNeedsCanonicalization(
        "781665469-sydney-sixers-melbourne-renegades",
        MAIN_EVENT.displaySlug,
      ),
    ).toBe(false);
  });

  test("accepts current legacy match identifiers without treating them as sport listings by existence", () => {
    expect(buildLegacyLiveMatchPath("ind-sl-odi-2")).toBe(
      `${LIVE_PREFIX}/ind-sl-odi-2`,
    );
    const parsed = parseLegacyLiveMatchPath(`${LIVE_PREFIX}/ind-sl-odi-2`);
    expect(parsed).toMatchObject({
      ok: true,
      route: {
        kind: "legacy-live-match",
        locale: DEFAULT_LOCALE,
        matchId: "ind-sl-odi-2",
      },
    });
    const single = parseLivePath(`${LIVE_PREFIX}/ind-sl-odi-2`);
    expect(single.ok).toBe(true);
    if (!single.ok || single.route.kind !== "live-single") return;
    expect(single.route.legacyMatchIdSyntax).toBe(true);
    expect(single.route.sportSlugSyntax).toBe(true);
  });

  test("rejects malformed input without rewriting it", () => {
    expect(parseLivePath("")).toEqual({ ok: false, reason: "empty-input" });
    expect(parseLivePath(`${LIVE_PREFIX}/`)).toMatchObject({
      ok: true,
      route: { kind: "live-landing" },
    });
    expect(parseLivePath(`${LIVE_PREFIX}//cricket`)).toEqual({
      ok: false,
      reason: "empty-segment",
    });
    expect(
      parseLivePath(`${LIVE_PREFIX}/cricket/1852063-big-bash-league/`),
    ).toMatchObject({
      ok: true,
      route: { kind: "live-championship" },
    });
    expect(
      parseLivePath(
        `${LIVE_PREFIX}/cricket/1852063-big-bash-league/781665469-sydney-sixers-melbourne-renegades/extra`,
      ),
    ).toEqual({ ok: false, reason: "unexpected-depth" });
    expect(parseLivePath(`${LIVE_PREFIX}/12ab-not-numeric`)).toEqual({
      ok: false,
      reason: "invalid-legacy-match-id",
    });
    expect(parseIdSlugSegment("12ab-sydney-sixers")).toBeNull();
    expect(composeIdSlugSegment("", "big-bash-league")).toBeNull();
    expect(composeIdSlugSegment("1852063", "")).toBeNull();
    expect(buildLiveSportPath("Cricket")).toBeNull();
    expect(buildLiveEventPath("cricket", { id: "" }, MAIN_EVENT)).toBeNull();
    expect(parseLivePath("/fr/live/cricket")).toEqual({
      ok: false,
      reason: "invalid-locale",
    });
    expect(isSupportedLocale("fr")).toBe(false);
    expect(parseLivePath(`${LIVE_PREFIX}/cricket/1852063-big%2Fbash`)).toEqual({
      ok: false,
      reason: "encoded-separator",
    });
    expect(parseLivePath(`${LIVE_PREFIX}/cricket/%E0%A4%A`)).toEqual({
      ok: false,
      reason: "invalid-encoding",
    });
    expect(
      parseLivePath(`${LIVE_PREFIX}/cricket/1852063-big-bash-league/not a slug`),
    ).toEqual({ ok: false, reason: "invalid-event-segment" });
  });

  test("resolves locale from the path and treats homepage as the default locale", () => {
    expect(resolveLocaleFromPathname("/")).toBe(DEFAULT_LOCALE);
    expect(resolveLocaleFromPathname(`${LIVE_PREFIX}/ind-sl-odi-2`)).toBe(
      DEFAULT_LOCALE,
    );
    expect(resolveLocaleFromPathname("/fr/live/ind-sl-odi-2")).toBe(
      DEFAULT_LOCALE,
    );
    expect(isLivePathname(`${LIVE_PREFIX}/ind-sl-odi-2`)).toBe(true);
    expect(isLivePathname("/")).toBe(false);
    expect(isLivePathname("/fr/live/ind-sl-odi-2")).toBe(false);
    expect(buildLocalePath(DEFAULT_LOCALE, "statistic")).toBe(
      `/${DEFAULT_LOCALE}/statistic`,
    );
  });

  test("does not treat a syntactic event id as proof of existence", () => {
    const parsed = parseLivePath(
      `${LIVE_PREFIX}/cricket/1852063-big-bash-league/1-unknown-event`,
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || parsed.route.kind !== "live-event") return;
    expect(parsed.route.event.id).toBe("1");
  });
});
