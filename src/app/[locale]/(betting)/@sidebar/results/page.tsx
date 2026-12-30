import { ResultsSidebar } from "@/components/results/results-sidebar";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";
import { getBettingShellData } from "@/services/home-page.service";
import { getResultsData } from "@/services/results.service";

export default async function ResultsSidebarPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const [shell, results] = await Promise.all([
    getBettingShellData(locale),
    getResultsData(locale),
  ]);

  return (
    <ResultsSidebar
      locale={locale}
      menu={shell.sportsMenu}
      liveMeta={shell.sportsMenuLiveMeta}
      sports={results.sports}
    />
  );
}
