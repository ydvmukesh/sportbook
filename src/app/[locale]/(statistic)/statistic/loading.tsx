import { StatisticContentSkeleton } from "@/components/statistic/statistic-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function StatisticLoading() {
  return <StatisticContentSkeleton locale={DEFAULT_LOCALE} />;
}
