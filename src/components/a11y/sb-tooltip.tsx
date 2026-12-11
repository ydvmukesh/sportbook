"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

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
  disableTooltip?: boolean;
  children: ReactNode;
};

export function SbTooltip({
  content,
  side = "top",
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
          side={side}
          sideOffset={6}
          avoidCollisions
          className={cn(
            "z-[60] max-w-[220px] select-none rounded-sb-sm bg-sb-nav-deep px-sb-2 py-sb-1 text-sb-xs leading-sb-base text-sb-text-on-nav shadow-md",
            "motion-reduce:animate-none",
          )}
        >
          {content}
          <Tooltip.Arrow className="fill-sb-nav-deep" width={10} height={5} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}