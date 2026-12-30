import { SportsNavExpandedSkeleton } from "@/components/layout/sports-nav/sports-nav-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function ResultsSidebarLoading() {
  return <SportsNavExpandedSkeleton locale={DEFAULT_LOCALE} />;
}
