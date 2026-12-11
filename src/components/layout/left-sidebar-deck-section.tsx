"use client";

import { LeftSidebarSectionToggle } from "@/components/layout/left-sidebar-section-toggle";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { useId, useState, type ReactNode } from "react";

type LeftSidebarDeckSectionProps = {
  locale: Locale;
  /** `data-sb-region` value for e2e / debugging */
  region: string;
  /** Message key for row title and section `aria-label` */
  titleMessageKey: string;
  icon: ReactNode;
  /** Optional control cluster before the angle toggle (e.g. Top Games stepper). */
  trailing?: ReactNode;
  children?: ReactNode;
  defaultExpanded?: boolean;
};

/**
 * Shared collapsible deck row (title + icon + maximize/collapse toggle).
 * Expanded body is supplied per section via `children`.
 */
export function LeftSidebarDeckSection({
  locale,
  region,
  titleMessageKey,
  icon,
  trailing,
  children,
  defaultExpanded = false,
}: LeftSidebarDeckSectionProps) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const sectionLabel = t(locale, titleMessageKey);

  const toggleExpanded = () => setExpanded((open) => !open);

  return (
    <section
      data-sb-region={region}
      aria-label={sectionLabel}
      className="flex flex-col gap-sb-1"
    >
      <div className="flex items-stretch overflow-hidden rounded-sb-lg bg-sb-sidebar-deck-row shadow-[inset_0_0_0_1px_rgb(0_0_0_/_12%)]">
        <button
          type="button"
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-sb-2 border-0 bg-transparent",
            "p-sb-2 px-sb-3 text-left text-sb-sm font-medium text-sb-text-on-nav",
            "hover:bg-black/10 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-sb-text-on-nav",
          )}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={toggleExpanded}
        >
          {icon}
          <span className="truncate">{sectionLabel}</span>
        </button>
        {trailing}
        <LeftSidebarSectionToggle
          locale={locale}
          expanded={expanded}
          controlsId={panelId}
          onToggle={toggleExpanded}
        />
      </div>
      {expanded && children != null ? (
        <div id={panelId} className="flex flex-col gap-sb-1">
          {children}
        </div>
      ) : null}
    </section>
  );
}