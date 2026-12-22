import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import menuEn from "@/data/en/sports-menu.json";
import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from "@/lib/locale";
import type { SportMenuNode, SportsMenuFeed } from "@/types/sportbook";

const LIVE_MATCH_PATH = /^\/([^/]+)\/live\/([^/]+)\/?$/;

function collectMatchIds(nodes: SportMenuNode[], ids: Set<string>): void {
  for (const node of nodes) {
    const matches = node.matches ?? [];
    for (const match of matches) {
      ids.add(match.id);
    }
    if (node.children) {
      collectMatchIds(node.children, ids);
    }
  }
}

function collectKnownLiveMatchIds(menu: SportsMenuFeed): Set<string> {
  const ids = new Set<string>();
  collectMatchIds(menu.top, ids);
  collectMatchIds(menu.categoriesAz, ids);
  collectMatchIds(menu.play1x, ids);
  for (const section of menu.additionalSections) {
    collectMatchIds(section.items, ids);
  }
  return ids;
}

const KNOWN_LIVE_MATCH_IDS_BY_LOCALE: Record<Locale, Set<string>> = {
  [DEFAULT_LOCALE]: collectKnownLiveMatchIds(menuEn as SportsMenuFeed),
};

function rewriteUnknownLiveMatch(request: NextRequest) {
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = "/__sportbook-unknown-live-match";
  return NextResponse.rewrite(rewriteUrl);
}

/**
 * Unknown `/{locale}/live/[matchId]` values must keep the existing shell-free
 * not-found UI. Calling `notFound()` inside `(betting)` would wrap that UI
 * with SportbookShell, so unmatched ids and unsupported locales are rewritten
 * to a non-route path.
 */
export function proxy(request: NextRequest) {
  const matched = request.nextUrl.pathname.match(LIVE_MATCH_PATH);
  if (!matched) {
    return NextResponse.next();
  }

  const locale = decodeURIComponent(matched[1] ?? "");
  const matchId = decodeURIComponent(matched[2] ?? "");
  if (!isSupportedLocale(locale)) {
    return rewriteUnknownLiveMatch(request);
  }

  const knownIds = KNOWN_LIVE_MATCH_IDS_BY_LOCALE[locale];
  if (knownIds.has(matchId)) {
    return NextResponse.next();
  }

  return rewriteUnknownLiveMatch(request);
}

export const config = {
  matcher: ["/:locale/live/:matchId"],
};
