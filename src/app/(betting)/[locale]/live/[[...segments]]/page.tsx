import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import { LiveLeagueTilesStrip } from "@/components/promo/live-league-tiles-strip";
import { LiveMatchCardsStrip } from "@/components/promo/live-match-cards-strip";
import { resolveLiveRoutePage } from "@/lib/live-route-page";
import { isSupportedLocale } from "@/lib/locale";
import { findSportMenuMatchById } from "@/lib/sports-menu-tree";
import { getBettingShellData, getHomePageData } from "@/services/home-page.service";

export default async function LiveCatchAllPage({
  params,
}: {
  params: Promise<{ locale: string; segments?: string[] }>;
}) {
  const { locale, segments } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const resolution = resolveLiveRoutePage(locale, segments);
  if (resolution.kind === "invalid") {
    notFound();
  }

  if (resolution.kind === "legacy-match") {
    const shell = await getBettingShellData(locale);
    const match = findSportMenuMatchById(shell.sportsMenu, resolution.matchId);
    if (!match) {
      notFound();
    }

    return (
      <Suspense fallback={<LiveMatchDetailSkeleton locale={shell.locale} />}>
        <LiveMatchDetailView
          locale={shell.locale}
          matchId={resolution.matchId}
          match={match}
        />
      </Suspense>
    );
  }

  const data = await getHomePageData(locale);

  return (
    <div className="flex flex-col gap-2" data-ui="live-home-view">
      <LiveMatchCardsStrip locale={data.locale} feed={data.dashboard} />
      <LiveLeagueTilesStrip
        locale={data.locale}
        championships={data.dashboard.championships}
      />
      <FilteredBettingDashboard
        locale={data.locale}
        feed={data.dashboard}
        sportsMenu={data.sportsMenu}
      />
      <ExpressDaySection locale={data.locale} feed={data.expressDay} />
    </div>
  );
}
