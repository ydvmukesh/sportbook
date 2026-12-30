import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { HomeHeroBlock } from "@/components/promo/home-hero-block";
import { LiveLeagueTilesStrip } from "@/components/dashboard/live-league-tiles-strip";
import { LiveMatchCardsStrip } from "@/components/dashboard/live-match-cards-strip";
import {
  getDashboardFeed,
  getExpressDayFeed,
  getHomeHeroFeed,
  getSportsMenuFeed,
} from "@/services/home-page.service";
import type { Locale } from "@/types/sportbook";

/** Independent async section for home hero + game strip. */
export async function HomeHeroSection({ locale }: { locale: Locale }) {
  const feed = await getHomeHeroFeed(locale);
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
  const feed = await getDashboardFeed(locale);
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
    getDashboardFeed(locale),
    getSportsMenuFeed(locale),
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
  const feed = await getExpressDayFeed(locale);
  return <ExpressDaySection locale={locale} feed={feed} />;
}
