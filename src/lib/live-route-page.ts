import { isSupportedLocale, type Locale } from "@/lib/locale";
import {
  parseLegacyLiveMatchPath,
  parseLivePath,
  type LiveRouteMatch,
} from "@/lib/sports-route";

export type LiveRoutePageKind =
  | "legacy-match"
  | "live-landing"
  | "live-sport-listing"
  | "live-championship-listing"
  | "live-event-detail"
  | "invalid";

export type LiveRoutePageResolution =
  | {
      kind: "legacy-match";
      locale: Locale;
      matchId: string;
    }
  | {
      kind: Exclude<LiveRoutePageKind, "legacy-match" | "invalid">;
      locale: Locale;
      route: LiveRouteMatch;
    }
  | { kind: "invalid" };

export function buildLivePathname(
  locale: string,
  segments: string[] | undefined,
): string {
  if (!segments?.length) {
    return `/${locale}/live`;
  }
  return `/${[locale, "live", ...segments].join("/")}`;
}

/**
 * Classify `/{locale}/live/...` for the App Router catch-all page.
 * Listing depths are syntactic-only stubs until product UI ships.
 */
export function resolveLiveRoutePage(
  locale: string,
  segments: string[] | undefined,
): LiveRoutePageResolution {
  if (!isSupportedLocale(locale)) {
    return { kind: "invalid" };
  }

  const pathname = buildLivePathname(locale, segments);
  const legacy = parseLegacyLiveMatchPath(pathname);
  if (legacy.ok && legacy.route.kind === "legacy-live-match") {
    return {
      kind: "legacy-match",
      locale,
      matchId: legacy.route.matchId,
    };
  }

  const parsed = parseLivePath(pathname);
  if (!parsed.ok) {
    return { kind: "invalid" };
  }

  switch (parsed.route.kind) {
    case "live-landing":
      return {
        kind: "live-landing",
        locale,
        route: parsed.route,
      };
    case "live-single":
      if (parsed.route.sportSlugSyntax) {
        return {
          kind: "live-sport-listing",
          locale,
          route: parsed.route,
        };
      }
      return { kind: "invalid" };
    case "live-championship":
      return {
        kind: "live-championship-listing",
        locale,
        route: parsed.route,
      };
    case "live-event":
      return {
        kind: "live-event-detail",
        locale,
        route: parsed.route,
      };
    default:
      return { kind: "invalid" };
  }
}