"use client";

import { IconBroadcast } from "@tabler/icons-react";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type { SidebarSportsMenuMode } from "@/types/sportbook";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LeftSidebarSportsMenuTabsProps = {
  locale: Locale;
};

function LiveSignalIcon({ active }: { active: boolean }) {
  return (
    <IconBroadcast
      className={cn(
        "h-4 w-4 shrink-0",
        active ? "text-accent-cta" : "text-current",
      )}
      stroke={1.75}
      aria-hidden
    />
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