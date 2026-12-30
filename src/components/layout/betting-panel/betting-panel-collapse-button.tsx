"use client";

import { IconChevronsLeft, IconChevronsRight } from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type BettingPanelCollapseButtonProps = {
  locale: Locale;
  collapsed: boolean;
};

/** Match left `NavSidebarCollapseButton` — USER-CORRECTIONS collapse lock. */
const toggleBase = cn(
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0",
  "h-control min-h-control bg-primary-hover p-2 px-3 text-sm font-medium leading-base text-nav-toggle-text",
  "hover:bg-primary-emphasis hover:text-text-on-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

export function BettingPanelCollapseButton({
  locale,
  collapsed,
}: BettingPanelCollapseButtonProps) {
  const { toggleCollapsed, expand } = useBettingPanel();

  const collapseExpandLabel = t(locale, "shell.normal.collapseSidebarToggle");

  if (collapsed) {
    return (
      <SbTooltip content={collapseExpandLabel} side="auto" align="end">
        <button
          type="button"
          className={cn(toggleBase, "px-0")}
          aria-label={collapseExpandLabel}
          aria-expanded={false}
          onClick={(event) => {
            expand();
            event.currentTarget.blur();
          }}
        >
          <IconChevronsLeft className="size-4 shrink-0" stroke={2} aria-hidden />
        </button>
      </SbTooltip>
    );
  }

  const label = t(locale, "shell.normal.collapseBlock");

  return (
    <button
      type="button"
      className={toggleBase}
      aria-label={label}
      aria-expanded
      onClick={(event) => {
        toggleCollapsed();
        event.currentTarget.blur();
      }}
    >
      <span className="truncate">{label}</span>
      <IconChevronsRight className="size-4 shrink-0" stroke={2} aria-hidden />
    </button>
  );
}
