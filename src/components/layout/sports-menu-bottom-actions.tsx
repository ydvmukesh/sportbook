"use client";

import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuSubLink } from "@/types/sportbook";

const DEFAULT_LINKS: SportMenuSubLink[] = [
  { id: "statistics", labelKey: "sidebar.normal.sportMenuStatistics", href: "/en/statistic" },
  { id: "results", labelKey: "sidebar.normal.sportMenuResults", href: "/en/results" },
];

const actionClass = cn(
  "block w-full rounded-lg border-0 text-center text-md  uppercase min-h-8 flex items-center justify-center",
  "p-1 text-sidebar-sport-sublink-text bg-sidebar-sport-sublink-bg",
  "hover:bg-sidebar-sport-sublink-bg-hover",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
);

type SportsMenuBottomActionsProps = {
  locale: Locale;
  links?: SportMenuSubLink[];
};

/** Reference `left-side-bottom-buttons` — fixed below scrollable sports tree. */
export function SportsMenuBottomActions({
  locale,
  links = DEFAULT_LINKS,
}: SportsMenuBottomActionsProps) {
  if (links.length === 0) {
    return null;
  }

  return (
    <div
      className="shrink-0 border-t border-border-list bg-sidebar-menu-section-band p-2 px-2 pb-2.5"
      data-ui="sports-menu-bottom-actions"
    >
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {links.map((link) => (
          <li key={link.id}>
            <a href={link.href} className={actionClass}>
              {t(locale, link.labelKey)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}