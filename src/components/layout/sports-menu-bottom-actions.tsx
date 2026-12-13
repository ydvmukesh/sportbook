"use client";

import { SbButton } from "@/components/ui/sb-button";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuSubLink } from "@/types/sportbook";

const DEFAULT_LINKS: SportMenuSubLink[] = [
  { id: "statistics", labelKey: "sidebar.normal.sportMenuStatistics", href: "/en/statistic" },
  { id: "results", labelKey: "sidebar.normal.sportMenuResults", href: "/en/results" },
];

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
            <SbButton
              href={link.href}
              variant="subtle"
              className="w-full rounded-lg uppercase"
            >
              {t(locale, link.labelKey)}
            </SbButton>
          </li>
        ))}
      </ul>
    </div>
  );
}