import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ResultsPageView } from "@/components/results/results-page-view";
import { ResultsPageSkeleton } from "@/components/results/results-skeleton";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { isSupportedLocale } from "@/lib/locale";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  return (
    <SectionErrorBoundary locale={locale}>
      <Suspense fallback={<ResultsPageSkeleton locale={locale} />}>
        <ResultsPageView locale={locale} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
