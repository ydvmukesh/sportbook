"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type SbScrollAreaProps = {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  type?: "auto" | "always" | "scroll" | "hover";
  "data-region"?: string;
  "aria-label"?: string;
};

/**
 * Lightweight overlay scrollbar powered by `@radix-ui/react-scroll-area`.
 * Thumb uses `--color-bet-slip-scrollbar-thumb` (`#607a95`) to match reference.
 */
export function SbScrollArea({
  children,
  className,
  viewportClassName,
  type = "always",
  "data-region": dataRegion,
  "aria-label": ariaLabel,
}: SbScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      type={type}
      data-region={dataRegion}
      aria-label={ariaLabel}
      className={cn("relative flex flex-col overflow-hidden", className)}
    >
      <ScrollAreaPrimitive.Viewport
        className={cn(
          "min-h-0 w-full flex-1 rounded-[inherit] scroll-smooth [&>div]:!block [&>div]:w-full [&>div]:!min-w-0",
          viewportClassName,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar
        orientation="vertical"
        className="absolute inset-y-0 right-0 z-10 flex w-2 touch-none select-none rounded-full bg-scroll-select-track/60 p-[1px] transition-colors"
      >
        <ScrollAreaPrimitive.Thumb
          style={{ width: "100%" }}
          className="relative flex-1 rounded-full bg-bet-slip-scrollbar-thumb"
        />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}
