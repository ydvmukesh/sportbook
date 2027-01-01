import { buildLocalePath } from "@/lib/locale";
import type { StatisticRouteState } from "@/types/statistic";
import type { Locale } from "@/types/sportbook";

const DATE_RE = /^(\d{2})\.(\d{2})\.(\d{4})$/;
const SLUG_RE = /^[a-z0-9-]+$/;
const ID_RE = /^[a-zA-Z0-9_-]+$/;

export const DEFAULT_STATISTIC_DATE = "30.12.2026";

export function parseStatisticDateParam(value: string): Date | undefined {
  const m = DATE_RE.exec(value.trim());
  if (!m) return undefined;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const d = new Date(year, month - 1, day);
  if (
    Number.isNaN(d.getTime()) ||
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return undefined;
  }
  return d;
}

export function formatStatisticDateParam(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

export function parseStatisticRoute(
  segments?: string[],
): StatisticRouteState | null {
  if (!segments || segments.length === 0) {
    return { mode: "overview", date: DEFAULT_STATISTIC_DATE };
  }

  if (segments.length === 1) {
    const [seg0] = segments;
    if (parseStatisticDateParam(seg0)) {
      return { mode: "date", date: seg0 };
    }
    return null;
  }

  if (segments.length === 2) {
    const [sportSlug, date] = segments;
    if (SLUG_RE.test(sportSlug) && parseStatisticDateParam(date)) {
      return { mode: "sport-date", sportSlug, date };
    }
    return null;
  }

  if (segments.length === 3) {
    const [kind, sportSlug, id] = segments;
    if (!SLUG_RE.test(sportSlug) || !ID_RE.test(id)) {
      return null;
    }
    if (kind === "tournament") {
      return { mode: "tournament", sportSlug, tournamentId: id };
    }
    if (kind === "rating") {
      return { mode: "rating", sportSlug, ratingId: id };
    }
    if (kind === "game") {
      return { mode: "game", sportSlug, gameId: id, tab: "main" };
    }
    if (kind === "team") {
      return { mode: "team", sportSlug, teamId: id };
    }
  }

  if (segments.length === 4) {
    const [kind, sportSlug, id, tab] = segments;
    if (
      kind === "tournament" &&
      SLUG_RE.test(sportSlug) &&
      ID_RE.test(id) &&
      ID_RE.test(tab)
    ) {
      return {
        mode: "tournament",
        sportSlug,
        tournamentId: id,
        seasonId: tab,
      };
    }
    if (
      kind === "game" &&
      SLUG_RE.test(sportSlug) &&
      ID_RE.test(id) &&
      SLUG_RE.test(tab)
    ) {
      return { mode: "game", sportSlug, gameId: id, tab };
    }
  }

  return null;
}

export function buildStatisticPath(locale: Locale): string {
  return buildLocalePath(locale, "statistic");
}

export function buildStatisticDatePath(locale: Locale, date: string): string {
  return buildLocalePath(locale, `statistic/${date}`);
}

export function buildStatisticSportDatePath(
  locale: Locale,
  sportSlug: string,
  date: string,
): string {
  return buildLocalePath(locale, `statistic/${sportSlug}/${date}`);
}

export function buildStatisticTournamentPath(
  locale: Locale,
  sportSlug: string,
  tournamentId: string,
  seasonId?: string,
): string {
  const base = `statistic/tournament/${sportSlug}/${tournamentId}`;
  return buildLocalePath(locale, seasonId ? `${base}/${seasonId}` : base);
}

export function buildStatisticRatingPath(
  locale: Locale,
  sportSlug: string,
  ratingId: string,
): string {
  return buildLocalePath(locale, `statistic/rating/${sportSlug}/${ratingId}`);
}

export function buildStatisticGamePath(
  locale: Locale,
  sportSlug: string,
  gameId: string,
  tab = "main",
): string {
  return buildLocalePath(
    locale,
    `statistic/game/${sportSlug}/${gameId}/${tab}`,
  );
}

export function buildStatisticTeamPath(
  locale: Locale,
  sportSlug: string,
  teamId: string,
): string {
  return buildLocalePath(locale, `statistic/team/${sportSlug}/${teamId}`);
}
