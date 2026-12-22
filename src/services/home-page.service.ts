import { cache } from "react";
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
import { loadFavoriteMatchesResource } from "@/services/favorite-matches.service";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";
import type { ResourceState } from "@/lib/ui-state";
import type { FavoriteMatchesFeed, HomePageData } from "@/types/sportbook";

const EMPTY_FAVORITES: FavoriteMatchesFeed = { items: [] };

export type HomePageLoaders = {
  loadFavoriteMatches: (
    locale: Locale,
  ) => Promise<ResourceState<FavoriteMatchesFeed>>;
};

const defaultLoaders: HomePageLoaders = {
  loadFavoriteMatches: loadFavoriteMatchesResource,
};

export async function loadHomePageData(
  locale: Locale = DEFAULT_LOCALE,
  loaders: HomePageLoaders = defaultLoaders,
): Promise<HomePageData> {
  const favoriteMatchesResource = await loaders.loadFavoriteMatches(locale);

  const [
    sportsMenu,
    sportsMenuLiveMeta,
    registrationReference,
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
    favoriteMatches: favoriteMatchesResource.data ?? EMPTY_FAVORITES,
    favoriteMatchesResource,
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

export const getHomePageData = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<HomePageData> =>
    loadHomePageData(locale),
);
