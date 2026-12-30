import type { Locale } from "@/lib/locale";
import type { ResourceState } from "@/lib/ui-state";

export type { Locale };

export type SidebarLoadState = "loaded" | "loading" | "empty" | "error";

export type DemoScreenState =
  | "live"
  | "prematch"
  | "no-bets"
  | "finished-collecting"
  | "finished-stats"
  | "not-found";

/** Betting-panel stream panel target (dashboard → shell callback; decoupled from provider types). */
export type BettingPanelStreamTarget = {
  id: string;
  href: string;
  status?: "login" | "loading" | "complete" | "playing";
  videoSrc?: string;
  posterSrc?: string;
};

export type SidebarFavoriteMatch = {
  id: string;
  homeNameKey: string;
  awayNameKey: string;
  championshipKey?: string;
};

export type FavoriteMatchesFeed = {
  items: SidebarFavoriteMatch[];
};

export type SidebarDeckMatchOutcome = {
  id: string;
  labelKey: string;
  odds: number;
};

/** Recommended / Top Games featured event card (reference sidebar mock). */
export type SidebarDeckMatchCard = {
  id: string;
  /** Mock event URL (card navigates here; odds stay separate controls). */
  href?: string;
  /** Current / selected event row — background #dbefff. */
  active?: boolean;
  headerKey: string;
  metaKey: string;
  homeNameKey: string;
  awayNameKey: string;
  /** Optional runtime country/team flag image; falls back to SVG when absent. */
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  /** Reference scoreline (Top Games). */
  homeScore?: string;
  awayScore?: string;
  /** Expanded “Detailed score” rows (innings / over summary). */
  detailedScoreLines?: string[];
  outcomes: SidebarDeckMatchOutcome[];
};

export type RecommendedFeed = {
  items: SidebarDeckMatchCard[];
};

export type SidebarTopCompetitionItem = {
  id: string;
  nameKey: string;
  /** ISO-like flag token for placeholder disc (eu, gb, de, …). */
  countryCode: string;
  href?: string;
  active?: boolean;
};

export type TopCompetitionsFeed = {
  items: SidebarTopCompetitionItem[];
};

export type TopGamesFeed = {
  slides: SidebarDeckMatchCard[];
};

/** P4.5 — right rail “Bet on the favorite” carousel (mock). */
export type BettingPanelFavoriteBetSlide = {
  id: string;
  eventId: string;
  homeNameKey: string;
  awayNameKey: string;
  statusKey: string;
  detailKey: string;
  marketLabelKey: string;
  outcomeLabelKey: string;
  odds: number;
  oddsText?: string;
  scoreText?: string;
  sportIconToken?: string;
  isLive: boolean;
};

export type BettingPanelFavoriteBetsFeed = {
  slides: BettingPanelFavoriteBetSlide[];
};

export type MobileAppPlatformId = "android" | "ios";

export type BettingPanelMobileAppPlatform = {
  id: MobileAppPlatformId;
  downloadHref: string;
  qrImageSrc: string;
};

export type BettingPanelMobileAppPromoFeed = {
  phoneIllustrationSrc: string;
  platforms: BettingPanelMobileAppPlatform[];
};

export type SportMenuSubLink = {
  id: string;
  labelKey: string;
  href: string;
};

export type SportMenuMatchNode = {
  id: string;
  sportIconToken: string;
  titleKey: string;
  homeNameKey: string;
  homeFlagToken: string;
  /** Optional runtime country/team flag image; falls back to `homeFlagToken` SVG. */
  homeFlagSrc?: string;
  homeScore?: string;
  homePeriodScores?: string[];
  homeExtraCount?: string;
  awayNameKey?: string;
  awayFlagToken?: string;
  /** Optional runtime country/team flag image; falls back to `awayFlagToken` SVG. */
  awayFlagSrc?: string;
  awayScore?: string;
  awayPeriodScores?: string[];
  battingSide?: "home" | "away";
  isTop?: boolean;
  hasStream?: boolean;
  hideSubGames?: boolean;
  demoState?: DemoScreenState;
  statusKey: string;
};

export type SportMenuNode = {
  id: string;
  labelKey: string;
  /** Maps to authorized sidebar sport glyph (`references/assets` sports|*). */
  iconToken: string;
  eventCount?: number;
  /** Expanded row links (e.g. `/{locale}/statistic`); defaults to statistics + results mock. */
  subLinks?: SportMenuSubLink[];
  children?: SportMenuNode[];
  matches?: SportMenuMatchNode[];
};

/** Named band below Top / A–Z / 1xPlay (reference: Alternative sports, Esports streams, …). */
export type SportsMenuNamedSection = {
  id: string;
  titleKey: string;
  items: SportMenuNode[];
};

/** Mock LIVE/SPORTS header counts (display-only; not derived from tree length). */
export type SportsMenuLiveMeta = {
  allCount: number;
  streamCount: number;
  sportsEventsCount: number;
};

/** Registration country/currency scroll-select options (mock reference lists). */
export type RegistrationSelectOption = {
  id: string;
  labelKey: string;
  flagSrc?: string;
};

export type RegistrationReferenceFeed = {
  countries: RegistrationSelectOption[];
  currencies: RegistrationSelectOption[];
};

/** P8.6 — sidebar sports list: Top + Categories A–Z + 1xPlay + extra bands + rail shortcuts. */
export type SportsMenuFeed = {
  railShortcuts: SportMenuNode[];
  top: SportMenuNode[];
  categoriesAz: SportMenuNode[];
  play1x: SportMenuNode[];
  /** Sections rendered after `play1x`, same chrome as Top / A–Z. */
  additionalSections: SportsMenuNamedSection[];
};

/** LIVE / SPORTS tab selection (left sidebar). */
export type SidebarSportsMenuMode = "live" | "sports";

/** Live menu coverage filter (All vs stream-only events). */
export type LiveMenuCoverage = "all" | "stream";

export type TeamSide = {
  id: string;
  nameKey: string;
  /** Runtime path under `public/` when team crest is mapped (P5.8). */
  flagSrc?: string;
};

export type Outcome = {
  id: string;
  labelKey: string;
  odds: number | null;
  trend?: "up" | "down";
  locked?: boolean;
};

export type MarketGroup = {
  id: string;
  nameKey?: string;
  outcomes: Outcome[];
};

export type SubGameRow = {
  id: string;
  labelKey: string;
  extraMarketsCount: number;
};

/** Main listing match vs related navigable sub-game. */
export type GameKind = "match" | "sub-game";

/**
 * Frontend navigation identity for a live game.
 * `id` is the entity key; `displaySlug` is URL decoration only.
 * Distinct games may share a display slug. Resolve by `id`, never by slug or team names.
 */
export type EventNavItem = {
  id: string;
  displaySlug: string;
  labelKey: string;
  kind: GameKind;
  /** Listing grouping only; not part of the public URL. */
  parentMatchId?: string;
};

export type SportEvent = {
  id: string;
  slug?: string;
  championshipId: string;
  startTime: string;
  isLive: boolean;
  /** Live match minute (reference ui-team-scores clock column). */
  liveMinute?: number;
  home: TeamSide;
  away: TeamSide;
  score?: { home: number; away: number };
  /** Formatted cricket/multi-innings score (e.g. "363/10 & 0/0"). */
  scoreText?: { home: string; away: string };
  /** Right-hand summary score breakdown columns (e.g. ["363/10", "0/0"]). */
  scoreSummary?: { home: string[]; away: string[] };
  /** Active batting side for cricket batting indicator. */
  battingTeam?: "home" | "away";
  /** Optional i18n key for live status subline (e.g. "Event in progress / 2nd test"). */
  statusTextKey?: string;
  streamAvailable?: boolean;
  markets: MarketGroup[];
  /** Double chance column (reference 1X / 12 / 2X @ lg). */
  doubleChance?: Outcome[];
  /** “+N” more markets affordance. */
  extraMarketsCount?: number;
  /** Blue dot indicator next to “+N” when new markets are available. */
  hasNewMarkets?: boolean;
  /** Expandable sub-game rows (e.g. Quick events, Stats). */
  subGames?: SubGameRow[];
  hideSubGames?: boolean;
  /** Optional green Bet Constructor action badge (default enabled on football). */
  betConstructor?: boolean;
};

export type ChampionshipHeaderVariant = "default" | "events";

export type Championship = {
  id: string;
  slug?: string;
  nameKey: string;
  sportId: string;
  flagSrc?: string;
  isTop?: boolean;
  hasEventsBar?: boolean;
  headerVariant?: ChampionshipHeaderVariant;
  timeBucket?: string;
  dateLabel?: string;
  secondaryMarketGroup?: "double-chance" | "team-wins";
  hideExtraMarkets?: boolean;
  isLive?: boolean;
  extraMarketsCount?: number;
  events: SportEvent[];
};

export type DashboardFeed = {
  championships: Championship[];
};

export type ExpressDayLeg = {
  eventId: string;
  outcomeId: string;
  homeNameKey: string;
  awayNameKey: string;
  /** Primary market label (reference express-day-game footer). */
  marketLabelKey: string;
  outcomeLabelKey: string;
  odds: number;
  /** Mock schedule lines (reference date column). */
  dateLine1: string;
  dateLine2: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  sportIconSrc: string;
  champMetaKey: string;
};

export type ExpressDayPanelKind = "live" | "sports";

export type ExpressDayPanel = {
  id: string;
  kind: ExpressDayPanelKind;
  titleKey: string;
  stepperIndex: number;
  stepperTotal: number;
  combinedOdds: number;
  /** Reference “Bonus from 1xBet” multiplier (live panel). */
  bonusMultiplier?: number;
  legs: ExpressDayLeg[];
};

/** P6 — dual accumulator panels in main column. */
export type ExpressDayFeed = {
  panels: ExpressDayPanel[];
};

export type BetSelection = {
  id: string;
  eventId: string;
  homeNameKey: string;
  awayNameKey: string;
  outcomeLabelKey: string;
  odds: number;
  trend?: "up" | "down";
  isLive?: boolean;
  scoreText?: string;
  blocked?: boolean;
  expired?: boolean;
  incompatible?: boolean;
  incompatibleOutcomes?: {
    id: string;
    label: string;
    incompatible?: boolean;
  }[];
};

export type HeroBanner = {
  id: string;
  titleKey: string;
  subtitleKey: string;
  ctaKey: string;
  variant: "brand" | "live";
  /** Runtime path under `public/` when slide uses a full banner raster (copy in `home-hero` JSON). */
  imageSrc?: string;
};

export type GameCard = {
  id: string;
  labelKey: string;
  variant: "1xgames" | "crash" | "crystal" | "hot" | "slots" | "roulette" | "poker" | "western" | "solitaire" | "dice" | "crashPoint";
  /** Remote or local banner image URL for the game card. */
  imageSrc?: string;
};

export type HomeHeroFeed = {
  heroes: HeroBanner[];
  games: GameCard[];
};

/** Chrome feeds for `(betting)/layout` + `SportbookShell` (excludes home main column). */
export type DrawerMarketOutcome = {
  id: string;
  label: string;
  odds: number;
  highlighted?: boolean;
  locked?: boolean;
  trend?: "up" | "down";
};

export type DrawerMarketGroup = {
  id: string;
  title: string;
  columns?: 1 | 2 | 3 | 4;
  hasInfo?: boolean;
  infoTooltip?: string;
  outcomes: DrawerMarketOutcome[];
  category: "main" | "innings";
  quickCategory?: "overs" | "deliveries" | "wickets";
  statsCategory?: "players" | "wickets" | "teamStats";
};

export type PrematchPeriodItem = {
  id: string;
  label: string;
};

export type PrematchFilterCategory = {
  id: string;
  label: string;
  count: number;
  badge?: string;
};

export type EventMarketsFeed = {
  betBuilderMarkets: DrawerMarketGroup[];
  coreMarkets: DrawerMarketGroup[];
  quickEventsMarkets: DrawerMarketGroup[];
  statsMarkets: DrawerMarketGroup[];
  prematchPeriodItems: PrematchPeriodItem[];
  prematchFilterCategories: PrematchFilterCategory[];
};

export type ScorecardRow = {
  name: string;
  r: number;
  b: number;
  fours: number;
  sixes: number;
  sr: string;
};

export type EventFinishedStatsFeed = {
  homeStartingLineup: string[];
  awayStartingLineup: string[];
  homeSubstitutes: string[];
  awaySubstitutes: string[];
  scorecardByTeam: {
    home: ScorecardRow[];
    away: ScorecardRow[];
  };
};

export type BettingShellData = {
  locale: Locale;
  sportsMenu: SportsMenuFeed;
  sportsMenuLiveMeta: SportsMenuLiveMeta;
  registrationReference: RegistrationReferenceFeed;
  favoriteMatches: FavoriteMatchesFeed;
  favoriteMatchesResource: ResourceState<FavoriteMatchesFeed>;
  recommended: RecommendedFeed;
  recommendedResource: ResourceState<RecommendedFeed>;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
  bettingPanelFavoriteBets: BettingPanelFavoriteBetsFeed;
  bettingPanelMobileAppPromo: BettingPanelMobileAppPromoFeed;
  resultsDefaultStream?: BettingPanelStreamTarget | null;
  eventMarkets: EventMarketsFeed;
  eventFinishedStats: EventFinishedStatsFeed;
};

export type HomePageData = BettingShellData & {
  dashboard: DashboardFeed;
  expressDay: ExpressDayFeed;
  homeHero: HomeHeroFeed;
};