"use client";

import { useRightRail } from "@/components/layout/right-rail-provider";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P4.2 grid track width @ lg. */
export function RightRailGridSync() {
  const { collapsed } = useRightRail();

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-sb-right-collapsed", collapsed ? "true" : "false");
    return () => {
      grid.removeAttribute("data-sb-right-collapsed");
    };
  }, [collapsed]);

  return null;
}