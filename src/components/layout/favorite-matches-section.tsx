"use client";

import { IconStar, IconStarFilled } from "@tabler/icons-react";
import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { FavoriteMatchesFeed, Locale } from "@/types/sportbook";

type FavoriteMatchesSectionProps = {
  locale: Locale;
  feed: FavoriteMatchesFeed;
  stacked?: boolean;
};

function StarIcon() {
  return <IconStar className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
}

function FavoriteHintStarIcon() {
  return <IconStarFilled className="inline h-3.5 w-3.5 align-[-2px] text-accent-cta" aria-hidden />;
}

const sublistItemClass = cn(
  "block w-full cursor-pointer rounded-sm border-0 bg-nav-toggle-bg",
  "p-2 px-3 text-left text-nav-toggle-text hover:bg-nav-control",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

export function FavoriteMatchesSection({
  locale,
  feed,
  stacked,
}: FavoriteMatchesSectionProps) {
  return (
    <LeftSidebarDeckSection
      locale={locale}
      region="left-sidebar-favorites"
      titleMessageKey="sidebar.normal.favoriteMatches"
      icon={<StarIcon />}
      stacked={stacked}
    >
      {feed.items.length > 0 ? (
        <ul className="flex flex-col gap-0.5 px-1 pb-1">
          {feed.items.map((item) => (
            <li key={item.id}>
              <button type="button" className={sublistItemClass}>
                <span className="block truncate text-xs font-medium">
                  {t(locale, item.homeNameKey)} — {t(locale, item.awayNameKey)}
                </span>
                {item.championshipKey ? (
                  <span className="block truncate text-2xs opacity-75">
                    {t(locale, item.championshipKey)}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 rounded-sm bg-sidebar-surface p-3 px-2 text-center text-xs leading-[1.35] text-nav-mid">
          {t(locale, "sidebar.normal.favoritesEmptyPress")}{" "}
          <FavoriteHintStarIcon />{" "}
          {t(locale, "sidebar.normal.favoritesEmptySuffix")}
        </p>
      )}
    </LeftSidebarDeckSection>
  );
}