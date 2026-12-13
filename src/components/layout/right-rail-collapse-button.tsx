"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useRightRail } from "@/components/layout/right-rail-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RightRailCollapseButtonProps = {
  locale: Locale;
  collapsed: boolean;
};

/** Match left `LeftSidebarCollapseButton` — USER-CORRECTIONS collapse lock. */
const toggleBase = cn(
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0",
  "h-control min-h-control bg-primary-hover p-2 px-3 text-sm font-medium leading-base text-nav-toggle-text",
  "hover:bg-primary-emphasis hover:text-text-on-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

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

export function RightRailCollapseButton({
  locale,
  collapsed,
}: RightRailCollapseButtonProps) {
  const { toggleCollapsed, expand } = useRightRail();

  const collapseExpandLabel = t(locale, "shell.normal.collapseSidebarToggle");

  if (collapsed) {
    return (
      <SbTooltip content={collapseExpandLabel} side="auto">
        <button
          type="button"
          className={toggleBase}
          aria-label={collapseExpandLabel}
          aria-expanded={false}
          onClick={(event) => {
            expand();
            event.currentTarget.blur();
          }}
        >
          <ChevronDoubleLeftIcon />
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
      <ChevronDoubleRightIcon />
    </button>
  );
}