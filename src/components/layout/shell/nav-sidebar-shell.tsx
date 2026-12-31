"use client";

import { NavSidebarCollapseButton } from "@/components/layout/shell/nav-sidebar-collapse-button";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { layoutColumnLeft } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import type { ReactNode } from "react";
import { useState } from "react";

type NavSidebarShellProps = {
  locale: Locale;
  collapsed: boolean;
  /** Upper deck (favorites, promos, etc.) — populated in P3.3–P3.7 */
  deck?: ReactNode;
  /** Compact 32px icon rail shown when collapsed and not hover-peeking */
  collapsedRail?: ReactNode;
  /** Hide the top `Collapse block` toolbar (used on `/[locale]/results`). */
  hideToolbar?: boolean;
  /** Primary scrollable panel (sports tree in P3.8+) */
  children: ReactNode;
};

const collapsedPeekPanelHoverLg = [
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:absolute",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:top-0",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:left-0",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:z-40",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:box-border",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:flex",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:max-h-[var(--sidebar-max-height)]",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:w-sidebar",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:flex-col",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:pr-1",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:bg-sidebar-column",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:pointer-events-auto",
] as const;

const collapsedPeekPanelFocusLg = [
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:absolute",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:top-0",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:left-0",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:z-40",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:box-border",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:flex",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:max-h-[var(--sidebar-max-height)]",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:w-sidebar",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:flex-col",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:pr-1",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:bg-sidebar-column",
  "lg:group-data-[collapsed=true]/ls:group-focus-within/ls:pointer-events-auto",
] as const;

const collapsedHiddenUnlessExpanded = [
  "group-data-[collapsed=true]/ls:hidden",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:flex",
  "lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:max-h-[var(--sidebar-max-height)]",
  "lg:group-data-[collapsed=true]/ls:group-focus-within:flex",
] as const;

/**
 * P3.1 column shell + P3.2 collapse + lg hover peek (full expanded chrome, overlaps main).
 */
export function NavSidebarShell({
  locale,
  collapsed,
  deck,
  collapsedRail,
  hideToolbar = false,
  children,
}: NavSidebarShellProps) {
  const [hoverPeek, setHoverPeek] = useState(false);

  return (
    <aside
      data-layout-column="left"
      data-ui="nav-sidebar"
      data-collapsed={collapsed ? "true" : "false"}
      data-hover-peek={collapsed && hoverPeek ? "true" : "false"}
      aria-label={t(locale, "nav.normal.sidePanel")}
      className={cn(
        layoutColumnLeft,
        "group/ls min-h-0 shrink-0 self-stretch lg:fixed lg:left-[var(--layout-page-gutter-desktop)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-sidebar text-text-on-nav text-sm leading-base",
        "md:w-44 md:max-w-44 lg:w-full lg:max-w-none",
        "data-[collapsed=true]:w-collapsed-rail data-[collapsed=true]:max-w-collapsed-rail",
        "lg:data-[collapsed=true]:overflow-visible lg:data-[collapsed=true]:data-[hover-peek=true]:z-40 lg:data-[collapsed=true]:focus-within:z-40",
      )}
      onMouseEnter={() => {
        if (collapsed) setHoverPeek(true);
      }}
      onMouseLeave={() => setHoverPeek(false)}
    >
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-2",
          "lg:group-data-[collapsed=true]/ls:relative lg:group-data-[collapsed=true]/ls:overflow-visible",
        )}
        data-region="nav-sidebar-inner"
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            ...collapsedPeekPanelHoverLg,
            ...collapsedPeekPanelFocusLg,
          )}
          data-region="nav-sidebar-panel"
        >
          <SbScrollArea
            orientation="vertical"
            type="auto"
            tone="dark"
            reserveVerticalGutter={!collapsed || hoverPeek}
            className={cn(
              "min-h-0 max-h-[var(--sidebar-max-height)] flex-1",
              collapsed && !hoverPeek && "[&>[data-ui=sb-scrollbar-vertical]]:hidden",
              (!collapsed || hoverPeek) &&
              "mr-[calc((var(--scrollbar-size)+var(--scrollbar-gap))*-1)]",
            )}
            viewportClassName={cn(
              "flex flex-col",
              collapsed && !hoverPeek && "!pr-0",
            )}
          >
            {!hideToolbar ? (
              <div
                className="mb-2 flex min-h-8 shrink-0 items-center"
                data-region="nav-sidebar-toolbar"
              >
                <NavSidebarCollapseButton
                  locale={locale}
                  collapsed={collapsed}
                  hoverPeek={hoverPeek}
                />
              </div>
            ) : null}
            {collapsedRail ? (
              <div className="hidden min-h-0 flex-1 flex-col gap-1.5 group-data-[collapsed=true]/ls:flex lg:group-data-[collapsed=true]/ls:group-data-[hover-peek=true]/ls:hidden lg:group-data-[collapsed=true]/ls:group-focus-within/ls:hidden">
                {collapsedRail}
              </div>
            ) : null}
            <div
              className={cn(
                "flex flex-col gap-2",
                ...collapsedHiddenUnlessExpanded,
              )}
              data-region="nav-sidebar-flyout"
            >
              {deck != null ? (
                <div
                  className="flex shrink-0 flex-col gap-2"
                  data-region="nav-sidebar-deck"
                >
                  {deck}
                </div>
              ) : null}
              <div
                className="flex flex-col text-text-primary"
                data-region="nav-sidebar-body"
              >
                {children}
              </div>
            </div>
          </SbScrollArea>
        </div>
      </div>
    </aside>
  );
}