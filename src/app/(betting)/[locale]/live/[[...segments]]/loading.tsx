import { LiveHomeSkeleton } from "@/components/promo/live-home-skeleton";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function LiveRouteLoading() {
  return <LiveHomeSkeleton locale={DEFAULT_LOCALE} />;
}
