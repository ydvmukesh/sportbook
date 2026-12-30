"use client";

import { IconChevronDown } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

function NavAngleIcon({ expanded }: { expanded: boolean }) {
  return (
    <IconChevronDown
      className={`size-4 shrink-0 opacity-90 transition-transform ${expanded ? "rotate-180" : ""}`}
      stroke={2}
      aria-hidden
    />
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
    ? t(locale, "sidebar.normal.collapseSection")
    : t(locale, "sidebar.normal.expandSection");

  return (
    <SbTooltip content={actionLabel} align="end">
      <button
        type="button"
        className={cn(
          "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-black/25 bg-transparent",
          "text-text-on-nav hover:bg-black/10",
          "focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-text-on-nav",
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