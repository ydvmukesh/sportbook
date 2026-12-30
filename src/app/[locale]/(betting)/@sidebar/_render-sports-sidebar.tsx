import { SportsSidebar } from "@/components/layout/sports-nav/sports-sidebar";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";
import { getBettingShellData } from "@/services/home-page.service";

export async function RenderSportsSidebar({ locale: rawLocale }: { locale?: string }) {
  const locale =
    rawLocale && isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const data = await getBettingShellData(locale);

  return (
    <SportsSidebar
      locale={data.locale}
      menu={data.sportsMenu}
      liveMeta={data.sportsMenuLiveMeta}
      favoriteMatchesResource={data.favoriteMatchesResource}
      recommendedResource={data.recommendedResource}
      topCompetitions={data.topCompetitions}
      topGames={data.topGames}
    />
  );
}
