import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const TAB_KEYS = [
  { id: "matches", key: "matchDashboard.tabMatches" },
  { id: "recommended", key: "matchDashboard.tabRecommended" },
  { id: "upcoming", key: "matchDashboard.tabUpcoming" },
  { id: "p1", key: "matchDashboard.tabPeriod1" },
  { id: "p2", key: "matchDashboard.tabPeriod2" },
] as const;

const SPORT_KEYS = [
  "sports.football",
  "sports.basketball",
  "sports.esports",
  "sports.tennis",
  "sports.iceHockey",
  "sports.volleyball",
] as const;

/** P5.7 — reference dashboard filter bars above match listing (mock chrome). */
export function MatchDashboardToolbar({ locale }: { locale: Locale }) {
  return (
    <div data-sb="match-dashboard-toolbar">
      <div className="flex min-h-9 items-center gap-sb-2 bg-[#163a5e] px-sb-2 text-sb-text-on-nav">
        <nav
          className="flex items-center gap-1 text-sb-xs opacity-90"
          aria-label={t(locale, "matchDashboard.breadcrumbs")}
        >
          <span aria-hidden>⌂</span>
          <span className="opacity-60" aria-hidden>
            ›
          </span>
          <span aria-hidden>⚽</span>
        </nav>
        <div
          className="hidden min-w-0 flex-1 flex-wrap gap-sb-2 lg:flex"
          role="tablist"
          aria-label={t(locale, "matchDashboard.tabsLabel")}
        >
          {TAB_KEYS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === "matches"}
              className={cn(
                "cursor-default border-0 bg-transparent px-0 py-1.5 text-sb-xs text-sb-text-on-nav opacity-85",
                tab.id === "matches" &&
                  "border-b-2 border-sb-accent-cta font-sb-semibold opacity-100",
              )}
            >
              {t(locale, tab.key)}
            </button>
          ))}
        </div>
        <label className="hidden min-w-0 shrink-0 lg:block">
          <span className="sr-only">{t(locale, "matchDashboard.search")}</span>
          <input
            type="search"
            readOnly
            placeholder={t(locale, "matchDashboard.searchPlaceholder")}
            className="w-[140px] max-w-full rounded-sb-sm border-0 px-sb-2 py-1 text-sb-xs text-sb-text-primary"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-sb-2 bg-sb-nav-mid px-sb-2 py-1.5 text-sb-text-on-nav">
        <label className="flex items-center gap-sb-1 text-sb-2xs whitespace-nowrap">
          <input type="checkbox" disabled className="pointer-events-none absolute opacity-0" />
          <span
            className="h-3.5 w-7 rounded-sb-full bg-white/25"
            aria-hidden
          />
          <span>{t(locale, "matchDashboard.liveStreams")}</span>
        </label>
        <ul className="m-0 flex flex-1 flex-wrap gap-sb-2 p-0 list-none">
          {SPORT_KEYS.map((key, index) => (
            <li key={key}>
              <button
                type="button"
                className={cn(
                  "cursor-default border-0 bg-transparent px-1 py-0.5 text-sb-2xs opacity-85",
                  index === 0 && "font-sb-semibold underline opacity-100 underline-offset-[3px]",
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