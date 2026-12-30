# Sportbook — API layer (mock phase)

Bulletproof-style **data boundary** for the UI-first clone. **No HTTP client** in tree until contracts exist ([`engineering-standards.md`](engineering-standards.md) §11).

**Authority:** [`architecture-blueprint.md`](architecture-blueprint.md) §4 · [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](../references/PROJECT-DEVELOPMENT-DIRECTION.md)

**Last aligned:** 2026-12-22 (Phase 4).

---

## 1. Request flow (today)

```mermaid
flowchart LR
  subgraph app [src/app]
    layout["(betting)/layout.tsx"]
    home["(betting)/page.tsx"]
    live["[locale]/live/[matchId]/page.tsx"]
  end
  subgraph actions [src/actions]
    fav["favorite-matches.actions.ts"]
    rec["recommended.actions.ts"]
  end
  subgraph services [src/services]
    hps["home-page.service.ts"]
    fms["favorite-matches.service.ts"]
    rms["recommended.service.ts"]
  end
  subgraph repos [src/repositories]
    json["Json*Repository → data/en/*.json"]
  end
  subgraph edge [Edge]
    proxy["proxy.ts — live id guard"]
  end

  layout --> hps
  home --> hps
  live --> hps
  fav --> fms
  rec --> rms
  hps --> repos
  fms --> repos
  rms --> repos
  proxy --> json
```

| Entry | Function | Returns |
|-------|----------|---------|
| Betting layout | `getBettingShellData(locale?)` | `BettingShellData` |
| Home page | `getHomePageData(locale?)` | `HomePageData` |
| Live page | `getBettingShellData(locale)` + menu lookup | match node for detail |
| Client retry (favorites) | `retryFavoriteMatchesResource` → `loadFavoriteMatchesResource` | `ResourceState<FavoriteMatchesFeed>` |
| Client retry (recommended) | `retryRecommendedResource` → `loadRecommendedResource` | `ResourceState<RecommendedFeed>` |

`getBettingShellData` / `getHomePageData` are wrapped in React `cache()` for per-request dedupe on the server.

---

## 2. Swap point (future HTTP)

**Rule:** Replace **repository implementations** only. Keep:

- Method names on `I*Repository` types in each `*.repository.ts`
- Service signatures (`getHomePageData`, `loadBettingShellData`, `loadFavoriteMatchesResource`, `loadRecommendedResource`)
- DTO types in `src/types/sportbook.ts`
- Page and shell props (`BettingShellData`, `HomePageData`)

```text
Before:  JsonDashboardRepository → import dashboard-feed.json
After:   HttpDashboardRepository → fetch(API_DASHBOARD_URL) → map JSON → DashboardFeed
```

Services may gain:

- Error mapping to `UiFailure` / `ResourceState` at the **service edge** (not in components)
- Optional injected `HomePageLoaders` for tests (already on `loadBettingShellData` / `loadHomePageData`)

Do **not** add TanStack Query / Axios in components until `API_CONTRACT_REQUIRED` items are approved.

**Contract barrel:** [`src/repositories/repository-contracts.ts`](../src/repositories/repository-contracts.ts) re-exports all `I*Repository` interfaces for docs and future DI.

---

## 3. Feed type contracts

Types live in [`src/types/sportbook.ts`](../src/types/sportbook.ts). Mock source file per repository:

| Feed type | Repository | JSON (`src/data/en/`) | Real API notes |
|-----------|------------|------------------------|----------------|
| `SportsMenuFeed` | `sportsMenuRepository` | `sports-menu.json` | Large tree; i18n keys not inline copy; `matches[]` for sidebar live cards |
| `SportsMenuLiveMeta` | `sportsMenuLiveMetaRepository` | `sports-menu-live-meta.json` | Display counts — likely **computed** server-side later |
| `RegistrationReferenceFeed` | `registrationReferenceRepository` | `registration-countries.json`, `registration-currencies.json` | Reference lists; country flags as static assets |
| `FavoriteMatchesFeed` | `favoriteMatchesRepository` | `favorite-matches.json` | User-specific → **API_CONTRACT_REQUIRED** |
| `RecommendedFeed` | `recommendedRepository` | `recommended.json` | Personalized rail |
| `TopCompetitionsFeed` | `topCompetitionsRepository` | `top-competitions.json` | |
| `TopGamesFeed` | `topGamesRepository` | `top-games.json` | Carousel slides |
| `BettingPanelFavoriteBetsFeed` | `bettingPanelFavoriteBetsRepository` | `betting-panel-favorite-bets.json` | |
| `BettingPanelMobileAppPromoFeed` | `bettingPanelMobileAppRepository` | `betting-panel-mobile-app.json` | |
| `DashboardFeed` | `dashboardRepository` | `dashboard-feed.json` | Nested `championships[].events[]` with markets |
| `ExpressDayFeed` | `expressDayRepository` | `express-day.json` | Dual panels (`panels[]`) |
| `HomeHeroFeed` | `homeHeroRepository` | `home-hero.json` | Heroes + game strip |

### Aggregates

| Type | Composition |
|------|-------------|
| `BettingShellData` | Shell feeds + `favoriteMatchesResource` + `recommendedResource` + denormalized `favoriteMatches` / `recommended` + `locale` |
| `HomePageData` | `BettingShellData` + `dashboard` + `expressDay` + `homeHero` |

### Essential vs optional shell feeds (FOUNDATION-01)

| Tier | Feeds | Loader behavior |
|------|-------|-------------------|
| **Essential** | `sportsMenu`, `sportsMenuLiveMeta`, `registrationReference`, `topCompetitions`, `topGames`, betting-panel promos | Single `Promise.all` — a thrown repo rejects the whole shell load (layout `error.tsx`) |
| **Optional (isolated)** | `favoriteMatches`, `recommended` | `settleResource` via injectable `HomePageLoaders`; failure → `ResourceState` error without blocking other shell or main feeds |

Denormalized `favoriteMatches` / `recommended` on `BettingShellData` remain convenience snapshots (`data ?? []`) for props that still expect plain feeds.

### Likely API mismatches (plan ahead)

| Topic | Mock today | Future API risk | Classification |
|-------|------------|-----------------|----------------|
| i18n | `*Key` fields + `messages/en.json` | API may return raw strings per locale | `API_CONTRACT_REQUIRED` — map in repository or BFF |
| Odds | `number` on outcomes | Decimal strings, suspended `null`, trend metadata | `API_CONTRACT_REQUIRED` — keep `Outcome` shape, map in repo |
| Live match identity | Menu `SportMenuMatchNode.id` vs dashboard `SportEvent.id` | Single canonical event id | `OWNER_DECISION_REQUIRED` — [`EventNavItem`](../src/types/sportbook.ts) documents FE nav; align ids in contract |
| Favorites / recommended failure | Isolated loaders + `ResourceState` | Extend pattern to other deck widgets if product requires | `PRESERVE_EXISTING` |
| Locale | Only `en` JSON; repo throws if `locale !== DEFAULT_LOCALE` | Multi-locale feeds or CMS | `API_CONTRACT_REQUIRED` |
| `(betting)/layout` | Always `DEFAULT_LOCALE` for shell | Child `[locale]` routes vs parent layout params | `SAFE_TO_DEFER` until multi-locale product (see §4) |
| `proxy.ts` | Direct JSON import for id set | Should call same menu source as repository | `PRESERVE_EXISTING` — use [`collectSportMenuMatchIds`](../src/lib/sports-menu-tree.ts) (shared with live page) |

---

## 4. Locale and layout (`SAFE_TO_DEFER`)

Next.js **parent** `(betting)/layout.tsx` does not receive `[locale]` from child segments. Today:

- `/` and `/en/...` shell data both use `DEFAULT_LOCALE` in the layout.
- Live page calls `getBettingShellData(locale)` for match lookup and passes `shell.locale` into the detail view.

When multi-locale feeds ship: either nest `SportbookShell` under `[locale]/layout` with explicit `getBettingShellData(locale)`, or inject locale via middleware/header — **owner decision**, not blocked for single-locale mock.

---

## 5. Shared menu helpers

[`src/lib/sports-menu-tree.ts`](../src/lib/sports-menu-tree.ts):

- `collectSportsMenuRoots` / `findSportMenuMatchById` — live route
- `collectSportMenuMatchIds` — edge `proxy` id guard

Keeps menu traversal logic out of pages and avoids drift between proxy and RSC.

---

## 6. Phase 4 classifications summary

| Item | Label |
|------|--------|
| Document seam + feed contracts | `REQUIRED_NOW` (this file) |
| Repository `I*` interfaces | `PRESERVE_EXISTING` |
| Contract re-export barrel | `REQUIRED_NOW` (Phase 4) |
| Menu tree helper + live/proxy DRY | `REQUIRED_NOW` (Phase 4) |
| HTTP / Query / auth | `API_CONTRACT_REQUIRED` |
| Layout locale vs `[locale]` routes | `SAFE_TO_DEFER` |
| Map API errors in services | `API_CONTRACT_REQUIRED` |

---

## 7. Validation

After seam or repository changes:

```text
npm run check:import-boundaries
npm run lint
npm run typecheck
npm run test:integration
```

Build / full `verify` only when owner approves on that turn.