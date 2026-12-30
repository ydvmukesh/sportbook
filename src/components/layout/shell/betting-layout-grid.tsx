import type { ReactNode } from "react";
import { bettingLayoutGridClassName } from "@/lib/betting-layout-classes";

type BettingLayoutGridProps = {
  children: ReactNode;
};

/**
 * P2.2 — mobile/tablet grid/flex; @lg fixed side rails + main scrollport to viewport right edge.
 */
export function BettingLayoutGrid({ children }: BettingLayoutGridProps) {
  return (
    <div data-layout="betting-grid" className={bettingLayoutGridClassName()}>
      {children}
    </div>
  );
}
