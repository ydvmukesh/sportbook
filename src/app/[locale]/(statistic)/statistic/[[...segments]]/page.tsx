import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StatisticShell } from "@/components/statistic/statistic-shell";
import { StatisticPageSkeleton } from "@/components/statistic/statistic-skeleton";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { isSupportedLocale } from "@/lib/locale";
import { parseStatisticRoute } from "@/lib/statistic-route";
import { getStatisticPageData } from "@/services/statistic.service";
import type { Locale } from "@/types/sportbook";
import type { StatisticRouteState } from "@/types/statistic";

interface StatisticPageProps {
  params: Promise<{ locale: string; segments?: string[] }>;
}

async function StatisticPageContent({
  locale,
  route,
}: {
  locale: Locale;
  route: StatisticRouteState;
}) {
  const data = await getStatisticPageData(locale, route);
  return <StatisticShell data={data} />;
}

export default async function StatisticPage({ params }: StatisticPageProps) {
  const { locale, segments } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const route = parseStatisticRoute(segments);
  if (!route) {
    notFound();
  }

  return (
    <SectionErrorBoundary locale={locale}>
      <Suspense fallback={<StatisticPageSkeleton locale={locale} />}>
        <StatisticPageContent locale={locale} route={route} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
