import { LiveHomeSkeleton } from "@/components/dashboard/live-home-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function LiveRouteLoading() {
  return <LiveHomeSkeleton locale={DEFAULT_LOCALE} />;
}
