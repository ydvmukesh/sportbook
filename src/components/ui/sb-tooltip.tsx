"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";

/**
 * App-wide tooltip (P8.4 chrome in globals.css). Arrow only on **top** or **bottom**
 * edge (`data-side` is `top` | `bottom` only). Default `side="auto"` picks vertical
 * side with more viewport space. Use `align` (`start` | `end`) to hug rail controls.
 *
 * `auto` prefers **top** unless the trigger is flush with the viewport top; bottom tabs keep `side="bottom"`.
 */

/** Matches `--tooltip-arrow-padding` in tokens.css (Radix prop is unitless px). */
const TOOLTIP_ARROW_PADDING = 5;
/** Matches `--tooltip-arrow-size-px` — Popper measures arrow box from these. */
const TOOLTIP_ARROW_PX = 8;

export type SbTooltipSide = "top" | "bottom";
export type SbTooltipSideProp = SbTooltipSide | "auto";

/** Prefer top (reference deck / rail controls); bottom when top is cramped below sticky header. */
export function computePreferredVerticalSide(
  rect: DOMRect,
  topBoundary = 0,
): SbTooltipSide {
  const spaceTop = rect.top - topBoundary;
  const minTopComfort = 48;
  if (spaceTop < minTopComfort) {
    return "bottom";
  }
  return "top";
}

function getStickyHeaderBottom(): number {
  if (typeof document === "undefined") return 0;
  const header = document.querySelector('[data-layout="site-chrome"]');
  if (!header) return 0;
  const pos = getComputedStyle(header).position;
  if (pos !== "sticky" && pos !== "fixed") return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

/** @deprecated Use computePreferredVerticalSide — vertical-only tooltips. */
export function computePreferredSide(rect: DOMRect): SbTooltipSide {
  return computePreferredVerticalSide(rect);
}

export function SbTooltipProvider({ children }: { children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={300} skipDelayDuration={100}>
      {children}
    </Tooltip.Provider>
  );
}

type SbTooltipProps = {
  content: ReactNode;
  side?: SbTooltipSideProp;
  align?: "start" | "center" | "end";
  /** Only applied when `align` is `start` or `end`. */
  alignOffset?: number;
  disableTooltip?: boolean;
  variant?: "default" | "statistic" | "pill";
  children: ReactNode;
};

export function SbTooltip({
  content,
  side = "auto",
  align = "center",
  alignOffset = 0,
  disableTooltip = false,
  variant = "default",
  children,
}: SbTooltipProps) {
  const triggerRef = useRef<HTMLElement>(null);
  const [autoSide, setAutoSide] = useState<SbTooltipSide>("top");
  const [topCollisionPadding, setTopCollisionPadding] = useState(8);

  const resolvedSide = side === "auto" ? autoSide : side;

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open && triggerRef.current) {
        const headerBottom = getStickyHeaderBottom();
        setTopCollisionPadding(Math.round(headerBottom) + 8);
        if (side === "auto") {
          setAutoSide(
            computePreferredVerticalSide(
              triggerRef.current.getBoundingClientRect(),
              headerBottom,
            ),
          );
        }
      }
    },
    [side],
  );

  if (disableTooltip) {
    return <>{children}</>;
  }

  return (
    <Tooltip.Root onOpenChange={handleOpenChange}>
      <Tooltip.Trigger
        ref={triggerRef as Ref<HTMLButtonElement>}
        asChild
      >
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          data-ui="sb-tooltip-content"
          data-variant={variant}
          side={resolvedSide}
          align={align}
          alignOffset={alignOffset}
          sideOffset={4}
          arrowPadding={TOOLTIP_ARROW_PADDING}
          avoidCollisions
          collisionPadding={{ top: topCollisionPadding, bottom: 8, left: 8, right: 8 }}
          className={cn(
            "z-[60] select-none overflow-visible",
            variant === "statistic" || variant === "pill"
              ? "w-max max-w-none whitespace-nowrap"
              : "max-w-[13.75rem]",
            "motion-reduce:animate-none",
          )}
        >
          {content}
          {variant !== "pill" ? (
            <Tooltip.Arrow asChild width={TOOLTIP_ARROW_PX} height={TOOLTIP_ARROW_PX}>
              <span data-ui="sb-tooltip-arrow" aria-hidden />
            </Tooltip.Arrow>
          ) : null}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}