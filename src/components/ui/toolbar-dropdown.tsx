"use client";

import type { ReactNode, Ref } from "react";

import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { cn } from "@/lib/cn";

export const TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_REM = 4;
export const TOOLBAR_MAIN_TOP_INSET_REM = 0.75;
export const TOOLBAR_DROPDOWN_MIN_HEIGHT_REM = 10;

export type ToolbarDropdownPlacement = "below" | "above";

/** Reads the active root `font-size` in px so JS `rem` math stays accurate under `vw` scaling. */
export function getRootFontSizePx(): number {
  if (typeof window === "undefined") return 16;
  const parsed = Number.parseFloat(
    window.getComputedStyle(document.documentElement).fontSize,
  );
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 16;
}

export function computeToolbarDropdownLayout(triggerEl: HTMLElement): {
  placement: ToolbarDropdownPlacement;
  maxHeightRem: number;
} {
  const rootPx = getRootFontSizePx();
  const viewportMarginPx = TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_REM * rootPx;
  const mainTopInsetPx = TOOLBAR_MAIN_TOP_INSET_REM * rootPx;

  const rect = triggerEl.getBoundingClientRect();
  const mainRect = triggerEl
    .closest('[data-layout-column="main"]')
    ?.getBoundingClientRect();

  const topBoundPx = Math.max(
    viewportMarginPx,
    (mainRect?.top ?? 0) + mainTopInsetPx,
  );
  const bottomBoundPx = Math.min(
    window.innerHeight - viewportMarginPx,
    mainRect?.bottom ?? window.innerHeight,
  );

  const spaceBelowPx = bottomBoundPx - rect.bottom;
  const spaceAbovePx = rect.top - topBoundPx;
  const minPx = TOOLBAR_DROPDOWN_MIN_HEIGHT_REM * rootPx;
  const openBelow = spaceBelowPx >= spaceAbovePx || spaceBelowPx >= minPx;

  const availablePx = Math.max(minPx, openBelow ? spaceBelowPx : spaceAbovePx);
  return {
    placement: openBelow ? "below" : "above",
    maxHeightRem: Number((availablePx / rootPx).toFixed(3)),
  };
}

export type ToolbarDropdownProps = {
  placement: ToolbarDropdownPlacement;
  maxHeightRem: number;
  align?: "left" | "center" | "right";
  showArrow?: boolean;
  header?: ReactNode;
  overlay?: ReactNode;
  dataUi?: string;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  dropdownRef?: Ref<HTMLDivElement>;
  children: ReactNode;
};

/**
 * Reusable 218px (`13.625rem`) toolbar dropdown with viewport/main-section
 * height clamping, optional pinned header, custom scrollbar track, and
 * unclipped overlay slot for nested flyouts.
 */
export function ToolbarDropdown({
  placement,
  maxHeightRem,
  align = "left",
  showArrow = false,
  header,
  overlay,
  dataUi,
  className,
  onMouseEnter,
  onMouseLeave,
  dropdownRef,
  children,
}: ToolbarDropdownProps) {
  return (
    <div
      ref={dropdownRef}
      data-ui={dataUi}
      className={cn(
        "absolute z-50 w-[13.625rem] rounded-md border border-border-list bg-white text-text-primary shadow-lg",
        align === "left"
          ? "left-0"
          : align === "center"
            ? "left-1/2 -translate-x-1/2"
            : "right-0",
        placement === "below" ? "top-full mt-1" : "bottom-full mb-1.5",
        className,
      )}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {showArrow ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute size-2.5 rotate-45 bg-white",
            align === "left"
              ? "left-4"
              : align === "center"
                ? "left-1/2 -translate-x-1/2"
                : "right-4",
            placement === "below"
              ? "-top-[0.3125rem] border-t border-l border-border-list"
              : "-bottom-[0.3125rem] border-r border-b border-border-list",
          )}
        />
      ) : null}
      {header ? (
        <div className="relative z-10 overflow-hidden rounded-t-md">{header}</div>
      ) : null}
      <SbScrollArea
        type="auto"
        className={cn("overflow-hidden", header ? "rounded-b-md" : "rounded-md")}
        scrollbarClassName="rounded-full bg-sidebar-row-active"
        style={{ maxHeight: `${maxHeightRem}rem` }}
      >
        {children}
      </SbScrollArea>
      {overlay}
    </div>
  );
}
