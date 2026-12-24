import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import menuEn from "@/data/en/sports-menu.json";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";
import { collectSportMenuMatchIds } from "@/lib/sports-menu-tree";
import { parseLegacyLiveMatchPath } from "@/lib/sports-route";
import type { SportsMenuFeed } from "@/types/sportbook";

function collectSportIds(menu: SportsMenuFeed): Set<string> {
  return new Set(
    [
      ...menu.top,
      ...menu.categoriesAz,
      ...menu.play1x,
      ...menu.additionalSections.flatMap((section) => section.items),
    ].map((node) => node.id),
  );
}

const KNOWN_LIVE_MATCH_IDS_BY_LOCALE: Record<Locale, Set<string>> = {
  [DEFAULT_LOCALE]: collectSportMenuMatchIds(menuEn as SportsMenuFeed),
};

const KNOWN_LIVE_SPORT_IDS_BY_LOCALE: Record<Locale, Set<string>> = {
  [DEFAULT_LOCALE]: collectSportIds(menuEn as SportsMenuFeed),
};

function rewriteUnknownLiveMatch(request: NextRequest) {
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = "/__sportbook-unknown-live-match";
  return NextResponse.rewrite(rewriteUrl);
}

/**
 * Unknown legacy `/{locale}/live/{matchId}` values must keep the shell-free
 * not-found UI. Sport/championship/event nested paths bypass this guard.
 */
export function proxy(request: NextRequest) {
  const parsed = parseLegacyLiveMatchPath(request.nextUrl.pathname);
  if (!parsed.ok) {
    return NextResponse.next();
  }

  if (parsed.route.kind !== "legacy-live-match") {
    return NextResponse.next();
  }
  const { locale, matchId } = parsed.route;
  const knownIds = KNOWN_LIVE_MATCH_IDS_BY_LOCALE[locale];
  const knownSports = KNOWN_LIVE_SPORT_IDS_BY_LOCALE[locale];
  if (knownIds?.has(matchId) || knownSports?.has(matchId)) {
    return NextResponse.next();
  }

  return rewriteUnknownLiveMatch(request);
}

/**
 * Must be a static string (or static array of strings) — Next.js cannot read
 * `SUPPORTED_LOCALES.map(...)` at build time. Locale allowlist is enforced in
 * `proxy()` via `parseLegacyLiveMatchPath` / route parsers, not via matcher.
 */
export const config = {
  matcher: ["/:locale/live/:path*"],
};