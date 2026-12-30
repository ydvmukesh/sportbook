"use client";

import { LeftSidebarSectionToggle } from "@/components/layout/left-sidebar/left-sidebar-section-toggle";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { useId, useState, type ReactNode } from "react";

type LeftSidebarDeckSectionProps = {
  locale: Locale;
  /** `data-region` value for e2e / debugging */
  region: string;
  /** Message key for row title and section `aria-label` (used when `title` is omitted). */
  titleMessageKey?: string;
  /** Direct title node (alternative to `titleMessageKey`). */
  title?: ReactNode;
  icon: ReactNode;
  /** Optional control cluster before the angle toggle (e.g. Top Games stepper). */
  trailing?: ReactNode;
  children?: ReactNode;
  defaultExpanded?: boolean;
  /** Whether the section can be collapsed via the chevron toggle (default true). */
  collapsible?: boolean;
  /** Stacked deck band (no per-row outer radius). */
  stacked?: boolean;
};

/**
 * Shared collapsible deck row (title + icon + maximize/collapse toggle).
 * Expanded body is supplied per section via `children`.
 */
export function LeftSidebarDeckSection({
  locale,
  region,
  titleMessageKey,
  title,
  icon,
  trailing,
  children,
  defaultExpanded = false,
  collapsible = true,
  stacked = false,
}: LeftSidebarDeckSectionProps) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isExpanded = collapsible ? expanded : true;
  const resolvedTitle = title ?? (titleMessageKey ? t(locale, titleMessageKey) : "");
  const ariaLabel = typeof resolvedTitle === "string" ? resolvedTitle : region;

  const toggleExpanded = () => setExpanded((open) => !open);

  return (
    <section
      data-region={region}
      aria-label={ariaLabel}
      className={cn(
        "flex flex-col",
        stacked || (isExpanded && children != null) ? "gap-0" : "gap-1",
      )}
    >
      <div
        className={cn(
          "flex items-stretch overflow-hidden bg-sidebar-deck-row",
          !stacked &&
            (isExpanded && children != null
              ? "rounded-t-lg shadow-[var(--shadow-deck-inset-ring)]"
              : "rounded-lg shadow-[var(--shadow-deck-inset-ring)]"),
        )}
      >
        {collapsible ? (
          <button
            type="button"
            className={cn(
              "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent",
              "min-h-8 p-2 text-left text-md font-normal text-text-on-nav",
              "hover:bg-black/10 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-text-on-nav",
            )}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={toggleExpanded}
          >
            {icon}
            <span className="truncate">{resolvedTitle}</span>
          </button>
        ) : (
          <div className="flex min-h-8 min-w-0 flex-1 items-center gap-2 p-2 text-left text-md font-normal text-text-on-nav">
            {icon}
            <span className="truncate">{resolvedTitle}</span>
          </div>
        )}
        {trailing}
        {collapsible ? (
          <LeftSidebarSectionToggle
            locale={locale}
            expanded={isExpanded}
            controlsId={panelId}
            onToggle={toggleExpanded}
          />
        ) : null}
      </div>
      {isExpanded && children != null ? (
        <div id={panelId} className="flex flex-col gap-1">
          {children}
        </div>
      ) : null}
    </section>
  );
}