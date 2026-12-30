"use client";

import { IconTrophy } from "@tabler/icons-react";
import Link from "next/link";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { SbButton } from "@/components/ui/sb-button";
import { SbCarouselStepper } from "@/components/ui/sb-carousel-stepper";
import { cn } from "@/lib/cn";
import { formatFavoriteBetOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import type { Locale, BettingPanelFavoriteBetsFeed } from "@/types/sportbook";
import { useCallback, useState } from "react";

type BettingPanelFavoriteBetWidgetProps = {
  locale: Locale;
  feed: BettingPanelFavoriteBetsFeed;
  /** Inside bet slip empty state — tighter chrome, no outer card. */
  embedded?: boolean;
};

/** P4.5 — reference “Bet on the favorite!” coupon carousel (mock). */
export function FavoriteBetWidget({
  locale,
  feed,
  embedded = false,
}: BettingPanelFavoriteBetWidgetProps) {
  const { addSelection } = useBetSlip();
  const slideCount = feed.slides.length;
  const [slideIndex, setSlideIndex] = useState(0);
  const safeIndex = slideCount === 0 ? 0 : Math.min(slideIndex, slideCount - 1);
  const slide = feed.slides[safeIndex];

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
      data-region="betting-panel-favorite-bet"
      aria-labelledby="sb-favorite-bet-heading"
      className={cn(
        "shrink-0 rounded-md bg-surface-main",
        embedded ? "p-2" : "p-2",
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
            {t(locale, "bettingPanel.normal.favoriteBet.title")}
          </h3>
        </div>
        <SbCarouselStepper
          locale={locale}
          current={safeIndex + 1}
          total={slideCount}
          onPrev={goPrev}
          onNext={goNext}
          disableAtEdges
          className={cn(
            "p-0.5",
            embedded ? "bg-transparent" : "rounded-sm bg-surface-panel px-1",
          )}
        />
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
                className="flex w-[92%] shrink-0 flex-col rounded-md border border-border-list bg-sidebar-menu-section-band p-1.5"
              >
                <div className="mb-1 flex items-center justify-between gap-1.5 border-b border-surface-main pb-1">
                  <Link
                    href={`#champ-${item.id}`}
                    title={t(locale, item.detailKey)}
                    tabIndex={isActiveSlide ? undefined : -1}
                    className="flex min-w-0 items-center gap-1.5 no-underline hover:underline"
                  >
                    <SidebarSportIcon
                      token={item.sportIconToken ?? "sports:66"}
                      className="size-4 shrink-0 text-nav-mid"
                    />
                    <span className="truncate text-xs text-nav-mid">
                      {t(locale, item.detailKey)}
                    </span>
                  </Link>
                  {item.isLive ? (
                    <span className="shrink-0 rounded-sm bg-accent-cta px-1 py-0.25 text-[.5rem] font-medium tracking-wide text-text-on-nav uppercase">
                      {t(locale, item.statusKey)}
                    </span>
                  ) : null}
                </div>
                <p className="mb-1.5 text-sm font-medium leading-tight tracking-[-0.01em] text-sidebar-menu-section-label">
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
                <div className="mb-1.5 flex min-w-0 items-center justify-between gap-2">
                  <span className="shrink-0 rounded-full bg-surface-main px-2.5 py-0.5 text-sm font-bold text-nav-mid tabular-nums">
                    {item.oddsText ?? formatFavoriteBetOdds(item.odds)}
                  </span>
                  <SbTooltip content={t(locale, item.marketLabelKey)} side="top">
                    <span className="min-w-0 truncate text-xs text-text-primary">
                      {t(locale, item.marketLabelKey)}
                    </span>
                  </SbTooltip>
                </div>
                <SbButton
                  type="button"
                  variant="primary"
                  size="sm"
                  tabIndex={isActiveSlide ? undefined : -1}
                  className="mt-auto h-6 max-h-6 min-h-6 w-full py-0"
                  onClick={handleAddToBetSlip}
                >
                  {t(locale, "bettingPanel.normal.favoriteBet.addToBetSlip")}
                </SbButton>
              </article>
            );
          })}
        </div>
      </div>
    </section >
  );
}