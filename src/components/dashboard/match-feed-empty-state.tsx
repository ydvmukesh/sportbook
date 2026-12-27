"use client";

import { useEffect, useState } from "react";
import { SbRollingValue } from "@/components/ui/sb-rolling-digit";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchFeedEmptyStateProps = {
  locale: Locale;
  liveStreamOnly?: boolean;
  onReset: () => void;
};

const COUNTDOWN_SECONDS = 10;
const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Empty-filter state with 10s circular auto-reset countdown, matching the reference UI. */
export function MatchFeedEmptyState({
  locale,
  liveStreamOnly = false,
  onReset,
}: MatchFeedEmptyStateProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (cancelled || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cancelled, secondsLeft]);

  useEffect(() => {
    if (!cancelled && secondsLeft === 0) {
      onReset();
    }
  }, [cancelled, secondsLeft, onReset]);

  const progress = secondsLeft / COUNTDOWN_SECONDS;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
  const angleRad = (progress * 2 * Math.PI) - Math.PI / 2;
  const dotX = 32 + RING_RADIUS * Math.cos(angleRad);
  const dotY = 32 + RING_RADIUS * Math.sin(angleRad);

  return (
    <section
      data-ui="match-feed-empty-state"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-b-lg bg-surface-main px-4 py-8 text-center"
    >
      <h3 className="m-0 text-base font-semibold text-text-primary">
        {liveStreamOnly
          ? t(locale, "matchDashboard.normal.emptyLiveStreamTitle")
          : t(locale, "matchDashboard.normal.emptyFilteredTitle")}
      </h3>
      <p className="mt-1 text-md text-nav-mid">
        {t(locale, "matchDashboard.normal.emptyTryFilters")}
      </p>

      <p className="mt-4 text-md text-nav-mid">
        {t(locale, "matchDashboard.normal.filtersResetIn")}
      </p>

      <div className="relative my-2.5 flex size-16 items-center justify-center">
        <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={RING_RADIUS}
            fill="none"
            className="stroke-sidebar-row-active"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r={RING_RADIUS}
            fill="none"
            className="stroke-sky-500 transition-[stroke-dashoffset] duration-300"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 32 32)"
          />
          {secondsLeft > 0 ? (
            <circle
              cx={dotX}
              cy={dotY}
              r="3.5"
              className="fill-white stroke-sky-500"
              strokeWidth="2"
            />
          ) : null}
        </svg>
        <span className="absolute text-base font-semibold tabular-nums text-text-primary">
          <SbRollingValue value={secondsLeft} />
        </span>
      </div>

      <span className="text-md text-nav-mid">
        {t(locale, "matchDashboard.normal.seconds")}
      </span>

      <div className="mt-4 flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onReset}
          className="h-control min-w-[8.5rem] cursor-pointer rounded-md border-0 bg-nav-mid px-4 text-md font-medium uppercase text-text-on-nav transition-colors hover:bg-primary-emphasis"
        >
          {t(locale, "common.normal.reset")}
        </button>
        <button
          type="button"
          onClick={() => setCancelled(true)}
          className="h-control min-w-[8.5rem] cursor-pointer rounded-md border-0 bg-sidebar-row-active px-4 text-md font-medium uppercase text-nav-mid transition-colors hover:bg-champ-head"
        >
          {t(locale, "common.normal.cancel")}
        </button>
      </div>
    </section>
  );
}
