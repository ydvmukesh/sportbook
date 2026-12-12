"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Matches `--tooltip-arrow-padding` in tokens.css (Radix prop is unitless px). */
const TOOLTIP_ARROW_PADDING = 5;
/** Matches `--tooltip-arrow-size-px` — Popper measures arrow box from these. */
const TOOLTIP_ARROW_PX = 8;

export function SbTooltipProvider({ children }: { children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={300} skipDelayDuration={100}>
      {children}
    </Tooltip.Provider>
  );
}

type SbTooltipProps = {
  content: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  disableTooltip?: boolean;
  children: ReactNode;
};

export function SbTooltip({
  content,
  side = "top",
  align = "center",
  disableTooltip = false,
  children,
}: SbTooltipProps) {
  if (disableTooltip) {
    return <>{children}</>;
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          data-ui="sb-tooltip-content"
          side={side}
          align={align}
          sideOffset={4}
          arrowPadding={TOOLTIP_ARROW_PADDING}
          avoidCollisions
          className={cn(
            "z-[60] max-w-[220px] select-none overflow-visible",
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