import { ResultsPageSkeleton } from "@/components/results/results-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function ResultsRouteLoading() {
  return <ResultsPageSkeleton locale={DEFAULT_LOCALE} />;
}
