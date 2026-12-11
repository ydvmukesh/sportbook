"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

function NavAngleIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 32 19"
      className={`h-2.5 w-4 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M15.2 18.6.4 4c-.5-.5-.5-1.1 0-1.6l1.9-2c.5-.5 1.3-.5 1.7 0l12 11.8L28 .4c.4-.5 1.2-.5 1.7 0l2 2c.4.5.4 1 0 1.6L17 18.6c-.5.5-1.3.5-1.7 0Z"
      />
    </svg>
  );
}

type LeftSidebarSectionToggleProps = {
  locale: Locale;
  expanded: boolean;
  controlsId: string;
  onToggle: () => void;
};

/** Deck section angle control — Maximize / Collapse with accessible tooltip. */
export function LeftSidebarSectionToggle({
  locale,
  expanded,
  controlsId,
  onToggle,
}: LeftSidebarSectionToggleProps) {
  const actionLabel = expanded
    ? t(locale, "sidebar.collapseSection")
    : t(locale, "sidebar.expandSection");

  return (
    <SbTooltip content={actionLabel} side="left">
      <button
        type="button"
        className={cn(
          "flex w-9 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-white/15 bg-black/10",
          "text-sb-text-on-nav hover:bg-black/20",
          "focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-sb-text-on-nav",
        )}
        aria-expanded={expanded}
        aria-controls={controlsId}
        aria-label={actionLabel}
        onClick={onToggle}
      >
        <NavAngleIcon expanded={expanded} />
      </button>
    </SbTooltip>
  );
}