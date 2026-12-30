"use client";

import { usePathname } from "next/navigation";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import type { BettingPanelStreamTarget } from "@/types/sportbook";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P4.2 grid track width @ lg. */
export function BettingPanelGridSync({
  resultsDefaultStream,
}: {
  resultsDefaultStream?: BettingPanelStreamTarget | null;
}) {
  const { collapsed, activeStreams, resultsDefaultDismissed } =
    useBettingPanel();
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);
  const hasResultsDefaultStream =
    Boolean(resultsDefaultStream) && !resultsDefaultDismissed;
  const rightEmpty =
    isResultsRoute && !hasResultsDefaultStream && activeStreams.length === 0;
  const effectiveCollapsed = isResultsRoute ? false : collapsed;

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute(
      "data-right-collapsed",
      effectiveCollapsed ? "true" : "false",
    );
    if (rightEmpty) {
      grid.setAttribute("data-right-empty", "true");
    } else {
      grid.removeAttribute("data-right-empty");
    }
    return () => {
      grid.removeAttribute("data-right-collapsed");
      grid.removeAttribute("data-right-empty");
    };
  }, [effectiveCollapsed, rightEmpty]);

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
