import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import { SportbookShell } from "@/components/layout/sportbook-shell";
import { getHomePageData } from "@/services/home-page.service";
import type { HomePageData, SportMenuMatchNode, SportMenuNode } from "@/types/sportbook";

function findMenuMatchById(
  nodes: SportMenuNode[],
  matchId: string,
): SportMenuMatchNode | undefined {
  for (const node of nodes) {
    const direct = node.matches?.find((m) => m.id === matchId);
    if (direct) return direct;
    if (node.children) {
      const nested = findMenuMatchById(node.children, matchId);
      if (nested) return nested;
    }
  }
  return undefined;
}

function collectSportsMenuRoots(data: HomePageData): SportMenuNode[] {
  return [
    ...data.sportsMenu.top,
    ...data.sportsMenu.categoriesAz,
    ...data.sportsMenu.play1x,
    ...data.sportsMenu.additionalSections.flatMap((s) => s.items),
  ];
}

export default async function LiveMatchPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const data = await getHomePageData("en");
  const match = findMenuMatchById(collectSportsMenuRoots(data), matchId);

  if (!match) {
    notFound();
  }

  return (
    <Suspense fallback={<LiveMatchDetailSkeleton locale={data.locale} />}>
      <SportbookShell
        data={data}
        mainContent={
          <LiveMatchDetailView
            locale={data.locale}
            matchId={matchId}
            match={match}
          />
        }
      />
    </Suspense>
  );
}