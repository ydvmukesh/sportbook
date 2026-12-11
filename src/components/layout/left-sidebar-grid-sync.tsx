"use client";

import { useLeftSidebar } from "@/components/layout/left-sidebar-provider";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P3.2 grid track width @ lg. */
export function LeftSidebarGridSync() {
  const { collapsed } = useLeftSidebar();

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-sb-left-collapsed", collapsed ? "true" : "false");
    return () => {
      grid.removeAttribute("data-sb-left-collapsed");
    };
  }, [collapsed]);

  return null;
}