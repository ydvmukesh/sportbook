import { cache } from "react";
import { topCompetitionsRepository } from "@/repositories/top-competitions.repository";
import { topGamesRepository } from "@/repositories/top-games.repository";
import { dashboardRepository } from "@/repositories/dashboard.repository";
import { eventFinishedStatsRepository } from "@/repositories/event-finished-stats.repository";
import { eventMarketsRepository } from "@/repositories/event-markets.repository";
import { expressDayRepository } from "@/repositories/express-day.repository";
import { homeHeroRepository } from "@/repositories/home-hero.repository";
import { bettingPanelFavoriteBetsRepository } from "@/repositories/betting-panel-favorite-bets.repository";
import { registrationReferenceRepository } from "@/repositories/registration-reference.repository";
import { bettingPanelMobileAppRepository } from "@/repositories/betting-panel-mobile-app.repository";
import { sportsMenuLiveMetaRepository } from "@/repositories/sports-menu-live-meta.repository";
import { sportsMenuRepository } from "@/repositories/sports-menu.repository";
import { loadFavoriteMatchesResource } from "@/services/favorite-matches.service";
import { loadRecommendedResource } from "@/services/recommended.service";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";
import type { ResourceState } from "@/lib/ui-state";
import type {
  BettingShellData,
  FavoriteMatchesFeed,
  HomePageData,
  RecommendedFeed,
} from "@/types/sportbook";

const EMPTY_FAVORITES: FavoriteMatchesFeed = { items: [] };
const EMPTY_RECOMMENDED: RecommendedFeed = { items: [] };

export type HomePageLoaders = {
  loadFavoriteMatches: (
    locale: Locale,
  ) => Promise<ResourceState<FavoriteMatchesFeed>>;
  loadRecommended: (
    locale: Locale,
  ) => Promise<ResourceState<RecommendedFeed>>;
};

const defaultLoaders: HomePageLoaders = {
  loadFavoriteMatches: loadFavoriteMatchesResource,
  loadRecommended: loadRecommendedResource,
};

export async function loadBettingShellData(
  locale: Locale = DEFAULT_LOCALE,
  loaders: HomePageLoaders = defaultLoaders,
): Promise<BettingShellData> {
  const [favoriteMatchesResource, recommendedResource] = await Promise.all([
    loaders.loadFavoriteMatches(locale),
    loaders.loadRecommended(locale),
  ]);

  const [
    sportsMenu,
    sportsMenuLiveMeta,
    registrationReference,
    topCompetitions,
    topGames,
    bettingPanelFavoriteBets,
    bettingPanelMobileAppPromo,
    eventMarkets,
    eventFinishedStats,
  ] = await Promise.all([
    sportsMenuRepository.getSportsMenu(locale),
    sportsMenuLiveMetaRepository.getSportsMenuLiveMeta(locale),
    registrationReferenceRepository.getRegistrationReference(locale),
    topCompetitionsRepository.getTopCompetitions(locale),
    topGamesRepository.getTopGames(locale),
    bettingPanelFavoriteBetsRepository.getBettingPanelFavoriteBets(locale),
    bettingPanelMobileAppRepository.getBettingPanelMobileAppPromo(locale),
    eventMarketsRepository.getEventMarkets(locale),
    eventFinishedStatsRepository.getEventFinishedStats(locale),
  ]);

  return {
    locale,
    sportsMenu,
    sportsMenuLiveMeta,
    registrationReference,
    favoriteMatches: favoriteMatchesResource.data ?? EMPTY_FAVORITES,
    favoriteMatchesResource,
    recommended: recommendedResource.data ?? EMPTY_RECOMMENDED,
    recommendedResource,
    topCompetitions,
    topGames,
    bettingPanelFavoriteBets,
    bettingPanelMobileAppPromo,
    resultsDefaultStream: {
      id: "default-stream",
      href: `/${locale}/live`,
      status: "complete",
    },
    eventMarkets,
    eventFinishedStats,
  };
}

export async function loadHomePageData(
  locale: Locale = DEFAULT_LOCALE,
  loaders: HomePageLoaders = defaultLoaders,
): Promise<HomePageData> {
  const [shell, dashboard, expressDay, homeHero] = await Promise.all([
    loadBettingShellData(locale, loaders),
    dashboardRepository.getDashboardFeed(locale),
    expressDayRepository.getExpressDay(locale),
    homeHeroRepository.getHomeHero(locale),
  ]);

  return {
    ...shell,
    dashboard,
    expressDay,
    homeHero,
  };
}

export const getBettingShellData = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<BettingShellData> =>
    loadBettingShellData(locale),
);

export const getHomeHeroFeed = cache(async (locale: Locale = DEFAULT_LOCALE) =>
  homeHeroRepository.getHomeHero(locale),
);

export const getDashboardFeed = cache(async (locale: Locale = DEFAULT_LOCALE) =>
  dashboardRepository.getDashboardFeed(locale),
);

export const getExpressDayFeed = cache(async (locale: Locale = DEFAULT_LOCALE) =>
  expressDayRepository.getExpressDay(locale),
);

export const getSportsMenuFeed = cache(async (locale: Locale = DEFAULT_LOCALE) =>
  sportsMenuRepository.getSportsMenu(locale),
);

export const getHomePageData = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<HomePageData> => {
    const [shell, dashboard, expressDay, homeHero] = await Promise.all([
      getBettingShellData(locale),
      dashboardRepository.getDashboardFeed(locale),
      expressDayRepository.getExpressDay(locale),
      homeHeroRepository.getHomeHero(locale),
    ]);

    return {
      ...shell,
      dashboard,
      expressDay,
      homeHero,
    };
  },
);