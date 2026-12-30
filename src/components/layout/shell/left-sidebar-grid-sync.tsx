"use client";

import { usePathname } from "next/navigation";
import { useLeftSidebar } from "@/components/layout/shell/left-sidebar-provider";
import { useResultsState } from "@/components/results/results-provider";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P3.2 grid track width @ lg. */
export function LeftSidebarGridSync() {
  const { collapsed } = useLeftSidebar();
  const { activeTab } = useResultsState();
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);
  const leftEmpty = isResultsRoute && activeTab === "zone";

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-left-collapsed", collapsed ? "true" : "false");
    if (leftEmpty) {
      grid.setAttribute("data-left-empty", "true");
    } else {
      grid.removeAttribute("data-left-empty");
    }
    return () => {
      grid.removeAttribute("data-left-collapsed");
      grid.removeAttribute("data-left-empty");
    };
  }, [collapsed, leftEmpty]);

  return null;
}