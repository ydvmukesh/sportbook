"use client";

import { useState } from "react";
import type { DashboardFeed, Locale, BettingPanelStreamTarget } from "@/types/sportbook";
import { ChampionshipGroup } from "./championship-group";

type BettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
  onOpenStream?: (item: BettingPanelStreamTarget) => void;
};

export function BettingDashboard({
  locale,
  feed,
  onOpenStream,
}: BettingDashboardProps) {
  const [pinnedEventIds, setPinnedEventIds] = useState<string[]>([]);

  const handleTogglePin = (eventId: string) => {
    setPinnedEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [eventId, ...prev],
    );
  };

  const orderedChampionships =
    pinnedEventIds.length > 0
      ? [...feed.championships].sort((a, b) => {
          const aPinned = a.events.some((e) => pinnedEventIds.includes(e.id));
          const bPinned = b.events.some((e) => pinnedEventIds.includes(e.id));
          if (aPinned === bPinned) return 0;
          return aPinned ? -1 : 1;
        })
      : feed.championships;

  return (
    <div
      className="flex flex-col gap-0 rounded-b-lg bg-surface-main p-0 text-sm"
      data-ui="match-feed"
    >
      {orderedChampionships.map((championship) => (
        <ChampionshipGroup
          key={championship.id}
          locale={locale}
          championship={championship}
          variant={championship.headerVariant ?? (championship.hasEventsBar ? "events" : "default")}
          pinnedEventIds={pinnedEventIds}
          onTogglePin={handleTogglePin}
          onOpenStream={onOpenStream}
        />
      ))}
    </div>
  );
}