"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useLeftSidebar } from "@/components/layout/left-sidebar-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LeftSidebarCollapseButtonProps = {
  locale: Locale;
  collapsed: boolean;
  hoverPeek: boolean;
};

function ChevronDoubleLeftIcon() {
  return (
    <svg
      viewBox="0 0 448 512"
      className="h-3 w-3 shrink-0"
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M390 474 181 265c-5-5-5-13 0-17L390 38c5-5 13-5 17 0l20 20c5 5 5 12 0 17L246 256l181 181c5 5 5 12 0 17l-20 20c-4 5-12 5-17 0zm-143 0l20-20c5-5 5-12 0-17L86 256 267 75c5-5 5-12 0-17l-20-20c-4-5-12-5-17 0L21 248c-5 4-5 12 0 17l209 209c5 5 13 5 17 0z"
      />
    </svg>
  );
}

function ChevronDoubleRightIcon() {
  return (
    <svg
      viewBox="0 0 448 512"
      className="h-3 w-3 shrink-0"
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M58 38 209 210c5 4 5 12 0 17L58 474c-5 5-13 5-17 0l-20-20c-5-5-5-12 0-17l181-181L21 75c-5-5-5-12 0-17l20-20c4-5 12-5 17 0zm143 0-20 20c-5 5-5 12 0 17l181 181-181 181c-5 5-5 12 0 17l20 20c4 5 12 5 17 0l209-209c5-5 5-13 0-17L218 38c-5-5-13-5-17 0z"
      />
    </svg>
  );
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
          "min-h-8 rounded-lg bg-nav-toggle-bg p-2 px-3 text-sm font-medium leading-base text-nav-toggle-text",
          "hover:bg-primary-emphasis hover:text-text-on-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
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