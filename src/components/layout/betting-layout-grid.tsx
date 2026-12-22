import type { ReactNode } from "react";
import { bettingLayoutGridClassName } from "@/lib/betting-layout-classes";

type BettingLayoutGridProps = {
  children: ReactNode;
};

/**
 * P2.2 — desktop: 5-track grid (sidebar | 12px | main | 8px | right rail).
 * Gutter tracks show page background between columns.
 * Page scroll stays on the window so the desktop scrollbar sits at the viewport edge.
 */
export function BettingLayoutGrid({ children }: BettingLayoutGridProps) {
  return (
    <div data-layout="betting-grid" className={bettingLayoutGridClassName()}>
      {children}
    </div>
  );
}
