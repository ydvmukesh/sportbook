"use client";

import { IconAward, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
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
  return <IconAward className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
}

function StepAngleLeft() {
  return <IconChevronLeft className="h-3.5 w-3.5" stroke={2} aria-hidden />;
}

function StepAngleRight() {
  return <IconChevronRight className="h-3.5 w-3.5" stroke={2} aria-hidden />;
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
        <SbTooltip content={t(locale, "common.normal.previous")} side="top" align="end">
          <button
            type="button"
            className={stepperBtnClass}
            aria-label={t(locale, "common.normal.previous")}
            onClick={goPrev}
          >
            <StepAngleLeft />
          </button>
        </SbTooltip>
        <span className="min-w-10 text-center text-xs text-text-on-nav tabular-nums">
          {safeIndex + 1} / {slideCount}
        </span>
        <SbTooltip content={t(locale, "common.normal.next")} side="top" align="end">
          <button
            type="button"
            className={stepperBtnClass}
            aria-label={t(locale, "common.normal.next")}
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
              ? "rounded-b-md"
              : "mx-1 mb-1 rounded-xl border border-border-subtle shadow-sm",
          )}
        >
          <SidebarDeckMatchCard locale={locale} match={slide} />
        </div>
      ) : null}
    </LeftSidebarDeckSection>
  );
}