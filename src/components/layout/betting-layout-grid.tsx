"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { bettingLayoutGridClassName } from "@/lib/betting-layout-classes";

type BettingLayoutGridProps = {
  children: ReactNode;
};

function nodeCanScrollY(node: HTMLElement) {
  if (node.scrollHeight <= node.clientHeight + 1) return false;
  if (node.hasAttribute("data-radix-scroll-area-viewport")) return true;
  const overflowY = getComputedStyle(node).overflowY;
  return overflowY === "auto" || overflowY === "scroll";
}

function nestedScrollerConsumes(target: EventTarget | null, root: HTMLElement, deltaY: number) {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== root) {
    if (nodeCanScrollY(node)) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * P2.2 — desktop: 5-track grid (sidebar | 12px | main | 8px | right rail).
 * Gutter tracks show page background between columns.
 * Desktop wheel outside the main column is forwarded so gutters and rails still move the listing.
 */
export function BettingLayoutGrid({ children }: BettingLayoutGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const onWheel = (event: WheelEvent) => {
      if (window.innerWidth < 1024 || event.deltaY === 0) return;
      const main = grid.querySelector('[data-layout-column="main"]');
      if (!(main instanceof HTMLElement)) return;
      if (main.contains(event.target as Node)) return;
      if (nestedScrollerConsumes(event.target, grid, event.deltaY)) return;
      const max = main.scrollHeight - main.clientHeight;
      if (max <= 0) return;
      const next = Math.min(max, Math.max(0, main.scrollTop + event.deltaY));
      if (next === main.scrollTop) return;
      main.scrollTop = next;
      event.preventDefault();
    };

    grid.addEventListener("wheel", onWheel, { passive: false });
    return () => grid.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={gridRef}
      data-layout="betting-grid"
      className={bettingLayoutGridClassName()}
    >
      {children}
    </div>
  );
}
