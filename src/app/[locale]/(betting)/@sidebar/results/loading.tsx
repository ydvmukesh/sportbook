import { LeftSidebarExpandedSkeleton } from "@/components/layout/sports-nav/left-sidebar-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function ResultsSidebarLoading() {
  return <LeftSidebarExpandedSkeleton locale={DEFAULT_LOCALE} />;
}
