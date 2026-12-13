"use client";

import Image from "next/image";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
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

function StepAngleLeft() {
  return (
    <svg viewBox="0 0 20 33" className="h-2.5 w-1.5" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M.9 15.7 15.5.9c.5-.5 1.1-.5 1.6 0l2 1.9c.5.5.5 1.3 0 1.7l-11.8 12 11.8 12c.5.4.5 1.2 0 1.7l-2 2c-.5.4-1 .4-1.6 0L1 17.4c-.5-.5-.5-1.3 0-1.7Z"
      />
    </svg>
  );
}

function StepAngleRight() {
  return (
    <svg viewBox="0 0 20 33" className="h-2.5 w-1.5" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M19.1 17.3 4.5 32.1c-.5.5-1.1.5-1.6 0l-2-1.9c-.5-.5-.5-1.3 0-1.7l11.8-12L1 4.5C.4 4 .4 3.3.9 2.8l2-2c.5-.4 1-.4 1.6 0L19 15.6c.5.5.5 1.3 0 1.7Z"
      />
    </svg>
  );
}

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

  const goPrev = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goNext = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i + 1) % slideCount);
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
        "shrink-0",
        embedded ? "bg-transparent p-0 pt-1" : "rounded-md bg-surface-main p-2",
      )}
    >
      <header
        className={cn(
          "flex items-center justify-between gap-2",
          embedded ? "mb-1" : "mb-2",
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <Image
            src="/assets/ui/icon-coupon-champ.svg"
            alt=""
            width={14}
            height={14}
            aria-hidden
          />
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
            <button
              type="button"
              className={cn(
                "flex cursor-pointer items-center justify-center border-0 bg-transparent p-1",
                "text-nav-control hover:text-nav-mid",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
              )}
              aria-label={t(locale, "rightRail.normal.favoriteBet.previous")}
              onClick={goPrev}
            >
              <StepAngleLeft />
            </button>
            <span className="text-xs text-text-primary tabular-nums">
              <span>{safeIndex + 1}</span>
              <span className="text-text-muted">/{slideCount}</span>
            </span>
            <button
              type="button"
              className={cn(
                "flex cursor-pointer items-center justify-center border-0 bg-transparent p-1",
                "text-nav-control hover:text-nav-mid",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
              )}
              aria-label={t(locale, "rightRail.normal.favoriteBet.next")}
              onClick={goNext}
            >
              <StepAngleRight />
            </button>
          </div>
        ) : null}
      </header>
      <article className="rounded-md border border-border-subtle bg-surface-main p-2">
        <div className="mb-1 flex items-start justify-between gap-2">
          <p className="m-0 truncate text-sm font-semibold leading-tight text-text-primary">
            {slide.homeNameKey === slide.awayNameKey
              ? t(locale, slide.homeNameKey)
              : `${t(locale, slide.homeNameKey)} — ${t(locale, slide.awayNameKey)}`}
          </p>
          {slide.isLive ? (
            <span className="shrink-0 rounded-sm bg-accent-cta px-1.5 py-0.5 text-2xs font-bold tracking-wide text-white">
              {t(locale, slide.statusKey)}
            </span>
          ) : null}
        </div>
        <p className="mb-2 text-xs leading-[1.35] text-text-muted">
          {t(locale, slide.detailKey)}
        </p>
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-sm border border-border-subtle bg-surface-panel px-2.5 py-1 text-sm font-semibold tabular-nums">
            {slide.odds.toFixed(2)}
          </span>
          <span className="text-xs text-text-muted">
            {t(locale, slide.marketLabelKey)}
          </span>
        </div>
        <SbButton
          type="button"
          variant="primary"
          className="w-full rounded-md text-sm"
          onClick={handleAddToBetSlip}
        >
          {t(locale, "rightRail.normal.favoriteBet.addToBetSlip")}
        </SbButton>
      </article>
    </section>
  );
}