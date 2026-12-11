"use client";

import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, TopCompetitionsFeed } from "@/types/sportbook";

const COMPETITION_FLAG: Record<string, string> = {
  eu: "🇪🇺",
  gb: "🇬🇧",
  de: "🇩🇪",
  es: "🇪🇸",
  it: "🇮🇹",
  fr: "🇫🇷",
  us: "🇺🇸",
};

type TopCompetitionsSectionProps = {
  locale: Locale;
  feed: TopCompetitionsFeed;
};

function TrophyChampIcon() {
  return (
    <svg
      viewBox="0 0 576 512"
      className="h-4 w-4 shrink-0"
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M552 64H448V24c0-13-11-24-24-24H152c-13 0-24 11-24 24v40H24C11 64 0 75 0 88v56c0 36 23 72 62 101 31 22 70 37 110 41 31 53 68 74 68 74v72h-48c-35 0-64 21-64 56v12c0 7 5 12 12 12h296c7 0 12-5 12-12v-12c0-35-29-56-64-56h-48v-72s37-21 68-74c40-4 79-19 110-41 39-29 62-65 62-101V88c0-13-11-24-24-24zM99 193c-24-18-35-37-35-49v-16h64c1 33 6 61 13 86-15-5-29-12-42-21zm413-49c0 16-18 36-35 49-13 9-27 16-42 21 7-25 12-53 13-86h64v16z"
      />
    </svg>
  );
}

const competitionItemClass = cn(
  "flex w-full cursor-pointer items-center gap-sb-2 rounded-sb-sm border-0 bg-sb-nav-toggle-bg",
  "p-sb-2 px-sb-3 text-left text-sb-nav-toggle-text hover:bg-sb-nav-control",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-text-on-nav",
);

export function TopCompetitionsSection({
  locale,
  feed,
}: TopCompetitionsSectionProps) {
  return (
    <LeftSidebarDeckSection
      locale={locale}
      region="left-sidebar-top-competitions"
      titleMessageKey="sidebar.topCompetitions"
      icon={<TrophyChampIcon />}
    >
      {feed.items.length > 0 ? (
        <ul className="flex flex-col gap-0.5 px-sb-1 pb-sb-1">
          {feed.items.map((item) => (
            <li key={item.id}>
              <button type="button" className={competitionItemClass}>
                <span
                  className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-sm leading-none"
                  aria-hidden
                >
                  {COMPETITION_FLAG[item.countryCode] ?? item.countryCode.toUpperCase()}
                </span>
                <span className="truncate text-sb-xs font-medium">
                  {t(locale, item.nameKey)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </LeftSidebarDeckSection>
  );
}