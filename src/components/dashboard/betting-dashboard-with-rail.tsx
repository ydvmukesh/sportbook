"use client";

import type { ReactNode } from "react";
import { BettingDashboard } from "@/components/dashboard/betting-dashboard";
import { StreamActionProvider } from "@/components/dashboard/stream-action-context";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import type { DashboardFeed, Locale } from "@/types/sportbook";

type BettingDashboardWithRailProps = {
  locale: Locale;
  feed: DashboardFeed;
};

/** ARCH-006 bridge — only dashboard module that may import layout providers. */
export function DashboardStreamBridge({ children }: { children: ReactNode }) {
  const { activeStreams, openStream, closeStream } = useBettingPanel();
  return (
    <StreamActionProvider
      activeStreams={activeStreams}
      openStream={openStream}
      closeStream={closeStream}
    >
      {children}
    </StreamActionProvider>
  );
}

export function BettingDashboardWithRail({
  locale,
  feed,
}: BettingDashboardWithRailProps) {
  const { activeStreams, openStream, closeStream } = useBettingPanel();
  return (
    <StreamActionProvider
      activeStreams={activeStreams}
      openStream={openStream}
      closeStream={closeStream}
    >
      <BettingDashboard locale={locale} feed={feed} onOpenStream={openStream} />
    </StreamActionProvider>
  );
}
