"use client";

import {
  IconBallFootball,
  IconChevronRight,
  IconHome,
  IconSearch,
  IconTrophy,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
export type MatchDashboardToolbarHeadTab = {
  id: string;
  label: string;
  tooltip: string;
  href?: string;
  isActive: boolean;
};

export type MatchDashboardToolbarHeadProps = {
  breadcrumbsAriaLabel: string;
  tabsAriaLabel: string;
  tabs: MatchDashboardToolbarHeadTab[];
  onSelectTab?: (tabId: string) => void;
  searchAriaLabel: string;
  searchPlaceholder: string;
};

/** P5.7 / P8 — primary toolbar band (breadcrumbs, route tabs, search). Presentational only. */
export function MatchDashboardToolbarHead({
  breadcrumbsAriaLabel,
  tabsAriaLabel,
  tabs,
  onSelectTab,
  searchAriaLabel,
  searchPlaceholder,
}: MatchDashboardToolbarHeadProps) {
  return (
    <div className="flex min-h-8 items-center gap-3 bg-primary px-3 text-text-on-nav rounded-t-md">
      <nav
        className="flex shrink-0 items-center gap-1.5 border-r border-white/15 pr-3"
        aria-label={breadcrumbsAriaLabel}
      >
        <IconHome className="size-4 text-text-on-nav" stroke={1.75} aria-hidden />
        <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
        <IconBallFootball className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
        <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
        <IconTrophy className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
      </nav>
      <div
        className="hidden min-w-0 flex-1 flex-nowrap items-center gap-4 overflow-x-auto overflow-y-hidden [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label={tabsAriaLabel}
      >
        {tabs.map((tab) => (
          <SbTooltip key={tab.id} content={tab.tooltip} side="top">
            <button
              type="button"
              role="tab"
              aria-selected={tab.isActive}
              onClick={() => onSelectTab?.(tab.id)}
              className={cn(
                "flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap border-0 border-b-[0.1875rem] border-transparent bg-transparent px-0 text-md font-medium",
                tab.isActive
                  ? "border-b-registration-submit-hover text-text-on-nav"
                  : "text-nav-toggle-text hover:text-text-on-nav",
              )}
            >
              {tab.label}
            </button>
          </SbTooltip>
        ))}
      </div>
      <label className="relative hidden min-w-0 shrink-0 lg:block">
        <span className="sr-only">{searchAriaLabel}</span>
        <input
          type="search"
          readOnly
          placeholder={searchPlaceholder}
          className="h-[1.75rem] w-[11.875rem] max-w-full rounded-md border border-white/15 bg-primary-hover pr-8 pl-2.5 text-sm text-text-on-nav placeholder:text-nav-toggle-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta"
        />
        <IconSearch
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-text-on-nav"
          stroke={2}
          aria-hidden
        />
      </label>
    </div>
  );
}