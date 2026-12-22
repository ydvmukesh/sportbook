import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import { LiveRouteInfrastructureStub } from "@/components/dashboard/live-route-infrastructure-stub";
import { buildLivePathname, resolveLiveRoutePage } from "@/lib/live-route-page";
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

  const pathname = buildLivePathname(locale, segments);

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

  return (
    <LiveRouteInfrastructureStub
      locale={resolution.locale}
      kind={resolution.kind}
      pathname={pathname}
    />
  );
}