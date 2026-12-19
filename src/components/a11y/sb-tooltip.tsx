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

/** Prefer top (reference deck / rail controls); bottom only when top is cramped. */
export function computePreferredVerticalSide(rect: DOMRect): SbTooltipSide {
  const spaceTop = rect.top;
  const minTopComfort = 40;
  if (spaceTop < minTopComfort) {
    return "bottom";
  }
  return "top";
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
  children: ReactNode;
};

export function SbTooltip({
  content,
  side = "auto",
  align = "center",
  alignOffset = 0,
  disableTooltip = false,
  children,
}: SbTooltipProps) {
  const triggerRef = useRef<HTMLElement>(null);
  const [autoSide, setAutoSide] = useState<SbTooltipSide>("top");

  const resolvedSide = side === "auto" ? autoSide : side;

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open && side === "auto" && triggerRef.current) {
        setAutoSide(
          computePreferredVerticalSide(
            triggerRef.current.getBoundingClientRect(),
          ),
        );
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
          side={resolvedSide}
          align={align}
          alignOffset={alignOffset}
          sideOffset={4}
          arrowPadding={TOOLTIP_ARROW_PADDING}
          avoidCollisions
          collisionPadding={8}
          className={cn(
            "z-[60] max-w-[13.75rem] select-none overflow-visible",
            "motion-reduce:animate-none",
          )}
        >
          {content}
          <Tooltip.Arrow asChild width={TOOLTIP_ARROW_PX} height={TOOLTIP_ARROW_PX}>
            <span data-ui="sb-tooltip-arrow" aria-hidden />
          </Tooltip.Arrow>
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}