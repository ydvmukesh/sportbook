import { LeftSidebarExpandedSkeleton } from "@/components/layout/sports-nav/left-sidebar-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function LiveSidebarLoading() {
  return <LeftSidebarExpandedSkeleton locale={DEFAULT_LOCALE} />;
}
