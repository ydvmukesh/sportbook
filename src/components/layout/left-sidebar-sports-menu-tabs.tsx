"use client";

import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import {
  type SidebarSportsMenuMode,
  useSportsNav,
} from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LeftSidebarSportsMenuTabsProps = {
  locale: Locale;
};

function LiveSignalIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn(
        "h-4 w-4 shrink-0",
        active ? "text-accent-cta" : "text-current",
      )}
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M14.75 8a6.75 6.75 0 0 0-1.98-4.77.75.75 0 0 0-1.06 1.06 5.25 5.25 0 0 1 0 7.42.75.75 0 0 0 1.06 1.06A6.75 6.75 0 0 0 14.75 8ZM1.76 10.58a6.75 6.75 0 0 1 1.47-7.35.75.75 0 0 1 1.06 1.06 5.25 5.25 0 0 0 0 7.42.75.75 0 0 1-1.06 1.06 6.75 6.75 0 0 1-1.47-2.19ZM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
      />
    </svg>
  );
}

export function LeftSidebarSportsMenuTabs({
  locale,
}: LeftSidebarSportsMenuTabsProps) {
  const { menuMode, setMenuMode } = useSportsNav();

  return (
    <SbSegmentedTabs
      data-region="left-sidebar-sports-menu-tabs"
      layout="flush"
      ariaLabel={t(locale, "sidebar.normal.sportsMenuTabs")}
      className="shrink-0"
      value={menuMode}
      onValueChange={(id) => setMenuMode(id as SidebarSportsMenuMode)}
      items={[
        {
          id: "live",
          tooltip: t(locale, "sidebar.normal.liveTabTooltip"),
          label: (
            <>
              <LiveSignalIcon active={menuMode === "live"} />
              <span>{t(locale, "nav.normal.live")}</span>
            </>
          ),
        },
        {
          id: "sports",
          tooltip: t(locale, "sidebar.normal.sportsTabTooltip"),
          label: <span>{t(locale, "nav.normal.sports")}</span>,
        },
      ]}
    />
  );
}