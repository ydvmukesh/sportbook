import { getStatisticFeed } from "@/repositories/statistic.repository";
import type { StatisticPageData, StatisticRouteState } from "@/types/statistic";
import type { Locale } from "@/types/sportbook";

export async function getStatisticPageData(
  locale: Locale,
  route: StatisticRouteState,
): Promise<StatisticPageData> {
  const feed = await getStatisticFeed(locale);
  return { locale, route, feed };
}
