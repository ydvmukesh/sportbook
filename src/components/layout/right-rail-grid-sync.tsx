"use client";

import { useRightRail } from "@/components/layout/right-rail-provider";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P4.2 grid track width @ lg. */
export function RightRailGridSync() {
  const { collapsed } = useRightRail();

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-right-collapsed", collapsed ? "true" : "false");
    return () => {
      grid.removeAttribute("data-right-collapsed");
    };
  }, [collapsed]);

  /**
   * `--layout-scrollbar-gutter` defaults to 15px (classic scrollbars). Overlay
   * scrollbars (macOS, mobile) reserve 0px, which shifted the fixed right rail
   * over the main column and left extra space on its right. Measure the main
   * scrollport's real gutter and override the token.
   */
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('[data-layout-column="main"]');
    if (!main) return;
    const root = document.documentElement;

    const sync = () => {
      const gutter = Math.max(0, main.offsetWidth - main.clientWidth);
      root.style.setProperty("--layout-scrollbar-gutter", `${gutter}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(main);
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      root.style.removeProperty("--layout-scrollbar-gutter");
    };
  }, []);

  return null;
}
