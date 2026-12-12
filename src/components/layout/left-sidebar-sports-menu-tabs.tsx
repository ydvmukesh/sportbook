"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import {
  type SidebarSportsMenuMode,
  useSportsNav,
} from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import type { ReactNode } from "react";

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

function SportsMenuTab({
  locale,
  mode,
  active,
  onSelect,
  children,
}: {
  locale: Locale;
  mode: SidebarSportsMenuMode;
  active: boolean;
  onSelect: (mode: SidebarSportsMenuMode) => void;
  children: ReactNode;
}) {
  const tabLabel = mode === "live" ? t(locale, "nav.live") : t(locale, "nav.sports");

  return (
    <label className="group flex min-w-0 flex-1 cursor-pointer" aria-label={tabLabel}>
      <input
        type="radio"
        name="sport_menu_active_tab"
        className="sr-only"
        checked={active}
        onChange={() => onSelect(mode)}
      />
      <SbTooltip content={tabLabel} side="bottom" align="center">
        <span
          className={cn(
            "flex w-full items-center justify-center gap-2 border-b-2 px-3 py-2 text-md uppercase tracking-wide",
            "hover:bg-sidebar-tab-hover",
            active
              ? "border-b-accent-cta bg-sidebar-tab-live text-text-on-nav"
              : "border-b-transparent bg-sidebar-tab-sports-idle text-nav-toggle-text",
          )}
        >
          {children}
        </span>
      </SbTooltip>
    </label>
  );
}

export function LeftSidebarSportsMenuTabs({
  locale,
}: LeftSidebarSportsMenuTabsProps) {
  const { menuMode, setMenuMode } = useSportsNav();

  return (
    <div
      className="grid shrink-0 grid-cols-2 gap-0 overflow-hidden rounded-t-xl bg-sidebar-deck-row"
      data-region="left-sidebar-sports-menu-tabs"
      role="tablist"
      aria-label={t(locale, "sidebar.sportsMenuTabs")}
    >
      <SportsMenuTab
        locale={locale}
        mode="live"
        active={menuMode === "live"}
        onSelect={setMenuMode}
      >
        <LiveSignalIcon active={menuMode === "live"} />
        <span>{t(locale, "nav.live")}</span>
      </SportsMenuTab>
      <SportsMenuTab
        locale={locale}
        mode="sports"
        active={menuMode === "sports"}
        onSelect={setMenuMode}
      >
        <span>{t(locale, "nav.sports")}</span>
      </SportsMenuTab>
    </div>
  );
}