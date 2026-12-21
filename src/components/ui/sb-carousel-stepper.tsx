"use client";

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type SbCarouselStepperProps = {
  locale: Locale;
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  /** `"onNav"` for white-on-blue deck headers; `"default"` for light card headers. */
  variant?: "default" | "onNav";
  /** Disable prev/next buttons at start/end instead of looping. */
  disableAtEdges?: boolean;
  /** Tooltip alignment on the previous button (`"center"` default, `"end"` for narrow left headers). */
  prevTooltipAlign?: "start" | "center" | "end";
  className?: string;
  "data-ui"?: string;
  "data-region"?: string;
};

/** Shared `< n/total >` carousel stepper with accessible tooltips (`common.normal.previous` / `next`). */
export function SbCarouselStepper({
  locale,
  current,
  total,
  onPrev,
  onNext,
  variant = "default",
  disableAtEdges = false,
  prevTooltipAlign = "center",
  className,
  "data-ui": dataUi,
  "data-region": dataRegion,
}: SbCarouselStepperProps) {
  if (total < 2) return null;

  const atStart = disableAtEdges && current <= 1;
  const atEnd = disableAtEdges && current >= total;
  const isOnNav = variant === "onNav";

  const btnClass = cn(
    "flex cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0",
    "focus-visible:outline-2 focus-visible:outline-offset-1",
    isOnNav
      ? "text-text-on-nav hover:text-text-on-nav/65 focus-visible:outline-text-on-nav"
      : "text-nav-control hover:text-nav-mid focus-visible:outline-accent-cta",
    "disabled:cursor-not-allowed disabled:opacity-35",
    !isOnNav && "disabled:hover:text-nav-control",
  );

  return (
    <div
      className={cn("flex shrink-0 items-center gap-0.5", className)}
      data-ui={dataUi}
      data-region={dataRegion}
    >
      <SbTooltip
        content={t(locale, "common.normal.previous")}
        side="top"
        align={prevTooltipAlign}
      >
        <span className="inline-flex">
          <button
            type="button"
            disabled={atStart}
            className={btnClass}
            aria-label={t(locale, "common.normal.previous")}
            onClick={onPrev}
          >
            <IconChevronLeft className="h-4 w-4" stroke={2.5} aria-hidden />
          </button>
        </span>
      </SbTooltip>
      <span
        className={cn(
          "tabular-nums",
          isOnNav ? "text-center text-sm" : "text-sm",
        )}
      >
        {isOnNav ? (
          <>
            <span className="text-text-on-nav">{current}</span>
            <span className="text-text-on-nav/60">/{total}</span>
          </>
        ) : (
          <>
            <span className="text-nav-control">{current}</span>
            <span className="text-text-muted">/{total}</span>
          </>
        )}
      </span>
      <SbTooltip content={t(locale, "common.normal.next")} side="top" align="end">
        <span className="inline-flex">
          <button
            type="button"
            disabled={atEnd}
            className={btnClass}
            aria-label={t(locale, "common.normal.next")}
            onClick={onNext}
          >
            <IconChevronRight className="h-4 w-4" stroke={2.5} aria-hidden />
          </button>
        </span>
      </SbTooltip>
    </div>
  );
}
