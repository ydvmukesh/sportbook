import { parseLegacyLiveMatchPath, parseLivePath } from "@/lib/sports-route";
import type {
  SportMenuMatchNode,
  SportMenuNode,
  SportsMenuFeed,
} from "@/types/sportbook";

/** True when a menu node or any nested child contains the active `/{locale}/live/[id]` match. */
export function sportNodeHasActiveMatch(
  node: SportMenuNode,
  pathname: string,
): boolean {
  const parsed = parseLegacyLiveMatchPath(pathname);
  const activeMatchId =
    parsed.ok && parsed.route.kind === "legacy-live-match"
      ? parsed.route.matchId
      : null;
  if (activeMatchId && node.matches?.some((m) => m.id === activeMatchId)) {
    return true;
  }
  const liveParsed = parseLivePath(pathname);
  if (liveParsed.ok && liveParsed.route.kind === "live-championship") {
    const champId =
      liveParsed.route.championship.displaySlug ??
      liveParsed.route.championship.id;
    if (
      node.id === champId ||
      node.id === liveParsed.route.championship.segment
    ) {
      return true;
    }
  }
  return node.children?.some((c) => sportNodeHasActiveMatch(c, pathname)) ?? false;
}

/** Roots searched for live match cards (toolbar + live detail). */
export function collectSportsMenuRoots(menu: SportsMenuFeed): SportMenuNode[] {
  return [
    ...menu.top,
    ...menu.categoriesAz,
    ...menu.play1x,
    ...menu.additionalSections.flatMap((section) => section.items),
  ];
}

export function findSportMenuMatchInNodes(
  nodes: SportMenuNode[],
  matchId: string,
): SportMenuMatchNode | undefined {
  for (const node of nodes) {
    const direct = node.matches?.find((match) => match.id === matchId);
    if (direct) return direct;
    if (node.children) {
      const nested = findSportMenuMatchInNodes(node.children, matchId);
      if (nested) return nested;
    }
  }
  return undefined;
}

export function findSportMenuMatchById(
  menu: SportsMenuFeed,
  matchId: string,
): SportMenuMatchNode | undefined {
  return findSportMenuMatchInNodes(collectSportsMenuRoots(menu), matchId);
}

export function collectSportMenuMatchIds(menu: SportsMenuFeed): Set<string> {
  const ids = new Set<string>();

  const visit = (nodes: SportMenuNode[]) => {
    for (const node of nodes) {
      for (const match of node.matches ?? []) {
        ids.add(match.id);
      }
      if (node.children) {
        visit(node.children);
      }
    }
  };

  visit(collectSportsMenuRoots(menu));
  return ids;
}