import { favoriteMatchesRepository } from "@/repositories/favorite-matches.repository";
import { recommendedRepository } from "@/repositories/recommended.repository";
import { topCompetitionsRepository } from "@/repositories/top-competitions.repository";
import { topGamesRepository } from "@/repositories/top-games.repository";
import { dashboardRepository } from "@/repositories/dashboard.repository";
import { expressDayRepository } from "@/repositories/express-day.repository";
import { homeHeroRepository } from "@/repositories/home-hero.repository";
import { rightRailFavoriteBetsRepository } from "@/repositories/right-rail-favorite-bets.repository";
import { rightRailMobileAppRepository } from "@/repositories/right-rail-mobile-app.repository";
import { sportsMenuRepository } from "@/repositories/sports-menu.repository";
import { topEventsRepository } from "@/repositories/top-events.repository";
import type { HomePageData, Locale } from "@/types/sportbook";

export async function getHomePageData(locale: Locale = "en"): Promise<HomePageData> {
  const [
    sportsMenu,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    topEvents,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
  ] = await Promise.all([
    sportsMenuRepository.getSportsMenu(locale),
    favoriteMatchesRepository.getFavoriteMatches(locale),
    recommendedRepository.getRecommended(locale),
    topCompetitionsRepository.getTopCompetitions(locale),
    topGamesRepository.getTopGames(locale),
    dashboardRepository.getDashboardFeed(locale),
    topEventsRepository.getTopEvents(locale),
    expressDayRepository.getExpressDay(locale),
    homeHeroRepository.getHomeHero(locale),
    rightRailFavoriteBetsRepository.getRightRailFavoriteBets(locale),
    rightRailMobileAppRepository.getRightRailMobileAppPromo(locale),
  ]);

  return {
    locale,
    sportsMenu,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    topEvents,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
  };
}