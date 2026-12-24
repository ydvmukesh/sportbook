import { HomePageSkeleton } from "@/components/promo/home-skeletons";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function BettingHomeLoading() {
  return <HomePageSkeleton locale={DEFAULT_LOCALE} />;
}
