import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { HomeHeroBlock } from "@/components/promo/home-hero-block";
import { LiveLeagueTilesStrip } from "@/components/dashboard/live-league-tiles-strip";
import { LiveMatchCardsStrip } from "@/components/dashboard/live-match-cards-strip";
import { dashboardRepository } from "@/repositories/dashboard.repository";
import { expressDayRepository } from "@/repositories/express-day.repository";
import { homeHeroRepository } from "@/repositories/home-hero.repository";
import { sportsMenuRepository } from "@/repositories/sports-menu.repository";
import type { Locale } from "@/types/sportbook";

/** Independent async section for home hero + game strip. */
export async function HomeHeroSection({ locale }: { locale: Locale }) {
  const feed = await homeHeroRepository.getHomeHero(locale);
  return <HomeHeroBlock locale={locale} feed={feed} />;
}

/** Independent async section for `/[locale]/live` top match cards + league tiles (shared feed). */
export async function LiveStripsSection({
  locale,
  sportId,
}: {
  locale: Locale;
  sportId?: string;
}) {
  const feed = await dashboardRepository.getDashboardFeed(locale);
  return (
    <>
      <LiveMatchCardsStrip locale={locale} feed={feed} sportId={sportId} />
      {!sportId ? (
        <LiveLeagueTilesStrip
          locale={locale}
          championships={feed.championships}
        />
      ) : null}
    </>
  );
}

/** Independent async section for main betting dashboard feed. */
export async function DashboardFeedSection({
  locale,
  championshipKeys,
}: {
  locale: Locale;
  championshipKeys?: string[];
}) {
  const [feed, sportsMenu] = await Promise.all([
    dashboardRepository.getDashboardFeed(locale),
    sportsMenuRepository.getSportsMenu(locale),
  ]);
  return (
    <FilteredBettingDashboard
      locale={locale}
      feed={feed}
      sportsMenu={sportsMenu}
      championshipKeys={championshipKeys}
    />
  );
}

/** Independent async section for Express Day accumulator panels. */
export async function ExpressSection({ locale }: { locale: Locale }) {
  const feed = await expressDayRepository.getExpressDay(locale);
  return <ExpressDaySection locale={locale} feed={feed} />;
}
