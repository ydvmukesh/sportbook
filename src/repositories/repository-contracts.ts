/**
 * Repository interface barrel — swap Json* implementations for HTTP without
 * changing services. See docs/api-layer.md.
 */
export type { IFavoriteMatchesRepository } from "@/repositories/favorite-matches.repository";
export type { IRecommendedRepository } from "@/repositories/recommended.repository";
export type { ITopCompetitionsRepository } from "@/repositories/top-competitions.repository";
export type { ITopGamesRepository } from "@/repositories/top-games.repository";
export type { ISportsMenuRepository } from "@/repositories/sports-menu.repository";
export type { ISportsMenuLiveMetaRepository } from "@/repositories/sports-menu-live-meta.repository";
export type { IRegistrationReferenceRepository } from "@/repositories/registration-reference.repository";
export type { IBettingPanelFavoriteBetsRepository } from "@/repositories/betting-panel-favorite-bets.repository";
export type { IBettingPanelMobileAppRepository } from "@/repositories/betting-panel-mobile-app.repository";
export type { IDashboardRepository } from "@/repositories/dashboard.repository";
export type { IExpressDayRepository } from "@/repositories/express-day.repository";
export type { IHomeHeroRepository } from "@/repositories/home-hero.repository";