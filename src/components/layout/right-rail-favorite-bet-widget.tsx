"use client";

import { IconChevronLeft, IconChevronRight, IconTrophy } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import Link from "next/link";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, RightRailFavoriteBetsFeed } from "@/types/sportbook";
import { useCallback, useState } from "react";

type RightRailFavoriteBetWidgetProps = {
  locale: Locale;
  feed: RightRailFavoriteBetsFeed;
  /** Inside bet slip empty state — tighter chrome, no outer card. */
  embedded?: boolean;
};

/** P4.5 — reference “Bet on the favorite!” coupon carousel (mock). */
export function RightRailFavoriteBetWidget({
  locale,
  feed,
  embedded = false,
}: RightRailFavoriteBetWidgetProps) {
  const { addSelection } = useBetSlip();
  const slideCount = feed.slides.length;
  const [slideIndex, setSlideIndex] = useState(0);
  const safeIndex = slideCount === 0 ? 0 : Math.min(slideIndex, slideCount - 1);
  const slide = feed.slides[safeIndex];

  const atStart = safeIndex <= 0;
  const atEnd = safeIndex >= slideCount - 1;

  const goPrev = useCallback(() => {
    setSlideIndex((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => Math.min(slideCount - 1, i + 1));
  }, [slideCount]);

  if (!slide) return null;

  function handleAddToBetSlip() {
    addSelection({
      id: `rr-fav-${slide.id}-${slide.outcomeLabelKey}`,
      eventId: slide.eventId,
      homeNameKey: slide.homeNameKey,
      awayNameKey: slide.awayNameKey,
      outcomeLabelKey: slide.outcomeLabelKey,
      odds: slide.odds,
    });
  }

  return (
    <section
      data-region="right-rail-favorite-bet"
      aria-labelledby="sb-favorite-bet-heading"
      className={cn(
        "shrink-0 rounded-md bg-surface-main",
        embedded ? "p-2.5" : "p-2",
      )}
    >
      <header
        className={cn(
          "flex items-center justify-between gap-2",
          embedded ? "mb-2" : "mb-2",
        )}
      >
        <div className="flex min-w-0 items-center gap-1">
          <IconTrophy className="size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
          <h3
            id="sb-favorite-bet-heading"
            className="m-0 text-sm font-semibold text-nav-mid"
          >
            {t(locale, "rightRail.normal.favoriteBet.title")}
          </h3>
        </div>
        {slideCount > 1 ? (
          <div
            className={cn(
              "flex shrink-0 items-center gap-0.5 p-0.5",
              embedded ? "bg-transparent" : "rounded-sm bg-surface-panel px-1",
            )}
          >
            <SbTooltip content={t(locale, "common.normal.previous")} side="top">
              <span className="inline-flex">
                <button
                  type="button"
                  disabled={atStart}
                  className={cn(
                    "flex cursor-pointer items-center justify-center border-0 bg-transparent p-1",
                    "text-nav-control hover:text-nav-mid",
                    "disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-nav-control",
                    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  )}
                  aria-label={t(locale, "common.normal.previous")}
                  onClick={goPrev}
                >
                  <IconChevronLeft className="h-3.5 w-3.5" stroke={2} aria-hidden />
                </button>
              </span>
            </SbTooltip>
            <span className="text-sm tabular-nums">
              <span className="text-nav-control">{safeIndex + 1}</span>
              <span className="text-text-muted">/{slideCount}</span>
            </span>
            <SbTooltip content={t(locale, "common.normal.next")} side="top" align="end">
              <span className="inline-flex">
                <button
                  type="button"
                  disabled={atEnd}
                  className={cn(
                    "flex cursor-pointer items-center justify-center border-0 bg-transparent p-1",
                    "text-nav-control hover:text-nav-mid",
                    "disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-nav-control",
                    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  )}
                  aria-label={t(locale, "common.normal.next")}
                  onClick={goNext}
                >
                  <IconChevronRight className="h-3.5 w-3.5" stroke={2} aria-hidden />
                </button>
              </span>
            </SbTooltip>
          </div>
        ) : null}
      </header>
      <div className="overflow-hidden">
        <div
          className="flex gap-1.5 transition-transform duration-200 ease-out"
          style={{
            transform:
              slideCount > 1 && safeIndex === slideCount - 1
                ? `translateX(calc(-${safeIndex} * (92% + 0.375rem) + 8%))`
                : `translateX(calc(-${safeIndex} * (92% + 0.375rem)))`,
          }}
        >
        {feed.slides.map((item, idx) => {
          const isActiveSlide = idx === safeIndex;
          return (
            <article
              key={item.id}
              aria-hidden={!isActiveSlide}
              className="w-[92%] shrink-0 rounded-md border border-border-list bg-sidebar-menu-section-band p-2"
            >
              <div className="mb-1.5 flex items-center justify-between gap-1.5 border-b border-surface-main pb-1.5">
                <Link
                  href={`#champ-${item.id}`}
                  title={t(locale, item.detailKey)}
                  tabIndex={isActiveSlide ? undefined : -1}
                  className="flex min-w-0 items-center gap-1.5 no-underline hover:underline"
                >
                  <SidebarSportIcon
                    token={item.sportIconToken ?? "sports:66"}
                    className="h-3.5 w-3.5 shrink-0 text-nav-mid"
                  />
                  <span className="truncate text-xs text-nav-mid">
                    {t(locale, item.detailKey)}
                  </span>
                </Link>
                {item.isLive ? (
                  <span className="shrink-0 rounded-sm bg-accent-cta px-1 py-0.25 text-[.5rem] font-medium tracking-wide text-white uppercase">
                    {t(locale, item.statusKey)}
                  </span>
                ) : null}
              </div>
              <p className="mb-2 text-sm font-medium leading-snug tracking-[-0.01em] text-sidebar-menu-section-label">
                <Link
                  href={`#event-${item.eventId}`}
                  tabIndex={isActiveSlide ? undefined : -1}
                  className="text-inherit no-underline hover:underline"
                >
                  {item.homeNameKey === item.awayNameKey
                    ? t(locale, item.homeNameKey)
                    : `${t(locale, item.homeNameKey)} - ${t(locale, item.awayNameKey)}`}
                  {item.scoreText ? (
                    <span className="ml-1 font-semibold text-score-live">
                      {item.scoreText}
                    </span>
                  ) : null}
                </Link>
              </p>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-surface-main px-3 py-1 text-sm font-bold text-nav-mid tabular-nums">
                  {item.oddsText ?? item.odds.toFixed(2)}
                </span>
                <span className="text-2xs text-text-primary">
                  {t(locale, item.marketLabelKey)}
                </span>
              </div>
                <SbButton
                  type="button"
                  variant="primary"
                  size="sm"
                  tabIndex={isActiveSlide ? undefined : -1}
                  className="w-full rounded-md"
                  onClick={handleAddToBetSlip}
                >
                  {t(locale, "rightRail.normal.favoriteBet.addToBetSlip")}
                </SbButton>
              </article>
            );
          })}
        </div>
      </div>
    </section >
  );
}