import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DashboardStreamBridge } from "@/components/dashboard/betting-dashboard-with-rail";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import {
  ExpressDaySkeleton,
  MatchFeedSkeleton,
} from "@/components/dashboard/home-skeletons";
import {
  LiveLeagueTilesStripSkeleton,
  LiveMatchCardsStripSkeleton,
} from "@/components/dashboard/live-home-skeleton";
import {
  DashboardFeedSection,
  ExpressSection,
  LiveStripsSection,
} from "@/components/sections/betting-sections";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { resolveLiveRoutePage } from "@/lib/live-route-page";
import { isSupportedLocale } from "@/lib/locale";
import { findSportMenuMatchById } from "@/lib/sports-menu-tree";
import { getBettingShellData, getDashboardFeed } from "@/services/home-page.service";
import { getMatchLineups } from "@/services/scoreboard-lineups.service";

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
      const lineups = await getMatchLineups(shell.locale, resolution.matchId);
      return (
        <>
          <SectionErrorBoundary locale={shell.locale}>
            <Suspense fallback={<LiveMatchDetailSkeleton locale={shell.locale} />}>
              <DashboardStreamBridge>
                <LiveMatchDetailView
                  locale={shell.locale}
                  matchId={resolution.matchId}
                  match={match}
                  lineups={lineups}
                />
              </DashboardStreamBridge>
            </Suspense>
          </SectionErrorBoundary>

          <SectionErrorBoundary locale={shell.locale}>
            <Suspense fallback={<ExpressDaySkeleton locale={shell.locale} />}>
              <ExpressSection locale={shell.locale} />
            </Suspense>
          </SectionErrorBoundary>
        </>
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

  if (
    resolution.kind === "live-event-detail" &&
    resolution.route.kind === "live-event"
  ) {
    const eventSegment = resolution.route.event.segment;
    const eventKeys = [
      resolution.route.event.id,
      resolution.route.event.displaySlug,
      eventSegment,
    ].filter((k): k is string => Boolean(k));

    const [feed, shell, lineups] = await Promise.all([
      getDashboardFeed(locale),
      getBettingShellData(locale),
      getMatchLineups(locale, eventSegment),
    ]);

    let matchedChamp = undefined;
    let matchedEvent = undefined;
    for (const champ of feed.championships) {
      const found = champ.events.find(
        (ev) =>
          eventKeys.includes(ev.id) ||
          (ev.slug != null && eventKeys.includes(ev.slug)),
      );
      if (found) {
        matchedChamp = champ;
        matchedEvent = found;
        break;
      }
    }

    const menuMatch = findSportMenuMatchById(shell.sportsMenu, eventSegment);
    const isNotFound =
      (!matchedEvent && !menuMatch) || menuMatch?.demoState === "not-found";

    return (
      <>
        <SectionErrorBoundary locale={locale}>
          <Suspense fallback={<LiveMatchDetailSkeleton locale={locale} />}>
            <DashboardStreamBridge>
              <LiveMatchDetailView
                locale={locale}
                matchId={eventSegment}
                match={menuMatch}
                event={matchedEvent}
                championship={matchedChamp}
                lineups={lineups}
                isNotFound={isNotFound}
              />
            </DashboardStreamBridge>
          </Suspense>
        </SectionErrorBoundary>

        <SectionErrorBoundary locale={locale}>
          <Suspense fallback={<ExpressDaySkeleton locale={locale} />}>
            <ExpressSection locale={locale} />
          </Suspense>
        </SectionErrorBoundary>
      </>
    );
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
