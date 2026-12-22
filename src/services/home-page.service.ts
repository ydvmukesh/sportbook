import { favoriteMatchesRepository } from "@/repositories/favorite-matches.repository";
import { recommendedRepository } from "@/repositories/recommended.repository";
import { topCompetitionsRepository } from "@/repositories/top-competitions.repository";
import { topGamesRepository } from "@/repositories/top-games.repository";
import { dashboardRepository } from "@/repositories/dashboard.repository";
import { expressDayRepository } from "@/repositories/express-day.repository";
import { homeHeroRepository } from "@/repositories/home-hero.repository";
import { rightRailFavoriteBetsRepository } from "@/repositories/right-rail-favorite-bets.repository";
import { registrationReferenceRepository } from "@/repositories/registration-reference.repository";
import { rightRailMobileAppRepository } from "@/repositories/right-rail-mobile-app.repository";
import { sportsMenuLiveMetaRepository } from "@/repositories/sports-menu-live-meta.repository";
import { sportsMenuRepository } from "@/repositories/sports-menu.repository";
import type { HomePageData, Locale } from "@/types/sportbook";

export async function getHomePageData(locale: Locale = "en"): Promise<HomePageData> {
  const [
    sportsMenu,
    sportsMenuLiveMeta,
    registrationReference,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
  ] = await Promise.all([
    sportsMenuRepository.getSportsMenu(locale),
    sportsMenuLiveMetaRepository.getSportsMenuLiveMeta(locale),
    registrationReferenceRepository.getRegistrationReference(locale),
    favoriteMatchesRepository.getFavoriteMatches(locale),
    recommendedRepository.getRecommended(locale),
    topCompetitionsRepository.getTopCompetitions(locale),
    topGamesRepository.getTopGames(locale),
    dashboardRepository.getDashboardFeed(locale),
    expressDayRepository.getExpressDay(locale),
    homeHeroRepository.getHomeHero(locale),
    rightRailFavoriteBetsRepository.getRightRailFavoriteBets(locale),
    rightRailMobileAppRepository.getRightRailMobileAppPromo(locale),
  ]);

  return {
    locale,
    sportsMenu,
    sportsMenuLiveMeta,
    registrationReference,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
  };
}