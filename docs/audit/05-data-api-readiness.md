# Step 05 — Data Architecture and API Readiness Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main`  
**Audience:** external frontend data architect without repository access  
**Stage:** read-only data / API-readiness audit — no implementation

This report continues from:

- [`docs/audit/01-project-discovery.md`](01-project-discovery.md) §10
- [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md) §§9–11 and ARCH-001/002/003/009–015/018/019/022
- [`docs/audit/03-design-system.md`](03-design-system.md) (not repeated)
- [`docs/audit/04a-layout-architecture.md`](04a-layout-architecture.md) (not repeated)
- [`docs/audit/04b-browser-verification.md`](04b-browser-verification.md) §§8–9

Architecture, token, layout, and browser audits are reused, not repeated. Runtime claims already measured in Step 04B are cited, not remeasured.

**Owner-confirmed constraints for this step**

- Frontend development stage.
- Backend API contracts are not available.
- API client implementation and library selection are **DEFERRED BY DESIGN**.
- Do not select RTK Query, TanStack Query, Axios, Redux Toolkit, Zustand, or another networking / state / form library.

---

## 1. Executive Summary

Sportbook already has a usable mock data seam: pages call `getHomePageData("en")`, a service fans out to ten JSON repositories, and `SportbookShell` passes typed feeds into UI. That seam is suitable for the current visual clone and is the right place to attach a future backend later. No HTTP client, `fetch`, or runtime schema validator exists in `src/`.

The current frontend can accommodate future backend integration **without a new store or API library now**, provided later work keeps the page → service → repository boundary and does not invent contracts.

Material data findings that were not fully decided in earlier audits:

1. **ARCH-002 remains a confirmed rule violation.** Four client modules still import JSON. Step 05 decides the smallest correction: live-meta counts belong on the existing sports-menu / `HomePageData` path; registration countries and currencies are static reference lists and should arrive as typed props, not a new repository.
2. **Live and sports header counts are not derived from menu JSON.** LIVE uses `sports-menu-live-meta.json` (`1489` / `498`). SPORTS hardcodes `8424` in the header component. Neither equals the mock tree.
3. **Match identity is split.** `/en/live/[matchId]` walks `sports-menu.json`. Dashboard events use a different id set (`evt-*`). Express legs use numeric ids (`229827`). Drawer markets ignore `event.markets`.
4. **`Promise.all` in `getHomePageData` fails the whole page if any repository throws.** There is no `src/app/error.tsx`. Isolation is not a confirmed product requirement, so this audit does **not** recommend replacing `Promise.all` now.
5. **Sidebar loading / empty / error UI exists in code and is unreachable** on current routes (Step 04B B04-10 **BLOCKED**). Empty favorites is the only product empty state that current mock data actually renders.
6. **Registration and bet-slip placement are mock UI.** Forms do not validate. `signup.validation.phoneRequired` is unused. No place-bet action is wired.

API library selection, caching strategy, polling, and WebSockets remain **DEFERRED BY DESIGN** / **INSUFFICIENT EVIDENCE**. A live-sports label is not a real-time requirement.

This audit did not modify application source, styles, tokens, rules, or dependencies, and did not run harnesses, builds, Playwright, production API calls, or commits. The only write from this step is this report. Concurrent P8.34 working-tree files were inspected only where they affect bet-slip local state.

---

## 2. Git Baseline and Scope

### Git check at audit time

| Item | Value |
|------|--------|
| HEAD | `54a1ae5c29f297732640e9c3afb5eefd082329d8` |
| Branch | `main`, tracking `origin/main` |
| Last commit | `54a1ae5 feat: add clear bet slip confirmation modal and update bet slip styling` |
| Commits since Step 01 baseline | None |
| Working tree at first git check | Untracked `docs/` only |
| Working tree at report write | Concurrent uncommitted P8.34 work appeared outside this audit: `src/components/bet-slip/bet-slip-panel.tsx`, `src/components/bet-slip/baseline-odds-panel.tsx`, `src/messages/en.json`, `references/user-intake/manifest.json`, and P8.34 intake images. This audit did not create or edit those files. |
| Application source vs HEAD | Data-layer files (`repositories`, `services`, JSON feeds, types, storage helpers, ARCH-002 modules) remain as at `54a1ae5`. Bet-slip panel UI gained local baseline-odds chrome in the working tree. |

### In scope

- Data lifecycle from JSON / messages / client state through UI
- Source classification
- Repository and service responsibilities, including `Promise.all` failure
- ARCH-002 ownership decisions
- TypeScript models and transformation inventory
- State ownership, persistence, and Step 04B runtime observations
- Loading / empty / error reachability
- Registration and other form architecture
- Future API impact, caching / real-time classification, backend checklist

### Out of scope

- Application, CSS, token, rule, or dependency changes
- API client, adapter, repository, or harness creation
- Library selection
- Build, Playwright, lint, typecheck
- Production API requests
- Invented endpoints, schemas, auth, or WebSocket contracts
- Visual P8 acceptance

### Method

Static source inspection of `src/app`, `src/services`, `src/repositories`, `src/data/en`, `src/types`, `src/lib`, `src/messages`, and representative UI modules. Import search for JSON, `fetch` / Axios / `XMLHttpRequest`, `localStorage`, and schema libraries. No browser run in this step.

---

## 3. Existing Data Architecture

Step 01 already inventoried the ten repositories and thirteen JSON files. This section traces ownership, transformations, and interaction after that inventory.

### Actual data-flow diagram

```mermaid
flowchart TD
  homePage["src/app/page.tsx getHomePageData('en')"]
  livePage["src/app/en/live/matchId/page.tsx getHomePageData('en')"]
  service["home-page.service.ts Promise.all"]
  repos["10 JSON repositories"]
  jsonFeeds["10 src/data/en feed JSON files"]
  types["src/types/sportbook.ts HomePageData"]
  shell["SportbookShell"]
  i18n["src/lib/i18n.ts + src/messages/en.json"]
  liveMeta["sports-menu-live-meta.json"]
  liveHeader["left-sidebar-live-menu-header.tsx"]
  collapsedRail["left-sidebar-collapsed-rail.tsx"]
  sportsCount["left-sidebar-sports-menu-header.tsx hardcoded 8424"]
  countries["registration-countries.json"]
  currencies["registration-currencies.json"]
  oneClick["registration-one-click-fields.tsx"]
  phone["registration-phone-mega-field.tsx"]
  drawerMock["event-markets-drawer.tsx CORE/QUICK/STATS constants"]
  navState["SportsNavProvider"]
  filter["filter-dashboard.ts + sports-tree stream filter"]
  slip["BetSlipProvider in-memory selections"]
  coupon["localStorage sportbook:coupon:v1"]
  promo["localStorage sportbook:betting-panel-app-promo:dismissed"]
  drawerStore["localStorage sb_markets_drawer_state_v1"]

  homePage --> service
  livePage --> service
  service --> repos
  repos --> jsonFeeds
  repos --> types
  service --> types
  types --> shell
  shell --> i18n
  liveMeta --> liveHeader
  liveMeta --> collapsedRail
  sportsCount --> shell
  countries --> oneClick
  currencies --> oneClick
  currencies --> phone
  drawerMock --> slip
  shell --> navState
  navState --> filter
  shell --> slip
  slip --> coupon
  shell --> promo
  shell --> drawerStore
```

### Lifecycle

1. **JSON source.** Locale mock feeds live under `src/data/en/`. Messages live under `src/messages/en.json`.
2. **Repository.** Each of the ten repositories imports one `en` JSON file, throws if `locale !== "en"`, and returns `json as FeedType`.
3. **Service.** `getHomePageData` loads the ten feeds with `Promise.all` and returns `HomePageData`. It does not transform feeds.
4. **Page.** Both routes call `getHomePageData("en")`. The live page additionally walks sports-menu nodes for `matchId`.
5. **Component props.** `SportbookShell` destructures `HomePageData` and passes feeds to sidebar, hero, dashboard, express, and right rail.
6. **Rendered UI.** Labels resolve through `t(locale, key)`. Missing keys fall back to the key string (`src/lib/i18n.ts` lines 38–40).
7. **User interactions.** Odds clicks, deck cards, favorite-bet widget, express “add bundle”, and markets drawer write `BetSelection` objects into `BetSlipProvider`.
8. **Local state or persistence.** Slip selections stay in memory. Coupon, promo dismiss, and markets-drawer chrome use `localStorage`. Collapse, filter, registration, and stake stay in React state.

### Representative flows

| Feature | Source | Path to UI | Interaction / derived state |
|---------|--------|------------|-----------------------------|
| Sports navigation | `sports-menu.json` | `sports-menu.repository` → service → shell → `SportsSidebar` / tree / mobile rail | `SportsNavProvider` holds selected sport, LIVE/SPORTS, expand sets |
| Live sports counts | `sports-menu-live-meta.json` | Direct client import in live header and collapsed rail | Counts displayed; `liveCoverage` filters tree/dashboard separately |
| Sports events count | Hardcoded `8424` in `left-sidebar-sports-menu-header.tsx` line 507 | No repository | Display only |
| Dashboard events | `dashboard-feed.json` | `dashboard.repository` → `FilteredBettingDashboard` | Sport / live / stream filters; pin sort |
| Match details | Sports-menu match nodes | Live page `findMenuMatchById` | Missing match falls back to raw `matchId` and em-dash scores |
| Odds | `Outcome.odds` on dashboard; deck `outcomes`; favorite-bet `odds` / `oddsText`; express `odds` | Props into odds cells / cards | Click copies odds into slip; `null` odds render `MatchOddsEmpty` |
| Favorite matches | `favorite-matches.json` (`items: []`) | repository → deck | Empty hint is reachable |
| Recommended | `recommended.json` | repository → deck cards | Odds click adds slip selection |
| Top competitions | `top-competitions.json` | repository → deck | `href` optional; fallback `#champ-${id}` |
| Game cards | `home-hero.json` `games` | `home-hero.repository` → `GameCardsStrip` | Local active-id chrome only |
| Hero banners | `home-hero.json` `heroes` | same feed → `HeroCarousel` | Local index; 8s interval unless reduced motion |
| Express panels | `express-day.json` | repository → `ExpressDaySection` | Local stepper; add legs to slip |
| Registration | Messages + country/currency JSON + hardcoded `+91` | Direct JSON in field modules | Mock submit sets local `submitted` |
| Bet slip | In-memory `BetSelection[]` | `BetSlipProvider` | Stake, tabs, settings, and baseline-odds draft local to panel; optional coupon save/load |
| Betting-panel widgets | favorite-bets JSON, mobile-app JSON, promo storage | repositories → rail | Carousel index; promo dismiss |

### Previously unexamined dependencies

- Live match detail does not read `dashboard-feed.json`. Dashboard event ids (`evt-bbl-1`, …) do not appear as sports-menu match ids (`ind-sl-odi-2`, …).
- Event-row links are built, then click is prevented (`event-row.tsx` lines 75–77 and 103–105). Match navigation from the listing is not a live data path today.
- Markets drawer receives `event` for identity and team keys, then renders hardcoded `CORE_MARKETS`, `QUICK_EVENTS_MARKETS`, and `STATS_MARKETS` (`event-markets-drawer.tsx` lines 38, 144, 243). It does not read `event.markets`.
- `SportbookShell` passes `initialSportId=""` (`sportbook-shell.tsx` line 55). Empty sport id means “all” in `filterDashboardBySport` (`filter-dashboard.ts` lines 28–29).
- `HomePageData` has no live-meta, countries, or currencies fields.
- `src/lib/i18n.ts` is the only non-repository JSON import that is not a UI client module. That path matches the documented i18n rule.

---

## 4. Data Source Classification

Do not assume every JSON file becomes an API endpoint. Owner-confirmed requirements are separated from possible future scenarios.

### Owner-confirmed now

| Requirement | Status |
|-------------|--------|
| Mock JSON data layer | VERIFIED |
| No backend / no API client | VERIFIED (`ARCH-022`) |
| API library selection deferred | DEFERRED BY DESIGN |
| Registration and place-bet are mock | VERIFIED (`AGENTS.md`; registration mock success; no place-bet handler) |
| UI must not import JSON in client modules | Documented rule; four exceptions remain (`ARCH-002`) |

### Classification table

| Category | Source | Consumers | Owner-confirmed vs future |
|----------|--------|-----------|---------------------------|
| Static application configuration | `Locale = "en"`; repository `en`-only guard; Next metadata `"Sportbook"`; `TIME_FILTER_TREE`; bet-type / odds-policy option constants; `DEFAULT_SUB_GAMES`; phone `+91` | Pages, repositories, sidebar header, slip, event row, phone field | Confirmed current implementation. Future locale routing is not required yet (`ARCH-019`) |
| Brand-dependent configuration | `t(locale, "app.normal.brand")` → `"Sportbook"`; layout metadata; no `src/config/branding.ts` | Shell header, document metadata | Branding config is planned, not implemented. Do not treat current strings as a multi-site contract |
| Translation and localization | `src/messages/en.json` via `src/lib/i18n.ts` | Almost all UI copy | Confirmed. Catalogs are English-only |
| Mock product data | Ten repository JSON feeds | Home / live shell | Confirmed mock. Future replacement is a **possible** scenario, not a confirmed endpoint map |
| Static reference lists | `registration-countries.json` (15 rows), `registration-currencies.json` (3 rows) | Registration fields | Current mock lists. Whether they stay static or become server lists is **unconfirmed** |
| Display-only mock counts | `sports-menu-live-meta.json`; hardcoded SPORTS `8424` | Live header, collapsed rail, sports header | Current mock chrome. Not derived from tree counts |
| Hardcoded market mock | Drawer `CORE_MARKETS` / `QUICK_EVENTS_MARKETS` / `STATS_MARKETS` | Markets drawer | Current mock. Not in any repository |
| Potential future server-provided data | Dashboard, sports menu, live counts, odds, scores, match detail, express, hero, recommended, top games, favorite bets | Same UI consumers | **Possible future scenario only.** No contract exists |
| User interaction state | Slip selections; sports filter; collapse; streams; pin ids; registration tab/fields; slip stake/settings; carousel indices; drawer open groups | Providers and local components | Confirmed client state |
| Persistent user preferences | Coupon `sportbook:coupon:v1`; promo dismiss; markets drawer chrome | Save/load, mobile-app widget, drawer | Confirmed local persistence. Not account sync |
| Derived or calculated data | `totalOdds` product; `potentialWinnings`; filtered dashboard; stream-filtered tree; `hasExpandedRows`; empty-menu → sidebar `empty`; formatted odds/times | Slip, dashboard, sidebar | Confirmed presentation / client derivation |

### JSON files that should not be assumed to become endpoints

| File | Why it may stay local |
|------|------------------------|
| `registration-countries.json` | Short static reference list for mock registration |
| `registration-currencies.json` | Three mock currencies |
| `betting-panel-mobile-app.json` | Download / QR promo chrome |
| `home-hero.json` | Marketing banners and game-card chrome; may later mix CMS and product data |
| `src/messages/en.json` | Localization catalog, not a product feed |

Product-like mock feeds (dashboard, sports menu, live meta, odds-bearing decks, express, favorite bets) are the more plausible future server candidates. That remains a scenario, not a requirement.

---

## 5. Repository and Service Assessment

Step 02 already recorded the shared repository pattern (`ARCH-001`, `ARCH-014`). This section evaluates responsibility, reuse, leakage, and failure.

### Layer responsibilities

| Layer | Current responsibility | Assessment |
|-------|------------------------|------------|
| JSON files | Committed mock payloads | Suitable for clone stage |
| Repository | Locale guard + typed JSON read | Meaningful boundary for mock data. Interfaces are one-method getters. Implementations are not HTTP clients |
| Service | Parallel load of ten feeds into `HomePageData` | Useful orchestration. No mapping, no partial-failure handling |
| Page | Call service; live page resolves match from sports menu | Pages do not import JSON |
| UI | Render props; some client JSON bypasses | Most features stay behind props. ARCH-002 modules and drawer constants leak data ownership into UI |

### Interfaces and reuse

Each repository exports an `I*Repository` type and a singleton instance. The service depends on those singletons, not on a factory. For the current mock app this is sufficient. The interfaces would remain useful later if a second implementation appeared, but no second implementation exists.

Repositories duplicate the same four-step body. That duplication is small and consistent. Extracting a generic JSON loader is an optional later cleanup, not a current requirement.

### Service orchestration and `Promise.all`

```13:36:src/services/home-page.service.ts
export async function getHomePageData(locale: Locale = "en"): Promise<HomePageData> {
  const [
    sportsMenu,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    expressDay,
    homeHero,
    bettingPanelFavoriteBets,
    bettingPanelMobileAppPromo,
  ] = await Promise.all([
    sportsMenuRepository.getSportsMenu(locale),
    favoriteMatchesRepository.getFavoriteMatches(locale),
    recommendedRepository.getRecommended(locale),
    topCompetitionsRepository.getTopCompetitions(locale),
    topGamesRepository.getTopGames(locale),
    dashboardRepository.getDashboardFeed(locale),
    expressDayRepository.getExpressDay(locale),
    homeHeroRepository.getHomeHero(locale),
    bettingPanelFavoriteBetsRepository.getBettingPanelFavoriteBets(locale),
    bettingPanelMobileAppRepository.getBettingPanelMobileAppPromo(locale),
  ]);
```

Current mock repositories only throw for unsupported locale. Both pages hardcode `"en"`, so the throw path is unused in normal routing.

If one repository later throws:

- `Promise.all` rejects.
- Neither page catches the error.
- `src/app` has no `error.tsx` or `loading.tsx` (`ARCH-013`).
- The route fails as a whole. Independent sections cannot render.

**Do not change `Promise.all` now.** Independent section rendering is not an owner-confirmed failure requirement. Local JSON reads are not independent network failures today. Isolation can be designed after contracts and failure UX exist.

Live route payload coupling remains `ARCH-003`: live still loads unused home-main feeds because the shell requires `HomePageData`.

### UI dependency on JSON-specific shapes

Most UI depends on `sportbook.ts` feed types, which currently match the JSON files. That is acceptable while JSON is the source of truth.

Leakage beyond that:

- Four client JSON imports (`ARCH-002`).
- Drawer market constants with English `title` / `label` strings, not i18n keys.
- SPORTS header count `8424` in JSX.
- Event row fallback `"Event in progress"` (`event-row.tsx` line 173).
- Favorite-bet widget prefers optional `oddsText` over numeric `odds`.

### Failure propagation today

| Failure | Current behavior |
|---------|------------------|
| Unsupported locale | Repository throws; page fails |
| Missing i18n key | UI shows the key |
| Empty favorites | Deck empty hint |
| Empty dashboard after filter | `sports.normal.noEvents` |
| Empty hero / games / favorite-bet slides | Section returns `null` |
| Unknown live `matchId` | Detail view renders with `matchId` fallbacks |
| `localStorage` read error | Helpers return safe defaults |
| Coupon write error | Uncaught (`ARCH-018`) |

---

## 6. Direct JSON Import Decisions

ARCH-002 already classified the four client imports as a confirmed rule violation. This section decides ownership and the smallest correction. No files are changed in this step.

### Sports live metadata

**Evidence**

- `src/data/en/sports-menu-live-meta.json`: `{ "allCount": 1489, "streamCount": 498 }`
- `left-sidebar-live-menu-header.tsx` lines 9 and 38–79
- `left-sidebar-collapsed-rail.tsx` lines 16 and 141
- Counts are not computed from `sports-menu.json`. The menu file contains 44 `"matches"` arrays and 15 `"hasStream": true` flags. Rail shortcut `live.eventCount` is `12`.

**Responsibility:** product-like mock counts for LIVE chrome. Duplicated into two client modules.

**Belongs in:** existing sports-menu data boundary. Smallest maintainable correction:

1. Add a typed live-meta object to the sports-menu feed or to `HomePageData`.
2. Load it through the existing sports-menu repository or `getHomePageData`.
3. Pass `allCount` / `streamCount` as props into the live header and collapsed rail.

A new repository is unnecessary. Shared static config is the wrong owner because these values behave like product counts, not app constants.

SPORTS header `8424` is the same class of problem and is **not** one of the four ARCH-002 files. It should follow the same prop path if counts are later centralized. It is recorded separately as DATA-002.

### Registration countries

**Evidence**

- `registration-one-click-fields.tsx` lines 8 and 23–28
- JSON rows use `id`, `labelKey`, optional `flagSrc`, matching `SbScrollSelectOption`
- No type in `sportbook.ts`
- List is 15 mock countries, not a full country catalog

**Responsibility:** static reference list for mock one-click registration.

**Belongs in:** typed props from `RegistrationWidget`, sourced from shared static configuration imported on the server side of the tree (page / shell / a non-client config module). A repository is justified only if these lists later become server-provided product data. That is unconfirmed.

### Registration currencies

**Evidence**

- Imported by one-click fields (default `eur`) and phone fields (default `inr`)
- Same `SbScrollSelectOption` shape
- Three mock currencies

**Responsibility:** static reference list shared by two registration tabs.

**Belongs in:** the same static configuration / typed props path as countries. Do not add a repository now. Do not leave the JSON import inside the client field modules.

### Smallest correction summary

| Data | Recommended owner | Avoid |
|------|-------------------|-------|
| Live meta counts | Existing sports-menu / `HomePageData` props | New repository; client JSON |
| Countries | Shared static config → typed props | New repository unless lists become server data |
| Currencies | Same static config → typed props | Duplicate imports in two client fields |

This restores the documented rule without adding layers.

---

## 7. TypeScript Data Models

Primary file: [`src/types/sportbook.ts`](../../src/types/sportbook.ts) (308 lines). Step 02 ARCH-015 already accepted one shared file.

### Domain vs UI types

| Kind | Examples | Location |
|------|----------|----------|
| Domain / feed | `DashboardFeed`, `SportsMenuFeed`, `SportEvent`, `Outcome`, `ExpressDayFeed` | `sportbook.ts` |
| Page contract | `HomePageData` | `sportbook.ts` lines 296–307 |
| Load-state union | `SidebarLoadState` | `sportbook.ts` line 3 |
| Slip snapshot | `BetSelection`, `SavedCouponSnapshot` | `sportbook.ts`; `bet-slip-storage.ts` |
| UI / provider | `LiveMenuCoverage`, `BettingPanelStreamItem`, `SbScrollSelectOption` | Next to providers / `sb-scroll-select.tsx` |
| Drawer-only | `DrawerOutcome`, `DrawerMarketGroup` | `event-markets-drawer.tsx` |
| Registration lists | none | JSON inferred only |

### Observations

- **Optional / nullable:** many UI fields are optional (`href`, scores, `flagSrc`, `trend`). `Outcome.odds` is `number \| null`. Live detail uses optional `match`.
- **Duplication:** `SidebarDeckMatchCard` is reused by recommended and top games. Favorite-bet slides duplicate team / odds fields instead of referencing `SportEvent`. Drawer outcomes are a third odds shape.
- **Assertions:** every repository uses `as FeedType`. Coupon parse uses `as SavedCouponSnapshot`. Drawer storage uses `as Partial<PersistedDrawerState>`. i18n uses `as Record<string, unknown>`. These are compile-time assertions, not runtime validation.
- **`any`:** no explicit `any` found in `src/`. Non-null assertion `heroes[index]!` remains after a `count === 0` guard (`hero-carousel.tsx` line 38).
- **Identifiers:** string ids throughout. Namespaces differ by feed (`evt-*`, `ind-sl-odi-2`, express numeric strings, `rr-fav-*`).
- **Numbers:** odds, stakes, counts, and scores-as-numbers are JS `number`. No decimal library.
- **Dates:** dashboard `startTime` is ISO-8601 UTC (`2026-12-19T07:30:00.000Z`). Express uses preformatted `dateLine1` / `dateLine2`. Calendar uses `Date` locally.
- **Money:** stake is a number. Potential winnings append hardcoded `" INR"` (`bet-slip-panel.tsx` line 749). Max stake copy is `"1610 INR"`. Registration currency selection does not drive slip currency. Baseline odds are a local string draft and are not parsed into slip math.
- **Odds:** stored as `number` or `null`. Display formatting is per component.
- **Enums / unions:** string unions are used (`Locale`, `SidebarLoadState`, `ExpressDayPanelKind`, `MobileAppPlatformId`, trend, batting side). Suitable.
- **Deprecated:** `ExpressDayBundle` remains (`ARCH-016`).

### Completeness assumptions in UI

- Odds cells assume `outcome.odds == null` is the empty case; they do not guard `NaN`.
- Favorite-bet widget assumes `feed.slides[safeIndex]` exists or returns `null`.
- Mobile-app widget assumes `feed.platforms[0]` if the selected platform is missing.
- Live detail assumes missing `match` can fall back to `matchId`.
- `readSavedCoupon` assumes parsed `selections` items are `BetSelection` after only an `Array.isArray` check.
- Repositories assume committed JSON matches feed types.

### Runtime validation boundary later

Once payloads are external, validation is required at the repository / service boundary for every feed that crosses the network, plus coupon restore. TypeScript assertions must not be treated as that validation. No schema library is present, and none is recommended until contracts exist.

Registration country / currency objects should receive a shared type when they leave client JSON imports. That type can be `SbScrollSelectOption` or a small alias; a new domain package is unnecessary.

---

## 8. Mapping and Transformation Inventory

No repository or service currently maps payloads. Transformations live in UI, one filter helper, and storage parsers.

| Operation | Where | Kind | Notes |
|-----------|-------|------|-------|
| Dashboard sport / live / stream filter | `src/lib/filter-dashboard.ts` | Domain filter | `cricket-*` ids collapse to `cricket` |
| Sports-tree stream filter | `left-sidebar-sports-tree.tsx` lines 286–308 | Domain filter | Uses `hasStream` on matches |
| Pin championship / event sort | `betting-dashboard.tsx` lines 23–31; `championship-group.tsx` lines 204–212 | Presentation order | Local pin ids |
| Drawer group filter / pin sort / search | `event-markets-drawer.tsx` lines 415–430 | Presentation | Searches hardcoded English titles |
| Live match tree walk | live `page.tsx` lines 7–19 and 30–36 | Lookup | Sports-menu only |
| Collapsed-rail flatten | `left-sidebar-collapsed-rail.tsx` lines 59–64 | Mapping | Concatenates menu bands |
| i18n key → string | `t()` | Presentation | Fallback to key |
| Kickoff time | `event-row.tsx` `formatKickoff` lines 35–41 | Presentation | `toLocaleTimeString`; invalid ISO not guarded |
| Odds display | odds cell / slip `toFixed(3)`; favorite-bet `toFixed(2)` or `oddsText`; deck card trims trailing zeros; express `toFixed(3)` | Presentation | Inconsistent formatters |
| Baseline odds draft | `BetSlipPanel` local string + `BaselineOddsPanel` | Local UI | Save closes the panel; value is not applied to `totalOdds` or persisted |
| Combined odds | `BetSlipProvider` product; express uses feed `combinedOdds` | Derived | Slip product is client-side |
| Potential winnings | `stake * totalOdds` then `toFixed(2)` | Derived money | Currency suffix hardcoded |
| Empty menu → sidebar empty | `sports-sidebar.tsx` lines 55–61 | Derived load state | Unreachable empty mock today |
| Default sub-games | `event-row.tsx` lines 55–61 and 78 | Fallback | Invented when `subGames` omitted |
| Coupon parse | `bet-slip-storage.ts` | Persistence mapping | Array check only |
| Drawer persist parse | `event-markets-drawer.tsx` lines 317–350 | Persistence mapping | Partial defaults |
| JSON feed read | repositories | None | Pass-through assertion |

### Duplication and coupling

- Odds formatting is duplicated and inconsistent (DATA-005).
- Stream filtering exists twice: dashboard events use `streamAvailable`; sidebar tree uses match `hasStream`.
- Live counts are not aggregated from either tree.
- Drawer markets are coupled to component constants, not `SportEvent.markets`.
- Express add-to-slip stores `outcomeLabelKey: leg.marketLabelKey` (`express-day-panel.tsx` line 32), mixing market and outcome keys.
- Drawer add-to-slip always stores `outcomeLabelKey: "outcome.normal.w1"` (`event-markets-drawer.tsx` line 502).

Presentation formatting should stay in UI. Domain filters already have a helper for the dashboard; the tree filter is local to the sidebar. A new adapter layer is not justified until an external payload shape exists.

SPORTS time-filter state (`selectedLabelKey`, from/to dates) stays inside `SportsTimeFilterDropdown`. The sports tree does not read it. The control is mock chrome, not a data filter.

---

## 9. State Ownership Matrix

Step 02 §9 is the baseline. This matrix adds data source, reset, recommended responsibility, Step 04B runtime evidence, and open product decisions. Persistence is not assumed for every state.

| State | Current owner | Source | Consumers | Lifetime | Persistence | Reset conditions | Recommended responsibility | Evidence | Outstanding product decisions |
|-------|---------------|--------|-----------|----------|-------------|------------------|----------------------------|----------|-------------------------------|
| Bet selections | `BetSlipProvider` | Odds / deck / express / favorite / drawer clicks | Slip, odds pressed state, right rail registration swap | Page shell mount | None for current selections | Home ↔ live remount; clear; remove | Keep in-memory client state | 04B: home ↔ live resets slip | Must slip survive route changes? (`ARCH-012`) |
| Saved coupon snapshot | `BetSlipProvider` + `bet-slip-storage.ts` | `localStorage` `sportbook:coupon:v1` | Save/load panel | Browser storage | Yes, key version `v1` | Explicit save overwrite; no TTL | Persist only saved coupon, not live slip, unless owner says otherwise | 04B: key remained after navigation | Stale coupon policy; load-after-save UI not fully retested in 04B |
| Sports filter / LIVE-SPORTS / expand | `SportsNavProvider` | Defaults + user | Sidebar, dashboard, mobile rail | Page shell mount | None | Route remount; collapse-all path | Keep client state | 04B did not independently confirm filter persistence | Should LIVE/SPORTS survive navigation? |
| Left / right collapse | Rail providers + `useLgAutoCollapse` | Default `false`; media band 1024–1279 | Shell, rails, grid sync | Page shell mount | None | Route remount; resize band overwrite | Keep client state; product must confirm resize overwrite | 04B: collapse resets on navigation; manual collapse at 1280 overwritten after leaving band | Should manual expand persist across the `lg` band? |
| Active streams | `BettingPanelProvider` | Event-row stream open | Right rail widgets | Page shell mount | None | Close; remount | Client session state | Code only | None recorded |
| Pin events | `BettingDashboard` | User pin | Championship order | Dashboard mount | None | Remount / leave home main | Local UI state | Code only | Persist pins? Unconfirmed |
| Registration tab / mock submit | `RegistrationWidget` | Default `oneClick` | Form | Widget mount | None | Tab change clears `submitted` | Mock local state | Code; 04B registration sheet screenshot exists | Real registration is a non-goal now |
| Registration field values | Field modules / uncontrolled inputs | Defaults `in` / `eur` / `inr` | FormData via hidden inputs | Field mount | None | Tab unmount | Local form state | Code | Future validation owner |
| Slip UI stake / tabs / settings / baseline odds | `BetSlipPanel` | Defaults stake `300`, settings flags, empty baseline string | Panel | Panel mount | None | Remount; baseline closes when slip empties | Local UI state | Code; working-tree `baseline-odds-panel.tsx` | Currency / max-stake source later; whether baseline odds must persist or affect placement |
| Markets drawer chrome | `EventMarketsDrawer` | Defaults + `sb_markets_drawer_state_v1` | Drawer | Drawer mount | Yes | Storage parse fallback | Persist chrome only | ARCH-011 | Whether drawer prefs are product requirements |
| Mobile app promo dismiss | `BettingPanelMobileAppWidget` | `localStorage` read during render | Widget visibility | Widget mount | Yes | Close handler | Persist preference **after** hydration-safe init | ARCH-009; 04B hydration FAIL | None; defect is confirmed |
| Header height CSS var | `SiteChrome` | ResizeObserver | Sticky CSS | Chrome mount | None | Unmount | Layout measurement, not product data | Step 04 | None |
| Live / sports counts | JSON / hardcoded JSX | Mock constants | Headers / collapsed rail | Module lifetime | None | Reload | Feed props, not client JSON | DATA-001 / DATA-002 | Whether counts become server aggregates |

### Persistence quality

| Store | Versioning | Invalid data | Write failure | Stale data |
|-------|------------|--------------|---------------|------------|
| Coupon | Key suffix `v1`; `savedAt` written, never read | Non-array `selections` → `null`; item shape unchecked | `writeSavedCoupon` has no try/catch (`ARCH-018`) | No expiry |
| Promo dismiss | Unversioned `"1"` flag | Non-`"1"` treated as not dismissed | try/catch ignore | Permanent until storage cleared |
| Markets drawer | Key suffix `v1` | Parse failure → defaults | try/catch ignore | No expiry; group ids are mock ids |

`readSavedCoupon()` returns `null` on the server. Step 02 did not confirm a coupon hydration mismatch. Step 04B confirmed promo hydration mismatch only.

Do not move all of this state into a global store. Current Context owners match the consumption graph.

---

## 10. Loading, Empty and Error State Matrix

`SidebarLoadState` is `"loaded" | "loading" | "empty" | "error"`. Pages never pass `sidebarState`, so the shell default is `"loaded"`. Step 04B marked skeleton geometry **BLOCKED**.

| Surface | Loading | Loaded | Empty success | Error | Partial / missing optional | Retry | Reachable now? | Visual representation | Shared dimensions? |
|---------|---------|--------|---------------|-------|----------------------------|-------|----------------|-----------------------|--------------------|
| Left sidebar | Skeleton components | Full deck + tree | Empty menu or `state="empty"` → status card | Status card; retry only if `onRetry` passed | Deck omitted unless loaded | Prop exists; shell does not pass it | Loading/error **unreachable**. Empty menu not in current JSON | Skeletons + status cards exist | Skeletons intended to match rail; 04B could not measure |
| Right rail | Collapsed / expanded skeletons | Registration / slip / promo | Status card if `state="empty"` | Status card | Favorite widget `null` if no slides; promo `null` if dismissed or no platform | Same unused `onRetry` | Loading/error **unreachable** | Same pattern as left | Same 04B block |
| Main dashboard | None | Filtered feed | `noEvents` copy | None | Null odds → `MatchOddsEmpty` | None | Empty filter result reachable if filter matches nothing | Empty section | Odds empty cell keeps odds-cell box |
| Match detail | Live `Suspense fallback={null}` | Match node | Unknown id still renders fallbacks | None | Missing scores → `—` | None | Loaded path reachable; pending UI unverified | Detail card | Fallback `null` (`ARCH-013`) |
| Favorites deck | None | List | Empty hint | None | Optional championship key | None | Empty **reachable** (`items: []`) | Hint copy | N/A |
| Recommended / top competitions / top games | None | Lists / slides | Body `null` / omitted | None | Optional scores | None | Empty mock not present | Empty body hidden | Stepper still shows `total={0}` for top games |
| Hero / games | None | Carousel / strip | `null` if empty | None | Optional `imageSrc` | None | Empty mock not present | Section disappears | Layout jump possible if emptied later |
| Express | None | Panels | Empty grid if `panels: []` | None | Optional bonus | None | Empty mock not present | Empty section | N/A |
| Registration | `SbButton` supports `loading`; unused | Form | N/A | Unused `signup.error.generic` | Optional flags on countries | None | Mock success reachable | Success text | N/A |
| Bet slip | None | Selections | Empty copy + favorite widget | None | Missing `oddsText` uses numeric format | None | Empty and filled reachable | Empty reference copy | N/A |
| Route | No `loading.tsx` | Page | N/A | No `error.tsx` | Live unused feeds still loaded | None | Loaded home/live reachable | Default Next error if throw | N/A |

### Determinations

- Loading, empty, and error **exist in sidebar/rail code** and are **not reachable** through normal routes.
- Empty favorites **is** reachable and is not treated as loading.
- Empty recommended / competitions / games hide content rather than showing `noData`.
- Missing optional fields generally degrade (null odds, missing flags, missing match).
- A repository throw can crash the route; feature isolation does not exist.
- `HomeHeroBlock` returns `null` when `heroes.length === 0`, which also hides the game strip (`home-hero-block.tsx` lines 11–12).
- Betting-panel `state="empty"` is not derived from empty favorite-bet slides.

### Minimum future test-only harness

Do not implement now. The smallest later harness is a non-production way to pass `sidebarState` (`loaded | loading | empty | error`) into `SportbookShell` without artificial delays or production data timing changes. That is the same minimum already recorded in Step 04B §8.

Not every future API state is mandatory now. Refreshing, stale-while-revalidate, and partial home payloads have **INSUFFICIENT EVIDENCE**.

---

## 11. Form Architecture and Validation

Registration is mock UI. Real registration and submission remain non-goals.

### Registration

| Topic | Current implementation |
|-------|------------------------|
| Ownership | `RegistrationWidget` owns tab + `submitted`. Fields own their own inputs |
| Tabs | Default `oneClick`. Switching tab clears mock success |
| One-click fields | Country / currency via `SbScrollSelect` (internal selected id + hidden input). Promo input uncontrolled |
| Phone fields | Phone and confirm code controlled. Currency / delivery selects. Promo uncontrolled. Country code button is static `+91` |
| Marketing consent | Uncontrolled checkbox, `defaultChecked`, phone tab only, outside `<form>` |
| Submit | `preventDefault`; sets `submitted`; shows `signup.success.mockSuccess` |
| Validation | Phone `required` attribute. Send SMS enabled when phone trim length > 0. Confirm enabled when code trim length > 0. No format, length, or match rules |
| Error messages | `signup.validation.phoneRequired` exists and is unused. No `aria-invalid`. No error alert |
| Submission state | No pending flag. Register button is not disabled after submit. Double submit is possible |
| `SbButton` loading | Implemented on the primitive; unused by registration |
| Static reference data | Direct JSON imports (`ARCH-002`) |
| Localization | Labels use `t()`. Validation catalog unused |

`SbScrollSelect` keeps selection in local state and writes a hidden input. Parent registration does not read those values on mock submit.

### Other forms / form-like UI

| Surface | Behavior |
|---------|----------|
| Bet-slip stake | Controlled number; stepper min 10; chips add; max button sets `1610`. No place-bet submit |
| Baseline odds | Controlled text + checkbox in `BaselineOddsPanel`. Save only closes the panel. No numeric validation |
| Save / load coupon | Save disabled when slip empty. Load enabled if snapshot exists **or** slip-code trim length > 0. Load handler ignores the typed code and only reads `localStorage` |
| Markets search | Local query filter over hardcoded groups |
| Sports time filter | Local dropdown / calendar chrome; does not filter feeds |
| Clear-slip dialog | Confirm / cancel only |

### Mock vs future backend validation

Current checks are UI enablement for a mock clone. Future backend validation, if registration or wagering is ever in scope, would need contracts for phone format, OTP, country/currency legality, promo codes, and error payloads. Those contracts do not exist. Do not add a form library on current evidence.

---

## 12. Future API Integration Impact Matrix

Impact is architectural, not a time estimate. No endpoints, methods, auth, or response shapes are assumed.

| Feature | Current source | Current data owner | Current UI dependency | Data boundary | Potential integration impact | Affected files | Required backend information | Recommended action | Confidence |
|---------|----------------|--------------------|-----------------------|---------------|------------------------------|----------------|------------------------------|--------------------|------------|
| Sports navigation | `sports-menu.json` | sports-menu repository | `SportsMenuFeed` tree, icon tokens, counts | Repository + props | MEDIUM — tree shape and ids are UI-coupled; live route walks this tree | repository, types, sidebar tree, live page | Whether menu is one resource or many; id format; localization of labels | Keep repository seam; do not invent menu API | HIGH on current code; UNKNOWN on future contract |
| Live sports counts | live-meta JSON + hardcoded 8424 | Client modules | Raw numbers in headers | None today | MEDIUM — counts must join the sports-menu boundary first | live header, collapsed rail, sports header, service/types | Whether counts are aggregates, cached, or decorative | Fix ARCH-002 / DATA-002 before any API | HIGH |
| Dashboard events | `dashboard-feed.json` | dashboard repository | `DashboardFeed` / `SportEvent` | Repository + filter helper | HIGH — listing, filters, odds, scores, streams all depend on this feed | dashboard repo, filter, dashboard UI | Event identity vs menu ids; live flags; market completeness | Keep feed type as UI contract until a real payload exists | HIGH / UNKNOWN |
| Match details | Sports-menu match node | Live page lookup | `SportMenuMatchNode` | Page helper | HIGH — no dedicated match feed; dashboard ids differ | live page, detail view, sports-menu JSON | Match id space; score model; not-found behavior | Do not add a match repository until a contract exists | HIGH |
| Odds | Nested on events / decks / express | Feed JSON | Numeric odds + local formatters | Props | HIGH — price precision, null odds, trend, and slip snapshot all depend on current numbers | odds cell, slip, deck, express, drawer | Precision, null meaning, change policy | Unify display formatting only when product confirms a format | HIGH |
| Favorite matches | empty JSON | favorite repository | Deck list / empty hint | Repository | LOW — empty mock; simple list type | deck, repository | Whether favorites are user-specific | Keep current empty-state path | HIGH |
| Recommended / top games | deck JSON | respective repositories | `SidebarDeckMatchCard` | Repository | MEDIUM — card model is UI-specific | deck cards, repositories | Card vs event identity | Keep card type until payload known | MEDIUM |
| Top competitions | competitions JSON | repository | id, nameKey, countryCode | Repository | LOW | deck, repository | Link targets | Keep | HIGH |
| Game cards / hero | `home-hero.json` | home-hero repository | banners + game variants | Repository | MEDIUM — marketing vs product split unknown | hero, games strip | CMS vs sports API ownership | Do not assume one endpoint | MEDIUM |
| Express panels | `express-day.json` | repository | Preformatted dates, combined odds | Repository | MEDIUM — dates and bonus already denormalized | express UI | Whether combined odds are server-calculated | Keep panel type | MEDIUM |
| Registration | messages + static lists | Client JSON + local state | Mock form | Broken for lists | LOW now (non-goal); HIGH if real registration is later required | registration modules | Full registration contract, if ever in scope | Keep mock; fix list ownership only | HIGH |
| Bet slip | In-memory selections | `BetSlipProvider` | `BetSelection` | Client state | MEDIUM — placement is unwired; coupon is local | provider, panel, storage | If placement exists later: accept/reject, odds change, currency | Do not persist live slip without a product decision | HIGH |
| Betting-panel favorite bets | favorite-bets JSON | repository | Slide model + optional `oddsText` | Repository | MEDIUM | widget, repository | Slide vs event identity | Keep | MEDIUM |
| Mobile app promo | mobile-app JSON + dismiss flag | repository + localStorage | Asset paths | Repository + storage | LOW | widget, storage | Asset hosting only | Keep; fix hydration separately (`ARCH-009`) | HIGH |
| Markets drawer | Hardcoded constants | Component | English labels + mock odds | None | HIGH — drawer is not on the feed path | `event-markets-drawer.tsx` | Extended market payload, if required | Treat as mock until a market contract exists | HIGH |
| i18n | `en.json` | `i18n.ts` | Key lookup | Catalog helper | LOW for English-only; UNKNOWN for more locales | messages, `t()` | Locale list; key ownership | Keep catalog | HIGH |

Overall: the repository seam keeps most features at **MEDIUM** rather than a rewrite, except where UI currently owns product-like data (counts, drawer markets, live match lookup).

---

## 13. Caching and Real-Time Readiness

No `fetch`, WebSocket, `EventSource`, or polling for product data exists. Hero carousel `setInterval` and slip leave-animation `setTimeout` are UI timers, not data refresh.

| Concern | Classification | Evidence |
|---------|----------------|----------|
| Server-side caching | INSUFFICIENT EVIDENCE | `next.config.ts` has `cacheComponents: true`; app code has no `"use cache"` (`ARCH-020`). Runtime effect unverified |
| Client-side server state | DEFERRED BY DESIGN | No server state exists. Do not add a cache library now |
| Cache invalidation | INSUFFICIENT EVIDENCE | No cache |
| Polling | INSUFFICIENT EVIDENCE | Live labels and mock scores do not prove polling |
| Real-time updates | INSUFFICIENT EVIDENCE | No socket code. Live UI is static JSON |
| Request cancellation | DEFERRED BY DESIGN | No requests |
| Pagination | INSUFFICIENT EVIDENCE | Feeds are complete mock arrays |
| Infinite scrolling | INSUFFICIENT EVIDENCE | Lists render in full |
| Background refresh | INSUFFICIENT EVIDENCE | No refresh path |
| Data deduplication | INSUFFICIENT EVIDENCE | One page load of local JSON |
| Optimistic updates | INSUFFICIENT EVIDENCE | Slip updates are local mock, not server writes |
| Current verified requirement for any of the above | None | Mock clone loads JSON once per request / navigation |

Do not select an implementation strategy until backend contracts, update frequency, and consistency rules exist.

---

## 14. Backend Information Checklist

Needed later. No answers are invented here.

- API documentation and owner
- Endpoint inventory, if a backend is introduced
- Example request and response payloads
- Error response format and retryability
- Authentication method
- Authorization rules for personalized data such as favorites or coupons
- Pagination style and limits
- Rate limits
- Data update frequency for odds, scores, and menus
- Real-time event contracts, **only if** the backend actually pushes updates
- Identifier formats and whether menu, dashboard, express, and slip share one event id space
- Date, time, and timezone handling
- Currency, stake, and odds precision / rounding
- Localization: server-translated strings vs keys
- Cache-control requirements
- API versioning
- Environment configuration and base URLs
- Empty vs error vs partial-feed semantics
- Idempotency and duplicate-submit rules, if placement or registration becomes real
- Asset URL rules for flags, crests, banners, and QR images

Until those exist, keep mock repositories and do not design request clients.

---

## 15. Consolidated Findings Register

Existing ARCH / LAY findings are referenced, not restated as new defects.

### DATA-001 — Live counts are a separate static pair, duplicated in client UI

- **Classification:** DATA COUPLING
- **Evidence:** `sports-menu-live-meta.json`; `left-sidebar-live-menu-header.tsx` lines 9, 38, 59, 79; `left-sidebar-collapsed-rail.tsx` lines 16, 141. Menu `live.eventCount` is `12`; live-meta is `1489` / `498`.
- **Current implementation:** Two client modules import the same JSON. Counts are display-only.
- **Current impact:** Violates the client JSON rule (`ARCH-002`). Counts can drift from the tree without any code noticing.
- **Future integration impact:** A later menu API would miss these counts unless they join `HomePageData`.
- **Recommended action:** Load live meta through the existing sports-menu / service path and pass props. Do not add a repository.
- **Specialist:** Frontend data architect
- **Priority:** High before API integration; same window as ARCH-002
- **Acceptance:** No client import of live-meta JSON; both chrome surfaces receive the same typed counts
- **Regression risks:** LIVE All / stream labels and collapsed-rail count

### DATA-002 — SPORTS header event count is hardcoded in JSX

- **Classification:** DATA COUPLING
- **Evidence:** `left-sidebar-sports-menu-header.tsx` lines 506–509, literal `8424`
- **Current implementation:** Count is not in JSON, messages, or a repository.
- **Current impact:** Mock chrome cannot be updated with other feeds. Not an ARCH-002 file, but the same ownership problem.
- **Future integration impact:** Easy to miss when replacing sports-menu data.
- **Recommended action:** Move the count onto the same sports-menu prop path as live meta, or to messages if it remains decorative copy. Confirm with owner which it is.
- **Specialist:** Frontend data architect
- **Priority:** Medium; with DATA-001
- **Acceptance:** Header count has one non-JSX source
- **Regression risks:** SPORTS header copy

### DATA-003 — Live match detail resolves sports-menu nodes, not dashboard events

- **Classification:** API READINESS RISK
- **Evidence:** live `page.tsx` lines 7–19, 30–36; `live-match-detail-view.tsx`; dashboard ids `evt-*` vs menu id `ind-sl-odi-2`
- **Current implementation:** Recursive walk of sports-menu bands. Unknown ids still render.
- **Current impact:** Acceptable for the current mock live page. Listing rows do not navigate (`preventDefault`).
- **Future integration impact:** A dashboard API and a menu API could disagree on identity. Match detail has no dedicated feed.
- **Recommended action:** Keep current mock lookup. Before API work, require a confirmed identifier model. Do not invent a match endpoint now.
- **Specialist:** Frontend data architect
- **Priority:** High at API design time; not a current defect
- **Acceptance:** Documented id ownership before any match fetch is designed
- **Regression risks:** Live route rendering

### DATA-004 — Markets drawer owns hardcoded mock markets outside repositories

- **Classification:** DATA COUPLING
- **Evidence:** `event-markets-drawer.tsx` lines 38–243, 487–508. Drawer uses `event` for ids/names, not `event.markets`. Every add stores `outcomeLabelKey: "outcome.normal.w1"`.
- **Current implementation:** Visual mock markets with English titles.
- **Current impact:** Extended markets are not driven by dashboard JSON. Slip labels from the drawer are wrong relative to the clicked outcome.
- **Future integration impact:** Replacing dashboard JSON would not replace drawer markets.
- **Recommended action:** Keep as mock until a market contract exists. If slip correctness matters before then, map the clicked outcome instead of hardcoding `w1`. Do not add a markets repository now.
- **Specialist:** Frontend engineer
- **Priority:** Medium for mock correctness; high before any markets API
- **Acceptance:** Drawer data ownership is explicit; slip outcome keys match the selected mock outcome if that UI remains
- **Regression risks:** Drawer add-to-slip; P8 drawer chrome

### DATA-005 — Odds display formatting is duplicated and inconsistent

- **Classification:** MAINTAINABILITY CONCERN
- **Evidence:** `odds-cell.tsx` line 76; `bet-slip-panel.tsx` lines 378, 574; `sidebar-deck-match-card.tsx` lines 47–50; `express-day-panel.tsx` lines 18–19; `favorite-bet-widget.tsx` line 150
- **Current implementation:** Mix of `toFixed(3)`, `toFixed(2)`, integer short-circuit, and optional preformatted `oddsText`.
- **Current impact:** Same numeric odds can render differently by surface. Favorite-bet `1.744` vs two-decimal fallback is intentional in mock JSON.
- **Future integration impact:** Precision rules from a backend would need one formatter.
- **Recommended action:** Optional later extraction of a display helper after the owner confirms one odds format. Not required to start API design.
- **Specialist:** Frontend engineer
- **Priority:** Low now
- **Acceptance:** Confirmed display rule, then one formatter
- **Regression risks:** Odds column alignment and P8 odds chrome

### DATA-006 — `getHomePageData` `Promise.all` fails the whole route

- **Classification:** API READINESS RISK
- **Evidence:** `home-page.service.ts` lines 13–36; both pages; no `src/app/error.tsx` (`ARCH-013`)
- **Current implementation:** Ten local reads in parallel. Failure rejects the page.
- **Current impact:** Low while repositories only throw on unsupported locale.
- **Future integration impact:** One failing feed would blank the whole shell unless isolation is designed.
- **Recommended action:** Do **not** replace `Promise.all` now. Record the failure mode. Decide isolation only after failure UX is confirmed.
- **Specialist:** Frontend data architect
- **Priority:** Defer until API contracts and error UX exist
- **Acceptance:** Documented decision: all-or-nothing vs partial sections
- **Regression risks:** Home/live first paint if loading is later split carelessly

### DATA-007 — ARCH-002 smallest ownership correction

- **Classification:** CONFIRMED RULE VIOLATION (decision record for ARCH-002)
- **Evidence:** ARCH-002 files; §6 of this report
- **Current implementation:** Client JSON imports remain.
- **Current impact:** Same as ARCH-002.
- **Future integration impact:** Registration lists and live counts would be skipped by a repository-only API swap.
- **Recommended action:** Live meta → existing sports-menu / `HomePageData` props. Countries / currencies → shared static config + typed props. No new repositories unless lists become server data.
- **Specialist:** Frontend data architect
- **Priority:** Before API integration
- **Acceptance:** ARCH-002 acceptance, plus the ownership split in §6
- **Regression risks:** Count labels; registration dropdown defaults (`in` / `eur` / `inr`)

### DATA-008 — Registration lists have no shared types

- **Classification:** MAINTAINABILITY CONCERN
- **Evidence:** Step 02 §10; `sb-scroll-select.tsx` lines 22–26; country/currency JSON
- **Current implementation:** JSON structure happens to match `SbScrollSelectOption`.
- **Current impact:** Low while lists are local mock.
- **Future integration impact:** Props cannot be typed from `sportbook.ts` today.
- **Recommended action:** Add a shared option type when ARCH-002 is fixed. No new package.
- **Specialist:** Frontend engineer
- **Priority:** With ARCH-002
- **Acceptance:** Country and currency props are typed
- **Regression risks:** Dropdown option fields

### DATA-009 — Saved coupon restore trusts asserted selection objects

- **Classification:** POTENTIAL RISK
- **Evidence:** `bet-slip-storage.ts` lines 10–20; `savedAt` written and unused; related `ARCH-010`, `ARCH-018`
- **Current implementation:** Parse + `Array.isArray` only. No item-shape or expiry check.
- **Current impact:** Corrupt item fields can enter slip state after Load.
- **Future integration impact:** Local coupon cannot be treated as a server ticket.
- **Recommended action:** When save/load is next touched, validate item shape and decide staleness. Keep `v1` until the shape changes.
- **Specialist:** Frontend engineer
- **Priority:** Medium when persistence is next edited
- **Acceptance:** Invalid stored selections do not enter the slip
- **Regression risks:** Load coupon

### DATA-010 — Event row invents default sub-games when feed omits them

- **Classification:** DATA COUPLING
- **Evidence:** `event-row.tsx` lines 55–61 and 78
- **Current implementation:** `event.subGames ?? DEFAULT_SUB_GAMES`
- **Current impact:** Missing mock field still shows five sub-game rows.
- **Future integration impact:** A real feed that omits sub-games would still show mock rows.
- **Recommended action:** Treat omitted `subGames` as empty unless product confirms the fallback. Confirm before changing mock visuals.
- **Specialist:** Frontend engineer
- **Priority:** Low until feed ownership changes
- **Acceptance:** Fallback is either removed or documented as required mock chrome
- **Regression risks:** Match-row expand chrome

### DATA-011 — Live fallback copy bypasses i18n

- **Classification:** CONFIRMED RULE VIOLATION
- **Evidence:** `event-row.tsx` line 173 `"Event in progress"`; `match.normal.eventInProgress` exists in `en.json` line 304; `AGENTS.md` requires user-facing strings in messages
- **Current implementation:** Hardcoded English when `statusTextKey` is absent and `isLive` is true.
- **Current impact:** One live status path is not localized.
- **Future integration impact:** Low
- **Recommended action:** Use the existing message key when that row is next edited.
- **Specialist:** Frontend engineer
- **Priority:** Low
- **Acceptance:** No hardcoded live status string in the row
- **Regression risks:** Live row status text

### DATA-012 — Identifier namespaces differ across feeds

- **Classification:** API READINESS RISK
- **Evidence:** dashboard `evt-*`; menu `ind-sl-odi-2`; express `229827`; favorite-bet `betting-panel-fav-*`; recommended `rec-*`
- **Current implementation:** Slip `eventId` is copied from whichever surface was clicked. One event per slip is enforced by `eventId`.
- **Current impact:** The same real-world match can occupy multiple slip slots if ids differ.
- **Future integration impact:** Deduping and live updates need one id space.
- **Recommended action:** Do not normalize ids now. Require backend id rules later.
- **Specialist:** Frontend data architect
- **Priority:** High at API design time
- **Acceptance:** Confirmed identifier policy
- **Regression risks:** Slip replacement logic

### DATA-013 — Score and date representations are mixed

- **Classification:** MAINTAINABILITY CONCERN
- **Evidence:** `SportEvent.score` numbers vs `scoreText` strings; menu scores are strings; express dates are preformatted; dashboard `startTime` is ISO UTC
- **Current implementation:** UI branches on which field exists.
- **Current impact:** Works for current mock variety (football vs cricket).
- **Future integration impact:** A single score/time contract is unknown.
- **Recommended action:** Keep current unions. Do not invent a canonical score model before contracts.
- **Specialist:** Frontend data architect
- **Priority:** Defer
- **Acceptance:** Backend checklist answers time and score formats
- **Regression risks:** Score columns

### DATA-014 — Slip money uses hardcoded INR and mock max stake

- **Classification:** DATA COUPLING
- **Evidence:** `bet-slip-panel.tsx` lines 149, 440, 672, 749; `en.json` `maxStakeValue` `"1610 INR"`; working-tree baseline odds string is unused in winnings math
- **Current implementation:** Stake math is local. Currency is copy, not registration currency.
- **Current impact:** Fine for mock slip chrome.
- **Future integration impact:** Wallet currency and precision are unknown.
- **Recommended action:** Keep mock. Do not wire registration currency into the slip without a product decision.
- **Specialist:** Frontend engineer
- **Priority:** Defer
- **Acceptance:** Currency source confirmed before any money API
- **Regression risks:** Stake display

### DATA-015 — Registration validation messages exist but are unused

- **Classification:** OPTIONAL IMPROVEMENT
- **Evidence:** `en.json` lines 533–535; no `signup.validation` references in `src/`; mock submit in `registration-widget.tsx` lines 29–32
- **Current implementation:** Mock success only.
- **Current impact:** Matches current non-goal of real registration.
- **Future integration impact:** None until registration is in scope.
- **Recommended action:** Leave mock. Do not add a form library.
- **Specialist:** Frontend engineer
- **Priority:** Defer
- **Acceptance:** Real validation only after registration is in scope
- **Regression risks:** Mock registration chrome

### DATA-016 — Load-coupon code field does not load by code

- **Classification:** MAINTAINABILITY CONCERN
- **Evidence:** `bet-slip-save-load.tsx` lines 37–46 and 109–121; `loadSlipFromStorage` ignores `slipCode`
- **Current implementation:** Typed code only enables the Load button. Load still reads `localStorage`.
- **Current impact:** Mock load UI can succeed or fail independently of the typed code.
- **Future integration impact:** A real load-by-code API is not present and not assumed.
- **Recommended action:** Keep mock unless product confirms load-by-code. Do not invent an API.
- **Specialist:** Frontend engineer
- **Priority:** Low
- **Acceptance:** Documented mock behavior or a confirmed product rule
- **Regression risks:** Save/load panel

### DATA-017 — Express add-to-slip stores market key as outcome key

- **Classification:** DATA COUPLING
- **Evidence:** `express-day-panel.tsx` lines 27–34, `outcomeLabelKey: leg.marketLabelKey`
- **Current implementation:** Slip selection label comes from the market key.
- **Current impact:** Slip may show market text instead of outcome text.
- **Future integration impact:** Selection mapping would stay wrong if copied forward.
- **Recommended action:** Use `leg.outcomeLabelKey` when express slip mapping is next edited.
- **Specialist:** Frontend engineer
- **Priority:** Medium for mock slip correctness
- **Acceptance:** Express selections carry outcome keys
- **Regression risks:** Slip row labels

### DATA-018 — Hero empty state also hides game cards

- **Classification:** POTENTIAL RISK
- **Evidence:** `home-hero-block.tsx` lines 11–12
- **Current implementation:** `if (feed.heroes.length === 0) return null` before rendering games.
- **Current impact:** None with current mock heroes.
- **Future integration impact:** An empty banner feed would also remove games.
- **Recommended action:** Split empty handling only if independent empty states become a requirement.
- **Specialist:** Frontend engineer
- **Priority:** Low
- **Acceptance:** Confirmed empty-hero behavior
- **Regression risks:** Home hero band

### DATA-019 — Sports time filter does not filter data

- **Classification:** SUITABLE IMPLEMENTATION
- **Evidence:** `left-sidebar-sports-menu-header.tsx` local `selectedLabelKey`; sports tree has no time-filter input
- **Current implementation:** Mock chrome for P8.
- **Current impact:** Matches visual-clone mock scope.
- **Future integration impact:** A real time filter would need feed timestamps and a confirmed filter contract.
- **Recommended action:** Leave as chrome until product requires filtering.
- **Specialist:** Frontend engineer
- **Priority:** Defer
- **Acceptance:** No accidental coupling until a filter requirement exists
- **Regression risks:** Sports header UI

### DATA-020 — Current repository / service seam is suitable for mock data

- **Classification:** SUITABLE IMPLEMENTATION
- **Evidence:** ARCH-001; ten matching repositories; `getHomePageData` pass-through
- **Current implementation:** Thin JSON adapters plus one aggregator.
- **Current impact:** Pages stay free of JSON imports except ARCH-002 exceptions.
- **Future integration impact:** Seam can host later implementations without a new client library now.
- **Recommended action:** KEEP
- **Specialist:** Frontend data architect
- **Priority:** Preserve
- **Acceptance:** UI continues to receive feeds through the service / props path
- **Regression risks:** None if kept

### DATA-021 — Runtime validation is absent and deferred

- **Classification:** DEFERRED BY DESIGN
- **Evidence:** repository `as FeedType`; no Zod / similar in `package.json` or `src/`; ARCH-014
- **Current implementation:** Trust committed JSON.
- **Current impact:** Acceptable for mock files.
- **Future integration impact:** Untrusted payloads would be unchecked.
- **Recommended action:** Add validation at the repository boundary only after contracts exist. Do not pick a library now.
- **Specialist:** Frontend data architect
- **Priority:** At API integration
- **Acceptance:** External payloads validated before UI render
- **Regression risks:** Over-strict validators rejecting mock fields

### DATA-022 — Caching and real-time strategy deferred

- **Classification:** DEFERRED BY DESIGN
- **Evidence:** §13; ARCH-022; no network client
- **Current implementation:** Static JSON per request.
- **Current impact:** None for mock clone.
- **Future integration impact:** Unknown until update-frequency and consistency rules exist.
- **Recommended action:** Do not select polling, sockets, or a client cache now.
- **Specialist:** Frontend data architect
- **Priority:** After backend checklist
- **Acceptance:** Strategy chosen only from contracts
- **Regression risks:** Premature client cache hiding stale odds

### DATA-023 — Place-bet action is not wired

- **Classification:** SUITABLE IMPLEMENTATION
- **Evidence:** `betSlip.normal.placeBet` exists in messages; no component reference; AGENTS non-goal for wagering
- **Current implementation:** Slip calculates mock winnings and can save/load locally.
- **Current impact:** Matches mock scope.
- **Future integration impact:** Placement API is out of current scope.
- **Recommended action:** Do not implement placement.
- **Specialist:** Frontend engineer
- **Priority:** Defer
- **Acceptance:** Remains mock until owner changes scope
- **Regression risks:** None

### Referenced prior findings

| ID | Relevance to Step 05 |
|----|----------------------|
| ARCH-001 | Keep page → service → repository direction |
| ARCH-002 | Still open; ownership decided in §6 / DATA-007 |
| ARCH-003 | Live route still loads unused home feeds |
| ARCH-009 | Promo hydration; 04B runtime FAIL |
| ARCH-010 | Coupon init from storage |
| ARCH-011 | Drawer storage restore |
| ARCH-012 | 04B confirmed slip/collapse reset on home ↔ live |
| ARCH-013 | No route error/loading files |
| ARCH-014 | JSON assertions |
| ARCH-018 | Coupon write without try/catch |
| ARCH-019 | Hardcoded `"en"` |
| ARCH-022 | API client absent |
| 04B §8 | Skeletons BLOCKED |
| 04B §9 | Promo hydration FAIL; coupon key survives navigation |

---

## 16. Existing Architecture to Preserve

- Page → `getHomePageData` → repositories → JSON
- `HomePageData` as the shell contract
- Typed feeds in `src/types/sportbook.ts`
- i18n catalog + `t()` rather than feed-embedded English, except known mock exceptions
- Feature Context providers for slip, sports nav, and rails
- `filterDashboardBySport` as the dashboard filter helper
- Local coupon / promo / drawer persistence helpers
- Sidebar / rail load-state components already built for a future harness
- Mock registration and unwired place-bet, matching current non-goals
- No API client and no global store

---

## 17. Improvements Required Now

“Now” means before API integration, not in this audit step. This step implements nothing.

1. **FIX ARCH-002 / DATA-007:** remove client JSON imports using the ownership split in §6.
2. **Include DATA-001 and DATA-002** in that same count-ownership pass.
3. **FIX ARCH-009:** hydration-safe promo dismiss (already required by Steps 02 and 04B).
4. **Keep `Promise.all`** until failure isolation is a confirmed requirement (DATA-006).
5. **Do not** add repositories, adapters, query libraries, or form libraries.

Optional mock-correctness fixes, not API blockers: DATA-004 slip label, DATA-011 i18n fallback, DATA-017 express outcome key.

---

## 18. Improvements Deferred Until API Availability

- HTTP client and library selection
- Runtime schema validation
- Route `loading.tsx` / `error.tsx` and non-null live Suspense fallback (`ARCH-013`)
- Partial section rendering vs all-or-nothing `Promise.all`
- Live-route payload split (`ARCH-003`)
- Identifier normalization
- Odds / money / timezone canonical formats
- Cache, polling, sockets, pagination
- Real registration, OTP, and place-bet
- Multi-locale repositories
- Branding config
- Coupon server sync

---

## 19. Evidence Index and Limitations

### Evidence index

| Path | Use |
|------|-----|
| `src/app/page.tsx`, `src/app/en/live/[matchId]/page.tsx`, `src/app/layout.tsx` | Page loading and missing route boundaries |
| `src/services/home-page.service.ts` | `Promise.all` orchestration |
| `src/repositories/*.repository.ts` | Ten identical JSON adapters |
| `src/data/en/*.json` | Mock feeds, live meta, registration lists |
| `src/types/sportbook.ts` | Domain and page contracts |
| `src/lib/i18n.ts`, `src/messages/en.json` | Localization |
| `src/lib/filter-dashboard.ts` | Dashboard transforms |
| `src/lib/bet-slip-storage.ts`, `src/lib/betting-panel-app-promo-storage.ts` | Persistence |
| `src/components/layout/sportbook-shell.tsx` | Prop distribution and default `sidebarState` |
| ARCH-002 client modules | Direct JSON |
| `event-markets-drawer.tsx` | Hardcoded markets and storage |
| `registration-widget.tsx` and field modules | Mock form |
| `bet-slip-provider.tsx`, `bet-slip-panel.tsx`, `bet-slip-save-load.tsx` | Slip state and mock money |
| `docs/audit/01`–`04b` | Prior inventory, architecture, runtime |

### Limitations

- Static inspection only. No browser, build, lint, typecheck, or Playwright in this step.
- Runtime hydration, route-reset, and skeleton unreachability are cited from Step 04B.
- JSON completeness was sampled, not schema-validated.
- After the first git check, concurrent P8.34 bet-slip files appeared in the working tree. Those files were re-read for slip local state. This audit did not author them. Data-layer repositories, JSON feeds, and ARCH-002 modules were unchanged.
- Future API impact is architectural inference from current ownership, not from contracts.
- `cacheComponents` runtime effect remains unverified (`ARCH-020`).
- Sports-menu match / stream counts were taken from string occurrence counts, not a parsed tree walk.
- No owner interview was conducted for slip lifetime, count semantics, or failure isolation.

### Completion statement

Step 05 is complete as a read-only audit. This step wrote only this report. Concurrent P8.34 working-tree changes were not made by this audit. No fixes were implemented. No later correction step was started.
