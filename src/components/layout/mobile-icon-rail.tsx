"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { layoutColumnMobileLeft } from "@/lib/betting-layout-classes";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuNode } from "@/types/sportbook";

type MobileIconRailProps = {
  locale: Locale;
  items: SportMenuNode[];
};

const MOBILE_RAIL_LIMIT = 9;

/** P3.11 — collapsed sports icon rail @ `< md` (reference mobile.webp). */
export function MobileIconRail({ locale, items }: MobileIconRailProps) {
  const { selectedSportId, setSelectedSportId } = useSportsNav();

  const shortcuts = items.slice(0, MOBILE_RAIL_LIMIT);

  return (
    <aside
      data-layout-column="mobile-left"
      data-region="mobile-icon-rail"
      className={cn(
        layoutColumnMobileLeft,
        "flex min-h-0 w-mobile-icon-rail max-w-mobile-icon-rail shrink-0 flex-col border-r border-nav-chrome-fg/12 bg-nav-mid text-text-on-nav",
      )}
    >
      <nav
        aria-label={t(locale, "mobile.normal.iconRailLabel")}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ul className="m-0 flex list-none flex-col gap-1 overflow-y-auto py-1">
          {shortcuts.map((item) => {
            const selected = selectedSportId === item.id;
            const label = t(locale, item.labelKey);
            return (
              <li key={item.id}>
                <SbTooltip content={label} side="auto">
                  <button
                    type="button"
                    aria-label={label}
                    aria-current={selected ? "page" : undefined}
                    data-sport-id={item.id}
                    onClick={() => setSelectedSportId(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-center border-0 bg-transparent py-2",
                      "hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-on-nav",
                      selected &&
                        "bg-nav-control shadow-[inset_3px_0_0_0_var(--color-accent-cta)]",
                    )}
                  >
                    <SidebarSportIcon
                      token={item.iconToken}
                      className="h-5 w-5 shrink-0 text-text-on-nav"
                    />
                  </button>
                </SbTooltip>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}