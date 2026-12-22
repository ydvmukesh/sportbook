import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { HomeHeroBlock } from "@/components/promo/home-hero-block";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { getHomePageData } from "@/services/home-page.service";

export default async function Home() {
  const data = await getHomePageData(DEFAULT_LOCALE);

  return (
    <>
      <HomeHeroBlock locale={data.locale} feed={data.homeHero} />
      <FilteredBettingDashboard
        locale={data.locale}
        feed={data.dashboard}
        sportsMenu={data.sportsMenu}
      />
      <ExpressDaySection locale={data.locale} feed={data.expressDay} />
    </>
  );
}
