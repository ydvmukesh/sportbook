"use client";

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
        active ? "text-sb-accent-cta" : "text-current",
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
  return (
    <label
      className="group flex min-w-0 flex-1 cursor-pointer"
      aria-label={
        mode === "live" ? t(locale, "nav.live") : t(locale, "nav.sports")
      }
    >
      <input
        type="radio"
        name="sport_menu_active_tab"
        className="sr-only"
        checked={active}
        onChange={() => onSelect(mode)}
      />
      <span
        className={cn(
          "flex w-full items-center justify-center gap-sb-2 rounded-sb-sm py-2 px-sb-3 text-sb-sm font-semibold uppercase tracking-wide",
          active
            ? "bg-sb-sidebar-tab-live text-sb-text-on-nav"
            : "bg-sb-sidebar-tab-sports-idle text-sb-text-on-nav",
          "group-focus-within:outline-2 group-focus-within:-outline-offset-2 group-focus-within:outline-sb-text-on-nav",
        )}
      >
        {children}
      </span>
    </label>
  );
}

export function LeftSidebarSportsMenuTabs({
  locale,
}: LeftSidebarSportsMenuTabsProps) {
  const { menuMode, setMenuMode } = useSportsNav();

  return (
    <div
      className="grid shrink-0 grid-cols-2 gap-1 rounded-t-sb-xl bg-sb-champ-head p-[3px]"
      data-sb-region="left-sidebar-sports-menu-tabs"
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