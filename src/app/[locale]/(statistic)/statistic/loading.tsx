import { StatisticPageSkeleton } from "@/components/statistic/statistic-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function StatisticLoading() {
  return <StatisticPageSkeleton locale={DEFAULT_LOCALE} />;
}
