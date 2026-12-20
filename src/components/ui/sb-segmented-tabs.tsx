"use client";

import {
  SbTooltip,
  type SbTooltipSideProp,
} from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** `inset` — registration / bet slip. `flush` — left column LIVE/SPORTS (legacy column chrome). */
export type SbSegmentedTabsLayout = "inset" | "flush";

export type SbSegmentedTabItem = {
  id: string;
  label: ReactNode;
  tabId?: string;
  panelId?: string;
  /** Optional hover/focus tooltip; defaults to `label` unless explicitly `false`. */
  tooltip?: ReactNode | false;
};

export type SbSegmentedTabsProps = {
  items: SbSegmentedTabItem[];
  value: string;
  onValueChange: (id: string) => void;
  ariaLabel: string;
  layout?: SbSegmentedTabsLayout;
  className?: string;
  listClassName?: string;
  /** Flush LIVE/SPORTS stay uppercase. Coupon tabs can opt out. */
  uppercase?: boolean;
  /** Per-item tooltip side when `item.tooltip` is set; flush defaults to `top`. */
  tooltipSide?: SbTooltipSideProp;
  "data-ui"?: string;
  "data-region"?: string;
};

const tabHoverCard =
  "hover:bg-primary/80 hover:text-text-on-nav [&_img]:hover:brightness-[1.4]";

const tabHoverColumn =
  "hover:bg-primary-emphasis hover:text-nav-toggle-text-hover [&_img]:hover:brightness-[1.4]";

type TabChrome = "card" | "column";

function chromeForLayout(layout: SbSegmentedTabsLayout): TabChrome {
  return layout === "flush" ? "column" : "card";
}

/** Shared trigger chrome — card (registration, bet slip) vs column (LIVE/SPORTS). */
export function segmentedTabTriggerClass({
  active,
  chrome,
  rounded = "none",
  uppercase = true,
  className,
}: {
  active: boolean;
  chrome: TabChrome;
  rounded?: "start" | "end" | "none";
  uppercase?: boolean;
  className?: string;
}) {
  return cn(
    "flex h-control min-h-control w-full min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 border-0",
    "px-2 text-md font-medium",
    chrome === "column" ? tabHoverColumn : tabHoverCard,
    chrome === "column" && uppercase && "uppercase tracking-wide",
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
    rounded === "start" && "rounded-l-lg",
    rounded === "end" && "rounded-r-lg",
    active
      ? cn(
        "bg-primary text-text-on-nav",
        "[&_img]:brightness-[1.4] [&_img]:invert [&_img]:opacity-100",
      )
      : cn(
        "[&_img]:opacity-85",
        chrome === "card"
          ? "bg-sidebar-row-active text-nav-mid"
          : "bg-primary-hover text-nav-toggle-text",
      ),
    className,
  );
}

function listClassForLayout(layout: SbSegmentedTabsLayout) {
  return layout === "flush"
    ? "flex gap-0 overflow-hidden rounded-t-lg bg-sidebar-deck-row"
    : "flex gap-[0.1rem] overflow-hidden rounded-md";
}

function roundedForIndex(
  index: number,
  count: number,
  layout: SbSegmentedTabsLayout,
): "start" | "end" | "none" {
  if (layout === "flush") return "none";
  if (index === 0) return "start";
  if (index === count - 1) return "end";
  return "none";
}

export function SbSegmentedTabs({
  items,
  value,
  onValueChange,
  ariaLabel,
  layout = "inset",
  className,
  listClassName,
  uppercase,
  tooltipSide,
  "data-ui": dataUi,
  "data-region": dataRegion,
}: SbSegmentedTabsProps) {
  const chrome = chromeForLayout(layout);
  const resolvedUppercase = uppercase ?? layout === "flush";
  const resolvedTooltipSide = tooltipSide ?? (layout === "flush" ? "top" : "auto");

  return (
    <div className={className} role="presentation">
      <div
        role="tablist"
        aria-label={ariaLabel}
        data-ui={dataUi}
        data-region={dataRegion}
        className={cn(listClassForLayout(layout), listClassName)}
      >
        {items.map((item, index) => {
          const active = value === item.id;
          const tabButton = (
            <button
              type="button"
              role="tab"
              id={item.tabId}
              aria-selected={active}
              aria-controls={item.panelId}
              onClick={() => onValueChange(item.id)}
              className={segmentedTabTriggerClass({
                active,
                chrome,
                rounded: roundedForIndex(index, items.length, layout),
                uppercase: resolvedUppercase,
              })}
            >
              {item.label}
            </button>
          );

          const key = item.id;
          const tooltipContent =
            item.tooltip === false ? null : (item.tooltip ?? item.label);

          if (!tooltipContent) {
            return <div key={key} className="flex min-w-0 flex-1">{tabButton}</div>;
          }

          return (
            <SbTooltip
              key={key}
              content={tooltipContent}
              side={resolvedTooltipSide}
              align="center"
            >
              {tabButton}
            </SbTooltip>
          );
        })}
      </div>
    </div>
  );
}