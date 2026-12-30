import { notFound } from "next/navigation";
import { ResultsPageView } from "@/components/results/results-page-view";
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

  return <ResultsPageView locale={locale} />;
}
