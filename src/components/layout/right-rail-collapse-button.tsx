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

const toggleBase = cn(
  "flex cursor-pointer items-center justify-center gap-sb-2 rounded-sb-sm border-0",
  "bg-sb-nav-toggle-bg p-sb-2 px-sb-3 text-sb-sm leading-sb-base text-sb-nav-toggle-text",
  "hover:bg-sb-nav-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-text-on-nav",
);

function ChevronDoubleLeftIcon() {
  return (
    <svg
      viewBox="0 0 448 512"
      className="h-3.5 w-3.5 shrink-0"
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
      className="h-3.5 w-3.5 shrink-0"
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

  const collapseExpandLabel = t(locale, "shell.collapseSidebarToggle");

  if (collapsed) {
    return (
      <SbTooltip content={collapseExpandLabel} side="left">
        <button
          type="button"
          className={cn(toggleBase, "w-auto min-h-8 p-sb-2")}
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

  const label = t(locale, "shell.collapseBlock");

  return (
    <button
      type="button"
      className={cn(toggleBase, "w-full")}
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