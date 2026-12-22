/**
 * Pure live-route URL construction and syntactic parsing.
 * Independent of React, mock JSON, and backend DTOs.
 * Existence checks belong in repository/service resolvers, not here.
 */

import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  type Locale,
} from "@/lib/locale";

export const LIVE_FEED_SEGMENT = "live";

const SPORT_SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const DISPLAY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NUMERIC_ID_PATTERN = /^[0-9]+$/;
const LEGACY_MATCH_ID_PATTERN = /^[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*$/;
const ID_SLUG_PATTERN = /^([0-9]+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/;

export type LiveRouteParseError =
  | "empty-input"
  | "invalid-locale"
  | "missing-live-segment"
  | "empty-segment"
  | "invalid-encoding"
  | "encoded-separator"
  | "invalid-sport-slug"
  | "invalid-championship-segment"
  | "invalid-event-segment"
  | "unexpected-depth"
  | "invalid-legacy-match-id";

export type IdSlugParts = {
  id: string;
  displaySlug: string;
};

export type ParsedChampionshipSegment =
  | { form: "id-slug"; id: string; displaySlug: string; segment: string }
  | { form: "opaque-id"; id: string; displaySlug: null; segment: string };

export type ParsedEventSegment =
  | { form: "id-slug"; id: string; displaySlug: string; segment: string }
  | { form: "legacy-id"; id: string; displaySlug: null; segment: string };

export type LiveRouteMatch =
  | { kind: "live-landing"; locale: Locale; pathname: string }
  | {
      kind: "live-single";
      locale: Locale;
      pathname: string;
      segment: string;
      sportSlugSyntax: boolean;
      legacyMatchIdSyntax: boolean;
      idSlug: IdSlugParts | null;
    }
  | {
      kind: "live-championship";
      locale: Locale;
      pathname: string;
      sportSlug: string;
      championship: ParsedChampionshipSegment;
    }
  | {
      kind: "live-event";
      locale: Locale;
      pathname: string;
      sportSlug: string;
      championship: ParsedChampionshipSegment;
      event: ParsedEventSegment;
    }
  | {
      kind: "legacy-live-match";
      locale: Locale;
      pathname: string;
      matchId: string;
    };

export type LiveRouteParseResult =
  | { ok: true; route: LiveRouteMatch }
  | { ok: false; reason: LiveRouteParseError };

export type ChampionshipRouteIdentity = {
  id: string;
  displaySlug?: string;
  /** Existing combined segment (`Championship.slug`) when already composed. */
  slug?: string;
};

export type EventRouteIdentity = {
  id: string;
  displaySlug?: string;
  slug?: string;
};

function fail(reason: LiveRouteParseError): LiveRouteParseResult {
  return { ok: false, reason };
}

export function isNumericEntityId(value: string): boolean {
  return NUMERIC_ID_PATTERN.test(value);
}

export function isSportSlug(value: string): boolean {
  return SPORT_SLUG_PATTERN.test(value);
}

export function isDisplaySlug(value: string): boolean {
  return DISPLAY_SLUG_PATTERN.test(value);
}

export function isLegacyLiveMatchId(value: string): boolean {
  return LEGACY_MATCH_ID_PATTERN.test(value) && !ID_SLUG_PATTERN.test(value);
}

/** Compose `{id}-{displaySlug}` without converting numeric ids to numbers. */
export function composeIdSlugSegment(
  id: string,
  displaySlug: string,
): string | null {
  if (!id || !displaySlug) return null;
  if (id.includes("/") || displaySlug.includes("/")) return null;
  if (!isDisplaySlug(displaySlug)) return null;
  if (isNumericEntityId(id)) {
    return `${id}-${displaySlug}`;
  }
  return null;
}

/**
 * Split a `{numericId}-{displaySlug}` segment.
 * Non-numeric prefixes are not treated as id-slug pairs.
 */
export function parseIdSlugSegment(segment: string): IdSlugParts | null {
  const matched = segment.match(ID_SLUG_PATTERN);
  if (!matched) return null;
  return { id: matched[1], displaySlug: matched[2] };
}

/** Leading numeric identifier only; does not prove the entity exists. */
export function extractNumericId(segment: string): string | null {
  const parts = parseIdSlugSegment(segment);
  if (parts) return parts.id;
  if (isNumericEntityId(segment)) return segment;
  return null;
}

export function championshipSegmentNeedsCanonicalization(
  segment: string,
  canonicalDisplaySlug: string,
): boolean {
  const parsed = parseIdSlugSegment(segment);
  if (!parsed) return false;
  return parsed.displaySlug !== canonicalDisplaySlug;
}

export function eventSlugNeedsCanonicalization(
  segment: string,
  canonicalDisplaySlug: string,
): boolean {
  return championshipSegmentNeedsCanonicalization(segment, canonicalDisplaySlug);
}

function resolveChampionshipSegment(
  identity: ChampionshipRouteIdentity,
): string | null {
  if (identity.slug) {
    const parsed = parseChampionshipSegment(identity.slug);
    return parsed ? parsed.segment : null;
  }
  if (identity.displaySlug) {
    return composeIdSlugSegment(identity.id, identity.displaySlug);
  }
  return parseChampionshipSegment(identity.id)?.segment ?? null;
}

function resolveEventSegment(identity: EventRouteIdentity): string | null {
  if (identity.slug) {
    const parsed = parseEventSegment(identity.slug);
    return parsed ? parsed.segment : null;
  }
  if (identity.displaySlug) {
    const composed = composeIdSlugSegment(identity.id, identity.displaySlug);
    if (composed) return composed;
  }
  return parseEventSegment(identity.id)?.segment ?? null;
}

export function parseChampionshipSegment(
  segment: string,
): ParsedChampionshipSegment | null {
  if (!segment) return null;
  const idSlug = parseIdSlugSegment(segment);
  if (idSlug) {
    return {
      form: "id-slug",
      id: idSlug.id,
      displaySlug: idSlug.displaySlug,
      segment,
    };
  }
  if (isLegacyLiveMatchId(segment) || isSportSlug(segment)) {
    return { form: "opaque-id", id: segment, displaySlug: null, segment };
  }
  return null;
}

export function parseEventSegment(segment: string): ParsedEventSegment | null {
  if (!segment) return null;
  const idSlug = parseIdSlugSegment(segment);
  if (idSlug) {
    return {
      form: "id-slug",
      id: idSlug.id,
      displaySlug: idSlug.displaySlug,
      segment,
    };
  }
  if (isLegacyLiveMatchId(segment)) {
    return { form: "legacy-id", id: segment, displaySlug: null, segment };
  }
  return null;
}

function livePrefix(locale: Locale): string | null {
  if (!isSupportedLocale(locale)) return null;
  return `/${locale}/${LIVE_FEED_SEGMENT}`;
}

export function buildLiveLandingPath(
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  return livePrefix(locale);
}

export function buildLiveSportPath(
  sportSlug: string,
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  const prefix = livePrefix(locale);
  if (!prefix || !isSportSlug(sportSlug)) return null;
  return `${prefix}/${sportSlug}`;
}

export function buildLiveChampionshipPath(
  sportSlug: string,
  championship: ChampionshipRouteIdentity,
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  const sportPath = buildLiveSportPath(sportSlug, locale);
  const champSegment = resolveChampionshipSegment(championship);
  if (!sportPath || !champSegment) return null;
  return `${sportPath}/${champSegment}`;
}

export function buildLiveEventPath(
  sportSlug: string,
  championship: ChampionshipRouteIdentity,
  event: EventRouteIdentity,
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  const champPath = buildLiveChampionshipPath(sportSlug, championship, locale);
  const eventSegment = resolveEventSegment(event);
  if (!champPath || !eventSegment) return null;
  return `${champPath}/${eventSegment}`;
}

/** Current public live-match URL: `/{locale}/live/{matchId}`. */
export function buildLegacyLiveMatchPath(
  matchId: string,
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  const prefix = livePrefix(locale);
  if (!prefix || !isLegacyLiveMatchId(matchId)) return null;
  return `${prefix}/${matchId}`;
}

function stripQueryAndHash(input: string): string {
  const hashIndex = input.indexOf("#");
  const withoutHash = hashIndex === -1 ? input : input.slice(0, hashIndex);
  const queryIndex = withoutHash.indexOf("?");
  return queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
}

function decodePathSegment(
  raw: string,
): { ok: true; segment: string } | { ok: false; reason: LiveRouteParseError } {
  if (!raw) return { ok: false, reason: "empty-segment" };
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return { ok: false, reason: "invalid-encoding" };
  }
  if (!decoded) return { ok: false, reason: "empty-segment" };
  if (decoded.includes("/")) return { ok: false, reason: "encoded-separator" };
  return { ok: true, segment: decoded };
}

function splitPathname(
  pathname: string,
): { ok: true; segments: string[] } | { ok: false; reason: LiveRouteParseError } {
  if (!pathname.startsWith("/")) {
    return { ok: false, reason: "missing-live-segment" };
  }
  const rawSegments = pathname.split("/");
  if (rawSegments[0] !== "") {
    return { ok: false, reason: "missing-live-segment" };
  }
  const decoded: string[] = [];
  for (let i = 1; i < rawSegments.length; i += 1) {
    const raw = rawSegments[i];
    if (raw === "" && i === rawSegments.length - 1) {
      continue;
    }
    const segment = decodePathSegment(raw);
    if (!segment.ok) return segment;
    decoded.push(segment.segment);
  }
  return { ok: true, segments: decoded };
}

/**
 * Parse a live URL or path. Query strings and fragments are ignored.
 * A syntactically valid id does not prove the entity exists.
 */
export function parseLivePath(input: string): LiveRouteParseResult {
  if (!input) return fail("empty-input");

  const pathname = stripQueryAndHash(input.trim());
  if (!pathname) return fail("empty-input");

  const split = splitPathname(pathname);
  if (!split.ok) return fail(split.reason);

  const { segments } = split;
  if (segments.length < 2) return fail("missing-live-segment");
  if (!isSupportedLocale(segments[0])) return fail("invalid-locale");
  if (segments[1] !== LIVE_FEED_SEGMENT) return fail("missing-live-segment");

  const locale: Locale = segments[0];
  const rest = segments.slice(2);
  const normalizedPath = `/${segments.join("/")}`;

  if (rest.length === 0) {
    return {
      ok: true,
      route: { kind: "live-landing", locale, pathname: normalizedPath },
    };
  }

  if (rest.length === 1) {
    const segment = rest[0];
    const idSlug = parseIdSlugSegment(segment);
    const sportSlugSyntax = isSportSlug(segment);
    const legacyMatchIdSyntax = isLegacyLiveMatchId(segment);
    if (!idSlug && !sportSlugSyntax && !legacyMatchIdSyntax) {
      return fail("invalid-legacy-match-id");
    }
    return {
      ok: true,
      route: {
        kind: "live-single",
        locale,
        pathname: normalizedPath,
        segment,
        sportSlugSyntax,
        legacyMatchIdSyntax,
        idSlug,
      },
    };
  }

  if (rest.length === 2 || rest.length === 3) {
    const sportSlug = rest[0];
    if (!isSportSlug(sportSlug)) return fail("invalid-sport-slug");
    const championship = parseChampionshipSegment(rest[1]);
    if (!championship) return fail("invalid-championship-segment");

    if (rest.length === 2) {
      return {
        ok: true,
        route: {
          kind: "live-championship",
          locale,
          pathname: normalizedPath,
          sportSlug,
          championship,
        },
      };
    }

    const event = parseEventSegment(rest[2]);
    if (!event) return fail("invalid-event-segment");
    return {
      ok: true,
      route: {
        kind: "live-event",
        locale,
        pathname: normalizedPath,
        sportSlug,
        championship,
        event,
      },
    };
  }

  return fail("unexpected-depth");
}

/** Locale from the first path segment, or the default locale on `/`. */
export function resolveLocaleFromPathname(pathname: string): Locale {
  const first = pathname.split("/").filter(Boolean)[0] ?? "";
  return isSupportedLocale(first) ? first : DEFAULT_LOCALE;
}

export function isLivePathname(pathname: string): boolean {
  return parseLivePath(pathname).ok;
}

/**
 * Classify the current public `/{locale}/live/{matchId}` shape.
 * Nested sport/champ/event paths are not legacy matches.
 */
export function parseLegacyLiveMatchPath(input: string): LiveRouteParseResult {
  const parsed = parseLivePath(input);
  if (!parsed.ok) return parsed;
  if (parsed.route.kind !== "live-single") {
    return fail("unexpected-depth");
  }
  if (!parsed.route.legacyMatchIdSyntax) {
    return fail("invalid-legacy-match-id");
  }
  return {
    ok: true,
    route: {
      kind: "legacy-live-match",
      locale: parsed.route.locale,
      pathname: parsed.route.pathname,
      matchId: parsed.route.segment,
    },
  };
}
