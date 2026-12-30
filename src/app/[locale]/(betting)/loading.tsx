import { HomePageSkeleton } from "@/components/dashboard/home-skeletons";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function LocalizedBettingLoading() {
  return <HomePageSkeleton locale={DEFAULT_LOCALE} />;
}
