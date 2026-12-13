import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const TAB_KEYS = [
  { id: "matches", key: "matchDashboard.normal.tabMatches" },
  { id: "recommended", key: "matchDashboard.normal.tabRecommended" },
  { id: "upcoming", key: "matchDashboard.normal.tabUpcoming" },
  { id: "p1", key: "matchDashboard.normal.tabPeriod1" },
  { id: "p2", key: "matchDashboard.normal.tabPeriod2" },
] as const;

const SPORT_KEYS = [
  "sports.normal.football",
  "sports.normal.basketball",
  "sports.normal.esports",
  "sports.normal.tennis",
  "sports.normal.iceHockey",
  "sports.normal.volleyball",
] as const;

/** P5.7 — reference dashboard filter bars above match listing (mock chrome). */
export function MatchDashboardToolbar({ locale }: { locale: Locale }) {
  return (
    <div data-ui="match-dashboard-toolbar">
      <div className="flex min-h-9 items-center gap-2 bg-express-toolbar px-2 text-text-on-nav">
        <nav
          className="flex items-center gap-1 text-xs opacity-90"
          aria-label={t(locale, "matchDashboard.normal.breadcrumbs")}
        >
          <span aria-hidden>⌂</span>
          <span className="opacity-60" aria-hidden>
            ›
          </span>
          <span aria-hidden>⚽</span>
        </nav>
        <div
          className="hidden min-w-0 flex-1 flex-wrap gap-2 lg:flex"
          role="tablist"
          aria-label={t(locale, "matchDashboard.normal.tabsLabel")}
        >
          {TAB_KEYS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === "matches"}
              className={cn(
                "cursor-default border-0 bg-transparent px-0 py-1.5 text-xs text-text-on-nav opacity-85",
                tab.id === "matches" &&
                  "border-b-2 border-accent-cta font-semibold opacity-100",
              )}
            >
              {t(locale, tab.key)}
            </button>
          ))}
        </div>
        <label className="hidden min-w-0 shrink-0 lg:block">
          <span className="sr-only">{t(locale, "matchDashboard.normal.search")}</span>
          <input
            type="search"
            readOnly
            placeholder={t(locale, "matchDashboard.normal.searchPlaceholder")}
            className="w-[140px] max-w-full rounded-sm border-0 px-2 py-1 text-xs text-text-primary"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2 bg-nav-mid px-2 py-1.5 text-text-on-nav">
        <label className="flex items-center gap-1 text-2xs whitespace-nowrap">
          <input type="checkbox" disabled className="pointer-events-none absolute opacity-0" />
          <span
            className="h-3.5 w-7 rounded-full bg-white/25"
            aria-hidden
          />
          <span>{t(locale, "matchDashboard.normal.liveStreams")}</span>
        </label>
        <ul className="m-0 flex flex-1 flex-wrap gap-2 p-0 list-none">
          {SPORT_KEYS.map((key, index) => (
            <li key={key}>
              <button
                type="button"
                className={cn(
                  "cursor-default border-0 bg-transparent px-1 py-0.5 text-2xs opacity-85",
                  index === 0 && "font-semibold underline opacity-100 underline-offset-[3px]",
                )}
                aria-pressed={index === 0}
              >
                {t(locale, key)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}