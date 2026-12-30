import type { StatisticFeed } from "@/types/statistic";
import type { Locale } from "@/types/sportbook";

export async function getStatisticFeed(locale: Locale): Promise<StatisticFeed> {
  const data = (await import(`@/data/${locale}/statistic.json`)) as {
    default: StatisticFeed;
  };
  return data.default;
}
