"use client";

import { LeftSidebarCollapseButton } from "@/components/layout/left-sidebar-collapse-button";
import { layoutColumnLeft } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import type { ReactNode } from "react";
import { useState } from "react";

type LeftSidebarShellProps = {
  locale: Locale;
  collapsed: boolean;
  /** Upper deck (favorites, promos, etc.) — populated in P3.3–P3.7 */
  deck?: ReactNode;
  /** Primary scrollable panel (sports tree in P3.8+) */
  children: ReactNode;
};

const collapsedPeekPanelHoverLg = [
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:absolute",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:inset-y-0",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:left-0",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:z-40",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:box-border",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:flex",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:w-sb-sidebar",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:flex-col",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:pt-sb-1",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:px-sb-2",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:pb-sb-2",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:bg-sb-nav-mid",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:shadow-[4px_0_12px_rgb(0_0_0_/_18%)]",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:pointer-events-auto",
] as const;

const collapsedPeekPanelFocusLg = [
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:absolute",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:inset-y-0",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:left-0",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:z-40",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:box-border",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:flex",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:w-sb-sidebar",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:flex-col",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:pt-sb-1",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:px-sb-2",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:pb-sb-2",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:bg-sb-nav-mid",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:shadow-[4px_0_12px_rgb(0_0_0_/_18%)]",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within/ls:pointer-events-auto",
] as const;

const collapsedHiddenUnlessExpanded = [
  "group-data-[sb-collapsed=true]/ls:hidden",
  "lg:group-data-[sb-collapsed=true]/ls:group-data-[sb-hover-peek=true]/ls:flex",
  "lg:group-data-[sb-collapsed=true]/ls:group-focus-within:flex",
] as const;

/**
 * P3.1 column shell + P3.2 collapse + lg hover peek (full expanded chrome, overlaps main).
 */
export function LeftSidebarShell({
  locale,
  collapsed,
  deck,
  children,
}: LeftSidebarShellProps) {
  const [hoverPeek, setHoverPeek] = useState(false);

  return (
    <aside
      data-layout-column="left"
      data-sb="left-sidebar"
      data-sb-collapsed={collapsed ? "true" : "false"}
      data-sb-hover-peek={collapsed && hoverPeek ? "true" : "false"}
      aria-label={t(locale, "nav.sidePanel")}
      className={cn(
        layoutColumnLeft,
        "group/ls min-h-0 shrink-0 self-stretch bg-sb-nav-mid text-sb-text-on-nav text-sb-sm leading-sb-base",
        "md:w-44 md:max-w-44 lg:w-full lg:max-w-none",
        "data-[sb-collapsed=true]:w-sb-mobile-icon-rail data-[sb-collapsed=true]:max-w-sb-mobile-icon-rail",
        "lg:data-[sb-collapsed=true]:relative lg:data-[sb-collapsed=true]:overflow-visible",
      )}
      onMouseEnter={() => {
        if (collapsed) setHoverPeek(true);
      }}
      onMouseLeave={() => setHoverPeek(false)}
    >
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-sb-2 pt-sb-1 px-sb-2 pb-sb-2",
          "lg:group-data-[sb-collapsed=true]/ls:relative lg:group-data-[sb-collapsed=true]/ls:overflow-visible",
        )}
        data-sb-region="left-sidebar-inner"
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            ...collapsedPeekPanelHoverLg,
            ...collapsedPeekPanelFocusLg,
          )}
          data-sb-region="left-sidebar-panel"
        >
          <div
            className="flex min-h-9 shrink-0 items-center"
            data-sb-region="left-sidebar-toolbar"
          >
            <LeftSidebarCollapseButton
              locale={locale}
              collapsed={collapsed}
              hoverPeek={hoverPeek}
            />
          </div>
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col gap-sb-2",
              ...collapsedHiddenUnlessExpanded,
            )}
            data-sb-region="left-sidebar-flyout"
          >
            <div
              className={cn(
                "flex shrink-0 flex-col gap-sb-2",
                ...collapsedHiddenUnlessExpanded,
              )}
              data-sb-region="left-sidebar-deck"
            >
              {deck}
            </div>
            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col overflow-hidden",
                ...collapsedHiddenUnlessExpanded,
              )}
              data-sb-region="left-sidebar-body"
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}