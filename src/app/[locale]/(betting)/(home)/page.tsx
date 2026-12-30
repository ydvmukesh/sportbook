import { Suspense } from "react";
import { HomeHeroSkeleton } from "@/components/promo/home-hero-skeleton";
import {
  ExpressDaySkeleton,
  MatchFeedSkeleton,
} from "@/components/dashboard/home-skeletons";
import {
  DashboardFeedSection,
  ExpressSection,
  HomeHeroSection,
} from "@/components/sections/betting-sections";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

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
