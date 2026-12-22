import type {
  SportMenuMatchNode,
  SportMenuNode,
  SportsMenuFeed,
} from "@/types/sportbook";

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