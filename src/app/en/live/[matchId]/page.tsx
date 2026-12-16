import { LiveMatchDetailView } from "@/components/dashboard/live-match-detail-view";
import { SportbookShell } from "@/components/layout/sportbook-shell";
import { getHomePageData } from "@/services/home-page.service";
import type { SportMenuMatchNode, SportMenuNode } from "@/types/sportbook";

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

export default async function LiveMatchPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const data = await getHomePageData("en");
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
