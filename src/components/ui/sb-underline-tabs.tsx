"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SbTooltip, type SbTooltipSideProp } from "@/components/ui/sb-tooltip";
import { cn } from "@/lib/cn";

export type SbUnderlineTabItem = {
  id: string;
  label: ReactNode;
  href?: string;
  tooltip?: ReactNode;
  tabId?: string;
  panelId?: string;
};

export type SbUnderlineTabsProps = {
  items: SbUnderlineTabItem[];
  value: string;
  onValueChange?: (id: string) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  underlineHover?: boolean;
  tooltipSide?: SbTooltipSideProp;
  className?: string;
  tabClassName?: string;
  "data-ui"?: string;
  "data-region"?: string;
};

/** Shared bottom-border tab trigger classes (3px active underline flush to container bottom). */
export function underlineTabTriggerClass({
  active,
  underlineHover = false,
  className,
}: {
  active: boolean;
  size?: "sm" | "md";
  underlineHover?: boolean;
  className?: string;
}) {
  return cn(
    "inline-flex h-full shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border-0 border-b-[0.1875rem] border-transparent bg-transparent px-0 text-md font-medium no-underline transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta",
    active
      ? "border-b-accent-cta text-text-on-nav"
      : cn(
        "text-nav-toggle-text hover:text-text-on-nav",
        underlineHover && "hover:border-b-accent-cta",
      ),
    className,
  );
}

/** Globally reusable underline tab strip (bottom border on active tab, current muted text on inactive). */
export function SbUnderlineTabs({
  items,
  value,
  onValueChange,
  ariaLabel,
  size = "md",
  underlineHover = false,
  tooltipSide = "top",
  className,
  tabClassName,
  "data-ui": dataUi,
  "data-region": dataRegion,
}: SbUnderlineTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-ui={dataUi}
      data-region={dataRegion}
      className={cn(
        "flex min-w-0 flex-nowrap items-stretch self-stretch gap-4 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        const triggerClass = underlineTabTriggerClass({
          active,
          size,
          underlineHover,
          className: tabClassName,
        });

        const trigger = item.href ? (
          <Link
            key={item.id}
            id={item.tabId}
            href={item.href}
            role="tab"
            aria-selected={active}
            aria-controls={item.panelId}
            onClick={() => onValueChange?.(item.id)}
            className={triggerClass}
          >
            {item.label}
          </Link>
        ) : (
          <button
            key={item.id}
            id={item.tabId}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={item.panelId}
            onClick={() => onValueChange?.(item.id)}
            className={triggerClass}
          >
            {item.label}
          </button>
        );

        if (item.tooltip) {
          return (
            <SbTooltip key={item.id} content={item.tooltip} side={tooltipSide}>
              {trigger}
            </SbTooltip>
          );
        }

        return trigger;
      })}
    </div>
  );
}
