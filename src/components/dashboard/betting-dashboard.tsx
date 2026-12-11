import type { DashboardFeed, Locale } from "@/types/sportbook";
import { ChampionshipGroup } from "./championship-group";

type BettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
};

export function BettingDashboard({ locale, feed }: BettingDashboardProps) {
  return (
    <div
      className="flex flex-col gap-sb-2 bg-sb-surface-panel p-sb-2 text-sb-sm"
      data-sb="match-feed"
    >
      {feed.championships.map((championship) => (
        <ChampionshipGroup
          key={championship.id}
          locale={locale}
          championship={championship}
        />
      ))}
    </div>
  );
}