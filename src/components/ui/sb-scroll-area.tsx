"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SbScrollAreaOrientation = "vertical" | "horizontal" | "both";
export type SbScrollAreaTone = "light" | "dark";

type SbScrollAreaProps = {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  scrollbarClassName?: string;
  thumbClassName?: string;
  tone?: SbScrollAreaTone;
  style?: CSSProperties;
  orientation?: SbScrollAreaOrientation;
  type?: "auto" | "always" | "scroll" | "hover";
  /** Reserve vertical scrollbar gutter unconditionally from SSR frame 1 to prevent post-mount layout push. */
  reserveVerticalGutter?: boolean;
  "data-region"?: string;
  "aria-label"?: string;
};

const thumbBaseClass = cn(
  "relative flex-1 rounded-full transition-colors",
  "before:absolute before:top-1/2 before:left-1/2 before:h-full before:w-full before:min-h-5 before:min-w-5 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
);

const thumbToneClasses: Record<SbScrollAreaTone, string> = {
  light:
    "bg-statistic-header-bg/30 hover:bg-statistic-header-bg/90 active:bg-statistic-header-bg/90",
  dark: "bg-surface-main/30 hover:bg-surface-main/60 active:bg-surface-main/90",
};

/**
 * Centralized thin (6px) overlay scrollbar powered by `@radix-ui/react-scroll-area`.
 * Supports vertical, horizontal, and dual-axis scrolling without native scrollbar duplication.
 */
export function SbScrollArea({
  children,
  className,
  viewportClassName,
  scrollbarClassName,
  thumbClassName,
  tone = "light",
  style,
  orientation = "vertical",
  type = "auto",
  reserveVerticalGutter = false,
  "data-region": dataRegion,
  "aria-label": ariaLabel,
}: SbScrollAreaProps) {
  const showVertical = orientation === "vertical" || orientation === "both";
  const showHorizontal = orientation === "horizontal" || orientation === "both";
  const resolvedThumbClass = cn(thumbBaseClass, thumbToneClasses[tone], thumbClassName);

  return (
    <ScrollAreaPrimitive.Root
      type={type}
      style={style}
      data-region={dataRegion}
      aria-label={ariaLabel}
      className={cn(
        "relative flex flex-col overflow-hidden",
        showVertical &&
          !reserveVerticalGutter &&
          "[&:has(>[data-ui=sb-scrollbar-vertical])>[data-radix-scroll-area-viewport]]:pr-[calc(var(--scrollbar-size)+var(--scrollbar-gap))]",
        showHorizontal &&
          "[&:has(>[data-ui=sb-scrollbar-horizontal])>[data-radix-scroll-area-viewport]]:pb-[calc(var(--scrollbar-size)+var(--scrollbar-gap))]",
        className,
      )}
    >
      <ScrollAreaPrimitive.Viewport
        className={cn(
          "min-h-0 max-h-[inherit] w-full flex-1 rounded-[inherit] scroll-smooth",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          orientation === "vertical" && "[&>div]:!block [&>div]:w-full [&>div]:!min-w-0",
          orientation === "horizontal" && "[&>div]:!block [&>div]:w-full",
          showVertical &&
            reserveVerticalGutter &&
            "pr-[calc(var(--scrollbar-size)+var(--scrollbar-gap))]",
          viewportClassName,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>

      {showVertical ? (
        <ScrollAreaPrimitive.Scrollbar
          orientation="vertical"
          data-ui="sb-scrollbar-vertical"
          className={cn(
            "z-10 flex w-[var(--scrollbar-size)] touch-none select-none bg-scrollbar-track p-0 transition-colors data-[state=hidden]:hidden",
            scrollbarClassName,
          )}
        >
          <ScrollAreaPrimitive.Thumb className={resolvedThumbClass} />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}

      {showHorizontal ? (
        <ScrollAreaPrimitive.Scrollbar
          orientation="horizontal"
          data-ui="sb-scrollbar-horizontal"
          className={cn(
            "z-10 flex h-[var(--scrollbar-size)] flex-col touch-none select-none bg-scrollbar-track p-0 transition-colors data-[state=hidden]:hidden",
            scrollbarClassName,
          )}
        >
          <ScrollAreaPrimitive.Thumb className={resolvedThumbClass} />
        </ScrollAreaPrimitive.Scrollbar>
      ) : null}

      {orientation === "both" ? <ScrollAreaPrimitive.Corner /> : null}
    </ScrollAreaPrimitive.Root>
  );
}
