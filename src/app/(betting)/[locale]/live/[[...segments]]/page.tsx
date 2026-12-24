import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import {
  ExpressDaySkeleton,
  MatchFeedSkeleton,
} from "@/components/promo/home-skeletons";
import {
  LiveLeagueTilesStripSkeleton,
  LiveMatchCardsStripSkeleton,
} from "@/components/promo/live-home-skeleton";
import {
  DashboardFeedSection,
  ExpressSection,
  LiveStripsSection,
} from "@/components/sections/betting-sections";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { resolveLiveRoutePage } from "@/lib/live-route-page";
import { isSupportedLocale } from "@/lib/locale";
import { findSportMenuMatchById } from "@/lib/sports-menu-tree";
import { getBettingShellData } from "@/services/home-page.service";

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

  let sportId: string | undefined =
    resolution.kind === "live-sport-listing" &&
    resolution.route.kind === "live-single"
      ? resolution.route.segment
      : resolution.kind === "live-championship-listing" &&
          resolution.route.kind === "live-championship"
        ? resolution.route.sportSlug
        : undefined;

  const championshipKeys =
    resolution.kind === "live-championship-listing" &&
    resolution.route.kind === "live-championship"
      ? [
          resolution.route.championship.id,
          resolution.route.championship.displaySlug,
          resolution.route.championship.segment,
        ].filter((k): k is string => Boolean(k))
      : undefined;

  if (resolution.kind === "legacy-match") {
    const shell = await getBettingShellData(locale);
    const match = findSportMenuMatchById(shell.sportsMenu, resolution.matchId);
    if (match) {
      return (
        <SectionErrorBoundary locale={shell.locale}>
          <Suspense fallback={<LiveMatchDetailSkeleton locale={shell.locale} />}>
            <LiveMatchDetailView
              locale={shell.locale}
              matchId={resolution.matchId}
              match={match}
            />
          </Suspense>
        </SectionErrorBoundary>
      );
    }

    const isKnownSport = [
      ...shell.sportsMenu.top,
      ...shell.sportsMenu.categoriesAz,
      ...shell.sportsMenu.play1x,
      ...shell.sportsMenu.additionalSections.flatMap((section) => section.items),
    ].some((node) => node.id === resolution.matchId);

    if (!isKnownSport) {
      notFound();
    }

    sportId = resolution.matchId;
  }

  return (
    <div className="flex flex-col" data-ui="live-home-view">
      <SectionErrorBoundary locale={locale}>
        <Suspense
          fallback={
            <>
              <LiveMatchCardsStripSkeleton locale={locale} />
              {!sportId ? <LiveLeagueTilesStripSkeleton locale={locale} /> : null}
            </>
          }
        >
          <LiveStripsSection locale={locale} sportId={sportId} />
        </Suspense>
      </SectionErrorBoundary>

      <SectionErrorBoundary locale={locale}>
        <Suspense fallback={<MatchFeedSkeleton locale={locale} />}>
          <DashboardFeedSection
            locale={locale}
            championshipKeys={championshipKeys}
          />
        </Suspense>
      </SectionErrorBoundary>

      <SectionErrorBoundary locale={locale}>
        <Suspense fallback={<ExpressDaySkeleton locale={locale} />}>
          <ExpressSection locale={locale} />
        </Suspense>
      </SectionErrorBoundary>
    </div>
  );
}
