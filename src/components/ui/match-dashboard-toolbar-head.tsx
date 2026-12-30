"use client";

import {
  IconBallFootball,
  IconChevronRight,
  IconHome,
  IconTrophy,
} from "@tabler/icons-react";
import { SbSearchInput } from "@/components/ui/sb-search-input";
import { SbUnderlineTabs } from "@/components/ui/sb-underline-tabs";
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
  const activeTabId = tabs.find((tab) => tab.isActive)?.id ?? tabs[0]?.id ?? "";

  return (
    <div className="flex min-h-9 items-center gap-3 rounded-t-md bg-primary pl-3 pr-1.5 text-text-on-nav lg:h-9">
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
      <SbUnderlineTabs
        items={tabs.map((tab) => ({
          id: tab.id,
          label: tab.label,
          tooltip: tab.tooltip,
        }))}
        value={activeTabId}
        onValueChange={(tabId) => onSelectTab?.(tabId)}
        ariaLabel={tabsAriaLabel}
        size="sm"
        className="hidden flex-1 lg:flex"
      />
      <SbSearchInput
        readOnly
        placeholder={searchPlaceholder}
        ariaLabel={searchAriaLabel}
        className="hidden lg:block"
      />
    </div>
  );
}