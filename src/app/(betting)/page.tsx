import { Suspense } from "react";
import {
  ExpressDaySkeleton,
  HomeHeroSkeleton,
  MatchFeedSkeleton,
} from "@/components/promo/home-skeletons";
import {
  DashboardFeedSection,
  ExpressSection,
  HomeHeroSection,
} from "@/components/sections/betting-sections";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { DEFAULT_LOCALE } from "@/lib/locale";

export default function Home() {
  const locale = DEFAULT_LOCALE;

  return (
    <>
      <SectionErrorBoundary locale={locale}>
        <Suspense fallback={<HomeHeroSkeleton locale={locale} />}>
          <HomeHeroSection locale={locale} />
        </Suspense>
      </SectionErrorBoundary>

      <SectionErrorBoundary locale={locale}>
        <Suspense fallback={<MatchFeedSkeleton locale={locale} />}>
          <DashboardFeedSection locale={locale} />
        </Suspense>
      </SectionErrorBoundary>

      <SectionErrorBoundary locale={locale}>
        <Suspense fallback={<ExpressDaySkeleton locale={locale} />}>
          <ExpressSection locale={locale} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
