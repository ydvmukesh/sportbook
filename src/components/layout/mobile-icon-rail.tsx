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
      data-sb-region="mobile-icon-rail"
      className={cn(
        layoutColumnMobileLeft,
        "flex min-h-0 w-sb-mobile-icon-rail max-w-sb-mobile-icon-rail shrink-0 flex-col border-r border-white/12 bg-sb-nav-mid text-sb-text-on-nav",
      )}
    >
      <nav
        aria-label={t(locale, "mobile.iconRailLabel")}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ul className="m-0 flex list-none flex-col gap-sb-1 overflow-y-auto py-sb-1">
          {shortcuts.map((item) => {
            const selected = selectedSportId === item.id;
            const label = t(locale, item.labelKey);
            return (
              <li key={item.id}>
                <SbTooltip content={label} side="right">
                  <button
                    type="button"
                    aria-label={label}
                    aria-current={selected ? "page" : undefined}
                    data-sb-sport-id={item.id}
                    onClick={() => setSelectedSportId(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-center border-0 bg-transparent py-sb-2",
                      "hover:bg-sb-nav-control focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sb-text-on-nav",
                      selected &&
                        "bg-sb-nav-control shadow-[inset_3px_0_0_0_var(--sb-color-accent-cta)]",
                    )}
                  >
                    <SidebarSportIcon
                      token={item.iconToken}
                      className="h-5 w-5 shrink-0 text-sb-text-on-nav"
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