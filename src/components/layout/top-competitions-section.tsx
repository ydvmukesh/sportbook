"use client";

import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SidebarTopCompetitionItem, TopCompetitionsFeed } from "@/types/sportbook";
import Link from "next/link";

function competitionHref(item: SidebarTopCompetitionItem): string {
  return item.href ?? `#champ-${item.id}`;
}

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
  stacked?: boolean;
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

export function TopCompetitionsSection({
  locale,
  feed,
  stacked,
}: TopCompetitionsSectionProps) {
  return (
    <LeftSidebarDeckSection
      locale={locale}
      region="left-sidebar-top-competitions"
      titleMessageKey="sidebar.normal.topCompetitions"
      icon={<TrophyChampIcon />}
      stacked={stacked}
    >
      {feed.items.length > 0 ? (
        <div className="flex flex-col overflow-hidden rounded-sm bg-surface-main">
          <ul className="m-0 list-none divide-y divide-deck-match-border p-0">
            {feed.items.map((item) => {
              const isActive = item.active === true;
              const label = t(locale, item.nameKey);
              return (
                <li key={item.id}>
                  <Link
                    href={competitionHref(item)}
                    className={cn(
                      "flex w-full items-center gap-2 p-2 px-3 no-underline transition-colors",
                      "text-md font-medium text-text-primary",
                      "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-nav-mid",
                      isActive
                        ? "bg-deck-match-link-active"
                        : "hover:bg-deck-match-link-hover",
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span
                      className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-md leading-none"
                      aria-hidden
                    >
                      {COMPETITION_FLAG[item.countryCode] ?? item.countryCode.toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </LeftSidebarDeckSection>
  );
}