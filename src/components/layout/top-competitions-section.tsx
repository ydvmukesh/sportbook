"use client";

import { IconTrophy } from "@tabler/icons-react";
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
  return <IconTrophy className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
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