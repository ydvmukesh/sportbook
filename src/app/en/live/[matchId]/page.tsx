import { Suspense } from "react";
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

async function LiveMatchContent({
  params,
  data,
}: {
  params: Promise<{ matchId: string }>;
  data: HomePageData;
}) {
  const { matchId } = await params;
  const allMenuNodes = [
    ...data.sportsMenu.top,
    ...data.sportsMenu.categoriesAz,
    ...data.sportsMenu.play1x,
    ...data.sportsMenu.additionalSections.flatMap((s) => s.items),
  ];
  const match = findMenuMatchById(allMenuNodes, matchId);

  return (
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
  );
}

export default async function LiveMatchPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const data = await getHomePageData("en");

  return (
    <Suspense fallback={null}>
      <LiveMatchContent params={params} data={data} />
    </Suspense>
  );
}
