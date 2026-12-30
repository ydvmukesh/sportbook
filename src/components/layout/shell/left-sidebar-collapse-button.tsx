"use client";

import { IconChevronsLeft, IconChevronsRight } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useLeftSidebar } from "@/components/layout/shell/left-sidebar-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LeftSidebarCollapseButtonProps = {
  locale: Locale;
  collapsed: boolean;
  hoverPeek: boolean;
};

function ChevronDoubleLeftIcon() {
  return <IconChevronsLeft className="size-4 shrink-0" stroke={2} aria-hidden />;
}

function ChevronDoubleRightIcon() {
  return <IconChevronsRight className="size-4 shrink-0" stroke={2} aria-hidden />;
}

export function LeftSidebarCollapseButton({
  locale,
  collapsed,
  hoverPeek,
}: LeftSidebarCollapseButtonProps) {
  const { toggleCollapsed } = useLeftSidebar();

  const showRailOnly = collapsed && !hoverPeek;
  const showPinBlock = collapsed && hoverPeek;
  const showCollapseBlock = !collapsed;

  const label = showPinBlock
    ? t(locale, "shell.normal.pinBlock")
    : showCollapseBlock
      ? t(locale, "shell.normal.collapseBlock")
      : t(locale, "shell.normal.expandBlock");

  const tooltipLabel = showRailOnly
    ? t(locale, "shell.normal.expandBlock")
    : showPinBlock
      ? t(locale, "shell.normal.pinBlock")
      : null;

  return (
    <SbTooltip
      content={tooltipLabel}
      disableTooltip={!tooltipLabel}
    >
      <button
        type="button"
        className={cn(
          "flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border-0",
          "min-h-8 rounded-lg bg-nav-toggle-bg p-2 px-2 text-sm font-medium leading-base text-nav-toggle-text",
          "hover:bg-primary-emphasis hover:text-text-on-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
          showRailOnly && "px-0",
        )}
        aria-label={label}
        aria-expanded={!collapsed}
        onClick={(event) => {
          toggleCollapsed();
          event.currentTarget.blur();
        }}
      >
        {showCollapseBlock || showPinBlock ? <ChevronDoubleLeftIcon /> : null}
        <span className={cn(showRailOnly ? "sr-only" : "truncate")}>
          {label}
        </span>
        {showRailOnly ? <ChevronDoubleRightIcon /> : null}
      </button>
    </SbTooltip>
  );
}