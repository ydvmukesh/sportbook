"use client";

import { IconAward, IconStar, IconStarFilled, IconThumbUp, IconTrophy } from "@tabler/icons-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { SidebarDeckMatchCard } from "@/components/layout/sidebar-deck-match-card";
import { SbCarouselStepper } from "@/components/ui/sb-carousel-stepper";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  FavoriteMatchesFeed,
  Locale,
  RecommendedFeed,
  TopCompetitionsFeed,
  TopGamesFeed,
} from "@/types/sportbook";

type LeftSidebarDeckProps = {
  locale: Locale;
  favoriteMatches: FavoriteMatchesFeed;
  recommended: RecommendedFeed;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
};

const COMPETITION_FLAG: Record<string, string> = {
  eu: "🇪🇺",
  gb: "🇬🇧",
  de: "🇩🇪",
  es: "🇪🇸",
  it: "🇮🇹",
  fr: "🇫🇷",
  us: "🇺🇸",
};

const sublistItemClass = cn(
  "block w-full cursor-pointer rounded-sm border-0 bg-nav-toggle-bg",
  "p-2 px-3 text-left text-nav-toggle-text hover:bg-nav-control",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

/** Consolidated left-sidebar accordion deck (Favorites, Recommended, Top competitions, Top Games). */
export function LeftSidebarDeck({
  locale,
  favoriteMatches,
  recommended,
  topCompetitions,
  topGames,
}: LeftSidebarDeckProps) {
  const slideCount = topGames.slides.length;
  const [slideIndex, setSlideIndex] = useState(0);
  const safeIndex = slideCount === 0 ? 0 : Math.min(slideIndex, slideCount - 1);
  const slide = topGames.slides[safeIndex];

  const goPrev = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goNext = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i + 1) % slideCount);
  }, [slideCount]);

  return (
    <div
      className="flex flex-col divide-y divide-nav-chrome-fg/15 overflow-hidden rounded-lg bg-sidebar-deck-row shadow-[var(--shadow-deck-elevated)]"
      data-region="left-sidebar-deck-stack"
    >
      <LeftSidebarDeckSection
        locale={locale}
        region="left-sidebar-favorites"
        titleMessageKey="sidebar.normal.favoriteMatches"
        icon={<IconStar className="size-4.5 shrink-0" stroke={1.75} aria-hidden />}
        stacked
      >
        {favoriteMatches.items.length > 0 ? (
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {favoriteMatches.items.map((item) => (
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
            <IconStarFilled
              className="inline h-3.5 w-3.5 align-[-0.125rem] text-accent-cta"
              aria-hidden
            />{" "}
            {t(locale, "sidebar.normal.favoritesEmptySuffix")}
          </p>
        )}
      </LeftSidebarDeckSection>

      <LeftSidebarDeckSection
        locale={locale}
        region="left-sidebar-recommended"
        titleMessageKey="sidebar.normal.recommended"
        icon={<IconThumbUp className="size-4.5 shrink-0" stroke={1.75} aria-hidden />}
        stacked
      >
        {recommended.items.length > 0 ? (
          <div className="flex flex-col overflow-hidden rounded-sm bg-surface-main">
            <ul className="m-0 list-none divide-y divide-deck-match-border p-0">
              {recommended.items.map((item) => (
                <li key={item.id}>
                  <SidebarDeckMatchCard locale={locale} match={item} />
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={cn(
                "w-full cursor-pointer border-0 border-t border-deck-match-border bg-sidebar-row-hover",
                "p-2 px-3 text-xs font-medium text-nav-mid hover:bg-sidebar-row-active",
                "focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-text-primary",
              )}
            >
              {t(locale, "sidebar.normal.recommendedShowAll")}
            </button>
          </div>
        ) : null}
      </LeftSidebarDeckSection>

      <LeftSidebarDeckSection
        locale={locale}
        region="left-sidebar-top-competitions"
        titleMessageKey="sidebar.normal.topCompetitions"
        icon={<IconTrophy className="size-4.5 shrink-0" stroke={1.75} aria-hidden />}
        stacked
      >
        {topCompetitions.items.length > 0 ? (
          <div className="flex flex-col overflow-hidden rounded-sm bg-sidebar-row-active">
            <ul className="m-0 list-none divide-y divide-deck-match-border p-0">
              {topCompetitions.items.map((item) => {
                const isActive = item.active === true;
                const label = t(locale, item.nameKey);
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href ?? `#champ-${item.id}`}
                      className={cn(
                        "flex w-full items-center gap-2 p-2 px-3 no-underline transition-colors",
                        "text-md font-normal text-text-primary",
                        "focus-visible:outline-2 focus-visible:outline-offset-[-0.125rem] focus-visible:outline-nav-mid",
                        isActive
                          ? "bg-deck-match-link-active"
                          : "hover:bg-sidebar-subrow-hover",
                      )}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span
                        className="flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center text-md leading-none"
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

      <LeftSidebarDeckSection
        locale={locale}
        region="left-sidebar-top-games"
        titleMessageKey="sidebar.normal.topGames"
        icon={<IconAward className="size-4.5 shrink-0" stroke={1.75} aria-hidden />}
        trailing={
          <SbCarouselStepper
            locale={locale}
            current={safeIndex + 1}
            total={slideCount}
            onPrev={goPrev}
            onNext={goNext}
            variant="onNav"
            prevTooltipAlign="end"
            className="px-1"
            data-region="left-sidebar-top-games-stepper"
          />
        }
        defaultExpanded
        stacked
      >
        {slide ? (
          <div
            key={slide.id}
            className={cn(
              "flex flex-col overflow-hidden rounded-b-lg bg-surface-main text-text-primary",
              "animate-[sb-top-games-slide-fade_220ms_ease-out_both]",
            )}
          >
            <SidebarDeckMatchCard locale={locale} match={slide} />
          </div>
        ) : null}
      </LeftSidebarDeckSection>
    </div>
  );
}
