"use client";

import { BettingDashboard } from "@/components/dashboard/betting-dashboard";
import { useRightRail } from "@/components/layout/shell/right-rail-provider";
import type { DashboardFeed, Locale } from "@/types/sportbook";

type BettingDashboardWithRailProps = {
  locale: Locale;
  feed: DashboardFeed;
};

/** ARCH-006 bridge — only dashboard module that may import layout providers. */
export function BettingDashboardWithRail({
  locale,
  feed,
}: BettingDashboardWithRailProps) {
  const { openStream } = useRightRail();
  return (
    <BettingDashboard locale={locale} feed={feed} onOpenStream={openStream} />
  );
}