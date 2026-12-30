import { SportsNavSlotSkeleton } from "@/components/layout/sports-nav/sports-nav-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function LiveSidebarLoading() {
  return <SportsNavSlotSkeleton locale={DEFAULT_LOCALE} />;
}
