"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { SidebarDeckMatchCard } from "@/components/layout/sidebar-deck-match-card";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, TopGamesFeed } from "@/types/sportbook";
import { useCallback, useState } from "react";

type TopGamesSectionProps = {
  locale: Locale;
  feed: TopGamesFeed;
  stacked?: boolean;
};

function AwardTopGamesIcon() {
  return (
    <svg viewBox="0 0 38.7 48" className="h-4 w-3 shrink-0" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M25.3 31.2a4.4 4.4 0 014-2.3 2.4 2.4 0 002.6-2.7 4.4 4.4 0 012.3-4 2.4 2.4 0 001-3.6 4.5 4.5 0 010-4.6 2.4 2.4 0 00-1-3.6 4.4 4.4 0 01-2.3-4 2.4 2.4 0 00-2.6-2.7 4.4 4.4 0 01-4-2.3 2.4 2.4 0 00-3.7-1 4.5 4.5 0 01-4.6 0 2.4 2.4 0 00-3.6 1 4.4 4.4 0 01-4 2.3 2.4 2.4 0 00-2.6 2.7 4.5 4.5 0 01-2.3 4 2.4 2.4 0 00-1 3.6 4.4 4.4 0 010 4.6 2.4 2.4 0 001 3.6 4.4 4.4 0 012.3 4A2.4 2.4 0 009.4 29a4.4 4.4 0 014 2.3 2.4 2.4 0 003.7 1 4.5 4.5 0 014.6 0 2.4 2.4 0 003.6-1zm-6-5.3a9.6 9.6 0 119.6-9.6 9.6 9.6 0 01-9.5 9.6z"
      />
      <path
        fill="currentColor"
        d="M9.3 30.3c-1.9 0-2.1-.9-2.1-.9L0 43.6l5.8-.7L9 47.7 15.7 34c-3.5 0-2.2-3.5-6.4-3.6zM31.4 30c-5.3.6-4.2 1.9-5.4 2.9A3.7 3.7 0 0123 34L31 48l2-5.2 5.7.8zM21.4 14.2l-2-4-2 4-4.6.6 3.3 3.2-.8 4.5 4-2.1 4 2-.7-4.4 3.3-3.2-4.5-.6z"
      />
    </svg>
  );
}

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

const stepperBtnClass = cn(
  "flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent",
  "p-1 text-text-on-nav hover:bg-black/15",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

export function TopGamesSection({ locale, feed, stacked }: TopGamesSectionProps) {
  const slideCount = feed.slides.length;
  const [slideIndex, setSlideIndex] = useState(0);
  const safeIndex =
    slideCount === 0 ? 0 : Math.min(slideIndex, slideCount - 1);
  const slide = feed.slides[safeIndex];

  const goPrev = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goNext = useCallback(() => {
    if (slideCount < 2) return;
    setSlideIndex((i) => (i + 1) % slideCount);
  }, [slideCount]);

  const stepper =
    slideCount > 1 ? (
      <div
        className="flex shrink-0 items-center gap-0.5 px-1"
        data-region="left-sidebar-top-games-stepper"
      >
        <SbTooltip content={t(locale, "sidebar.normal.topGamesPrevious")} side="top" align="end">
          <button
            type="button"
            className={stepperBtnClass}
            aria-label={t(locale, "sidebar.normal.topGamesPrevious")}
            onClick={goPrev}
          >
            <StepAngleLeft />
          </button>
        </SbTooltip>
        <span className="min-w-10 text-center text-xs text-text-on-nav tabular-nums">
          {safeIndex + 1} / {slideCount}
        </span>
        <SbTooltip content={t(locale, "sidebar.normal.topGamesNext")} side="top" align="end">
          <button
            type="button"
            className={stepperBtnClass}
            aria-label={t(locale, "sidebar.normal.topGamesNext")}
            onClick={goNext}
          >
            <StepAngleRight />
          </button>
        </SbTooltip>
      </div>
    ) : null;

  return (
    <LeftSidebarDeckSection
      locale={locale}
      region="left-sidebar-top-games"
      titleMessageKey="sidebar.normal.topGames"
      icon={<AwardTopGamesIcon />}
      trailing={stepper}
      defaultExpanded
      stacked={stacked}
    >
      {slide ? (
        <div
          key={slide.id}
          className={cn(
            "flex flex-col overflow-hidden bg-surface-main text-text-primary",
            "animate-[sb-top-games-slide-fade_220ms_ease-out_both]",
            stacked
              ? "rounded-b-lg"
              : "mx-1 mb-1 rounded-xl border border-border-subtle shadow-sm",
          )}
        >
          <SidebarDeckMatchCard locale={locale} match={slide} />
        </div>
      ) : null}
    </LeftSidebarDeckSection>
  );
}