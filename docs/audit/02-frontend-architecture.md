# Step 02 — Evidence-Based Frontend Architecture Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main`  
**Audience:** external software architect without repository access  
**Stage:** architecture audit only — no implementation

This report continues from [`docs/audit/01-project-discovery.md`](01-project-discovery.md). Step 01 inventory is reused, not repeated.

---

## 1. Executive Summary

Sportbook is a Next.js App Router frontend with two routes, a shared application shell, JSON repositories, and client islands for interactive betting UI. The current architecture is coherent for a mock visual clone: pages load data, a service fans out to repositories, and `SportbookShell` composes chrome plus home or live main content.

The strongest confirmed issues are:

1. **CONFIRMED RULE VIOLATION:** four client modules import JSON directly, contrary to the documented rule that UI must not import JSON in client modules.
2. **CONFIRMED DEFECT:** `BettingPanelMobileAppWidget` initializes dismissed state from `localStorage` during render, so a previously dismissed promo can hydrate differently from the server HTML.

Important architectural concerns that are not classified as defects:

- Live route still loads the full `HomePageData` payload, including home-main feeds that are not rendered when `mainContent` is supplied.
- `SportbookShell` is reused across routes, but still owns home-feature composition.
- Feature modules cross-import: bet slip embeds betting-panel widgets; match rows open betting-panel streams.
- Interactive providers live in the page-level shell, not the root layout, so client route changes remount that state.
- Collapse state is mirrored onto the grid through DOM attributes after paint.

API integration and API library selection remain **DEFERRED BY DESIGN**. No new client, store, or repository layer is recommended from this audit.

---

## 2. Audit Scope and Git Baseline

### Git check at audit time

| Item | Value |
|------|--------|
| HEAD | `54a1ae5c29f297732640e9c3afb5eefd082329d8` |
| Branch | `main`, tracking `origin/main` |
| Commits since Step 01 baseline | None |
| Working tree | Untracked `docs/` only (`01-project-discovery.md` plus this report) |
| Earlier Step 02 report | None; filename is unversioned |

Application source is unchanged since the Step 01 baseline.

### In scope

- Actual import/dependency direction
- Next.js route, layout, server/client, and data-loading boundaries
- Representative component architecture
- Shell and feature boundaries
- React state ownership
- TypeScript organization
- Remaining repository pattern and direct JSON exceptions
- Scalability against owner-confirmed goals

### Out of scope

- Implementation, refactor, dependency install, commit
- Build, Playwright, lint, typecheck
- Token audit, screenshot comparison
- API technology selection
- Step 03+

### Method

Targeted import search and file reads. Dependency direction is taken from actual `import` statements, not folder names. `"use client"` files were inventoried by search. Descendants of client parents were not assumed to be client entry points.

---

## 3. Existing Architecture Diagram

```mermaid
flowchart TD
  homePage["src/app/page.tsx"]
  livePage["src/app/en/live/matchId/page.tsx"]
  rootLayout["src/app/layout.tsx"]
  service["getHomePageData"]
  repos["10 JSON repositories"]
  jsonData["src/data/en JSON"]
  types["src/types/sportbook.ts"]
  shell["SportbookShell server"]
  providers["BetSlip / SportsNav / LeftSidebar / BettingPanel providers"]
  left["SportsSidebar"]
  right["BettingPanel"]
  homeMain["HomeHero / FilteredDashboard / ExpressDay"]
  liveMain["LiveMatchDetailView"]
  betSlip["BetSlipPanel"]
  dash["EventRow / OddsCell"]
  ui["Shared UI / a11y / lib"]
  bypass["Direct JSON in 4 client modules"]

  rootLayout --> homePage
  rootLayout --> livePage
  homePage --> service
  livePage --> service
  service --> repos
  repos --> jsonData
  repos --> types
  homePage --> shell
  livePage --> shell
  livePage --> liveMain
  shell --> providers
  providers --> left
  providers --> right
  shell --> homeMain
  right --> betSlip
  homeMain --> dash
  left --> ui
  right --> ui
  dash --> ui
  betSlip --> ui
  bypass --> left
  bypass --> right
```

Observed direction:

- `src/app/*` → `src/services` → `src/repositories` → `src/data` + `src/types`
- `src/app/*` → `SportbookShell` → feature components
- UI does **not** import repositories or services
- Four client UI modules import `src/data` directly
- `src/lib/filter-dashboard.ts` imports a type from a client provider module

No circular import was found on the traced paths. A full automated cycle scan of every file was not run.

---

## 4. Module Dependency Analysis

### 4.1 Layer responsibilities

| Layer | Actual role | Evidence |
|-------|-------------|----------|
| `src/app/` | Route entry, root HTML/font/theme, data load | `page.tsx`, `layout.tsx`, live page |
| `src/services/` | Assemble `HomePageData` | `home-page.service.ts` lines 13–50 |
| `src/repositories/` | Locale-guarded JSON reads | 10 repository modules |
| `src/data/en/` | Mock feeds and some UI lists | 13 JSON files |
| `src/types/` | Shared feed and UI models | `sportbook.ts` |
| `src/components/` | Shell, features, shared UI | 77 component files |
| `src/hooks/` | Viewport auto-collapse | `use-lg-auto-collapse.ts` |
| `src/lib/` | `cn`, i18n, filters, storage, layout classes | 6 modules |

### 4.2 Dependency direction

**KEEP — suitable existing implementation**

Pages depend on the service and shell. The service depends on repositories. Repositories depend on JSON and types. This is a clear one-way data path.

```13:16:src/services/home-page.service.ts
export async function getHomePageData(locale: Locale = "en"): Promise<HomePageData> {
  const [
    sportsMenu,
    favoriteMatches,
```

UI modules import types, i18n, and shared UI. They do not import `@/repositories` or `@/services`.

### 4.3 Tight coupling and cross-feature dependencies

| From | To | Why it matters |
|------|----|----------------|
| `bet-slip-panel.tsx` lines 26–27 | `BettingPanelFavoriteBetWidget`, `BettingPanelRegistrationFooter` | Bet slip feature depends on layout widgets |
| `event-row.tsx` lines 16, 73, 183 | `useBettingPanel().openStream` | Dashboard row controls betting-panel stream state |
| `betting-panel.tsx` / `mobile-edge-rail.tsx` / `mobile-chrome.tsx` | `BetSlipPanel`, `RegistrationWidget` | Layout composes those features; expected for a shell rail |
| `filter-dashboard.ts` line 1 | `LiveMenuCoverage` from `sports-nav-provider.tsx` | Shared lib depends on a client feature module |
| `championship-group.tsx`, `live-match-detail-view.tsx` | `SidebarSportIcon` | Dashboard reuses a layout icon helper |

These are real couplings. They do not by themselves prove a defect. They do mean bet slip, dashboard, and right rail cannot evolve fully independently today.

### 4.4 Business logic in presentation components

- `FilteredBettingDashboard` reads sports-nav context and filters the dashboard feed (`filtered-betting-dashboard.tsx` lines 19–23).
- `BetSlipProvider` owns selection replacement by `eventId` (`bet-slip-provider.tsx` lines 43–58).
- Live page contains `findMenuMatchById` tree search (`page.tsx` lines 7–20).
- `SportsSidebar` derives empty state from menu arrays (`sports-sidebar.tsx` lines 55–61).

This is acceptable for the current mock UI. It is not a separate domain layer.

### 4.5 Shared modules

| Module | Responsibility | Note |
|--------|----------------|------|
| `src/lib/cn.ts` | class merge | Single responsibility |
| `src/lib/i18n.ts` | English catalog lookup | Single responsibility |
| `src/lib/betting-layout-classes.ts` | grid/column classes | Layout helper |
| `src/lib/filter-dashboard.ts` | sport/live filter | Depends on sports-nav type |
| `src/components/ui/*` | shared controls | Reused across features |
| `src/components/a11y/*` | skip link, tooltip | Reused across features |
| `src/types/sportbook.ts` | all shared models | One file; appropriate at current size |

### 4.6 Abstraction and duplication

The repository layer is thin: each module imports one JSON file, rejects non-`en` locales, and asserts the feed type. For current mock JSON this is a consistent boundary, not unnecessary enterprise layering.

`MobileSportsBar` exists and is unused. That is leftover UI, not a second architecture.

### 4.7 Circular dependencies

Targeted tracing of shell, rails, bet slip, dashboard, providers, lib, services, and repositories found **no cycle**. Example non-cycle:

- `betting-panel.tsx` imports `BetSlipPanel`
- `BetSlipPanel` imports `BettingPanelFavoriteBetWidget`
- `BettingPanelFavoriteBetWidget` imports `useBetSlip`, not `BettingPanel` or `BetSlipPanel`

Status: **INSUFFICIENT EVIDENCE** to claim the entire `src/` graph is cycle-free; **no cycle found** on audited paths.

---

## 5. Next.js Architecture

### 5.1 App Router structure

| File | Responsibility |
|------|----------------|
| [`src/app/layout.tsx`](../../src/app/layout.tsx) | HTML shell, Roboto, `data-theme="default"`, global CSS |
| [`src/app/page.tsx`](../../src/app/page.tsx) | Load home data, render shell |
| [`src/app/en/live/[matchId]/page.tsx`](../../src/app/en/live/[matchId]/page.tsx) | Load same home payload, resolve match from sports menu, replace main content |

There is no nested layout under `en/live`. Root layout does not own betting providers.

```17:21:src/app/layout.tsx
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="default" className={`h-full ${roboto.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
```

### 5.2 Server and client boundaries

- Root layout, both pages, `SportbookShell`, `SkipLink`, `HomeHeroBlock`, `ExpressDaySection`, `MatchDashboardShell`, `LiveMatchDetailView`, and `BettingLayoutGrid` have **no** `"use client"`.
- Interactivity starts at client providers and feature islands imported by the server shell.

`SportbookShell` is a Server Component that imports client providers. That is a valid App Router pattern: the shell can stay on the server while children that need hooks become client boundaries.

### 5.3 Data loading

Both routes call the same loader:

```4:6:src/app/page.tsx
export default async function Home() {
  const data = await getHomePageData("en");
  return <SportbookShell data={data} />;
}
```

```57:62:src/app/en/live/[matchId]/page.tsx
  const data = await getHomePageData("en");

  return (
    <Suspense fallback={null}>
      <LiveMatchContent params={params} data={data} />
    </Suspense>
  );
```

### 5.4 Do home and live routes need the same payload?

**Shared chrome needs most of the payload on both routes.** `SportbookShell` always renders left sidebar and right rail from:

- `sportsMenu`, `favoriteMatches`, `recommended`, `topCompetitions`, `topGames`
- `bettingPanelFavoriteBets`, `bettingPanelMobileAppPromo`

**Home-main feeds are not rendered on the live route** when `mainContent` is provided:

```91:97:src/components/layout/sportbook-shell.tsx
                  {mainContent ?? (
                    <>
                      <HomeHeroBlock locale={locale} feed={homeHero} />
                      <FilteredBettingDashboard locale={locale} feed={dashboard} />
                      <ExpressDaySection locale={locale} feed={expressDay} />
                    </>
                  )}
```

On the live route, `homeHero`, `dashboard`, and `expressDay` are still loaded and passed into the shell, then unused for rendering. Sidebar/rail data is still required.

This is **not** classified as a performance defect. No measurement was taken. It is a maintainability concern: the live page is coupled to the home payload shape.

The live page also needs `sportsMenu` to resolve `matchId`. That part of the shared load is justified.

### 5.5 Suspense, loading, error

- Live page wraps content in `Suspense` with `fallback={null}`.
- No `src/app/**/loading.tsx`, `error.tsx`, or `not-found.tsx`.
- Home route has no Suspense boundary.
- Sidebar loading/empty/error UI exists, but both pages leave `sidebarState` at the shell default `"loaded"`.

### 5.6 Caching

[`next.config.ts`](../../next.config.ts) sets `cacheComponents: true` and `partialPrefetching: true`. No `"use cache"` directive was found in `src/`. Runtime effect of those flags was not measured.

### 5.7 Navigation and route state

Root layout does not wrap `SportbookShell`. Each page mounts its own shell and providers. Client navigation between `/` and `/en/live/[matchId]` remounts those providers. In-memory bet slip, sports filter, and collapse state are therefore page-lifetime, not layout-lifetime. Saved coupon `localStorage` survives; current selections do not, unless loaded again.

---

## 6. Server and Client Component Boundaries

**64** files in `src/` contain `"use client"`.

### 6.1 Significant client entry points

| File | Why client | Hooks / browser APIs | Server data in | Justified? | Reduce scope? |
|------|------------|----------------------|----------------|------------|---------------|
| `bet-slip-provider.tsx` | Context + storage | `useState`, `localStorage` via helper | children only | Yes | No |
| `sports-nav-provider.tsx` | Filter/expand state | `usePathname`, `useState` | children only | Yes | No |
| `left-sidebar-provider.tsx` / `betting-panel-provider.tsx` | Collapse/stream state | `useState`, `matchMedia` via hook | children only | Yes | No |
| `sports-sidebar.tsx` / `betting-panel.tsx` | Consume collapse context | context hooks | feeds from shell | Yes | Unlikely without moving providers |
| `odds-cell.tsx` | Add selection | `useBetSlip` | outcome props | Yes | No |
| `hero-carousel.tsx` | Timer/index | `useState`, `setInterval`, `matchMedia` | heroes | Yes | No |
| `registration-widget.tsx` | Tab/submit mock | `useState` | locale | Yes | No |
| `site-chrome.tsx` | Header height | `ResizeObserver` | children | Yes | No |
| `left-sidebar-grid-sync.tsx` / `betting-panel-grid-sync.tsx` | DOM attrs | `useEffect`, `document.querySelector` | none | Yes for current grid CSS | Could later lift attrs to React props |
| `event-markets-drawer.tsx` | Drawer UI + storage | `useState`, `localStorage` | event | Yes | No |
| `sb-scroll-area.tsx` / `sb-tooltip.tsx` | Radix primitives | library client APIs | children | Yes | No |

### 6.2 Client files with little or no client API use

These are client entry points, but the inspected source shows no hooks or browser APIs:

- `left-sidebar-skeleton.tsx`
- `betting-panel-skeleton.tsx`
- `sb-loading-dots.tsx`
- `smooth-collapse.tsx` (CSS-only collapse)
- `registration-footer.tsx`

They are pulled into client graphs by interactive parents. Marking them `"use client"` is redundant if a server parent imported them, but today their parents are already client modules. Scope reduction is **OPTIONAL** and unmeasured. No bundle-size claim is made.

### 6.3 Server modules that are not client entries

Confirmed without `"use client"`:

- `sportbook-shell.tsx`
- `skip-link.tsx`
- `home-hero-block.tsx`
- `express-day-section.tsx`
- `match-dashboard-shell.tsx`
- `live-match-detail-view.tsx`
- `betting-layout-grid.tsx`
- `hero-banner.tsx`
- `event-markets-row.tsx`
- `match-odds-empty.tsx`
- `team-flag-icon.tsx`
- `sidebar-sport-icon.tsx`
- `event-action-bar.tsx`
- `match-more-markets.tsx`

Important distinction: `EventRow` is a client component and imports `EventMarketsRow`, `MatchOddsEmpty`, and `TeamFlagIcon`. Those imported modules do **not** themselves declare `"use client"`. They still execute as part of the client graph because a client parent imported them. They are not independent client entry points.

`HomeHeroBlock` is a server wrapper around client `HeroCarousel` and `GameCardsStrip`. That is a suitable split.

### 6.4 Client dependency scope

The shell imports client providers at the top of the tree, so most interactive chrome hydrates as client islands under a server shell. That matches the documented “client islands” model. The client surface is wide because rails, dashboard rows, and bet slip are interactive, not because every presentational file is an entry point.

---

## 7. Component Architecture

Line count was not used as a defect criterion.

### 7.1 Layout / shell

`SportbookShell` composes skip link, header, grid, rails, mobile chrome, and default home main. Props are small: `data`, optional `mainContent`, optional `sidebarState`. Locale and feeds are unpacked once and passed down. This is readable composition. The shell also hard-codes home feature modules, so it is both layout and home-page composer.

### 7.2 Left sidebar

`SportsSidebar` chooses collapsed rail, deck, loading/empty/error, and LIVE vs SPORTS header. Responsibility is orchestration, not row rendering. Child modules (`LeftSidebarDeck`, `LeftSidebarSportsTree`, headers) keep that split. Coupling to `useLeftSidebar` and `useSportsNav` is required for current behavior.

### 7.3 Right rail

`BettingPanel` owns collapsed vs expanded chrome, registration visibility based on slip selections, bet slip band, streams, and mobile app promo. It depends on `useBettingPanel` and `useBetSlip`. That is feature composition inside a layout column, which matches the current product chrome.

### 7.4 Dashboard

`FilteredBettingDashboard` → `MatchDashboardShell` → `BettingDashboard` → `ChampionshipGroup` → `EventRow` is a clear stack. `EventRow` also owns stream opening through betting-panel context and conditionally mounts `EventMarketsDrawer`. Presentation and betting actions are mixed in the row, which is normal for this UI density. The cross-feature stream call is the maintainability issue, not the row’s size.

### 7.5 Registration

`RegistrationWidget` owns tab state and mock submit. Fields are split into one-click and phone modules. Those field modules import JSON directly. The widget itself is a justified client island.

### 7.6 Bet slip

`BetSlipPanel` owns coupon tabs, stake UI, settings, clear confirm, save/load, and empty-state favorite widget. It imports layout widgets for the empty slip. `BetSlipProvider` keeps selection rules out of the panel. The panel is a large interaction surface with several local UI states; splitting is not recommended without a demonstrated maintenance failure.

### 7.7 Promo

`HomeHeroBlock` returns null when there are no heroes, then composes carousel + game strip. Suitable.

### 7.8 Shared UI

`SbButton`, `SbSegmentedTabs`, `SbScrollArea`, `SbScrollSelect`, `SbCalendar`, `SbCarouselStepper`, `SbTooltip` are reused. Variants exist (`SbButton` sizes, tab `inset`/`flush`). This is a suitable shared layer.

### 7.9 Live match

`LiveMatchDetailView` is a server presentational view. It falls back to `matchId` text when the menu lookup misses. It reuses `SidebarSportIcon`. Suitable for the current mock route.

### 7.10 Hard-to-maintain spots

Based on responsibilities and imports, not size:

- `SportbookShell` mixes layout with home-feature knowledge
- `BetSlipPanel` depends on betting-panel widgets
- `EventRow` depends on betting-panel stream actions
- Direct JSON in registration and live-meta headers

No split is recommended solely to reduce file length.

---

## 8. Application Shell and Feature Boundaries

### Shell responsibilities

`SportbookShell`:

- Instantiates all four app providers and tooltip provider
- Renders skip link and header
- Syncs collapse state to the grid
- Renders mobile icon rail, left sidebar, main, mobile edge rail, right rail
- Chooses home main vs injected `mainContent`
- Passes feed slices to sidebar and right rail

```53:58:src/components/layout/sportbook-shell.tsx
  return (
    <BetSlipProvider>
      <SportsNavProvider initialSportId="">
        <LeftSidebarProvider>
          <BettingPanelProvider>
          <SbTooltipProvider>
```

### Feature-specific logic in the shell

The shell does not contain odds, registration, or slip business rules. It does contain home-page composition: hero, filtered dashboard, express panels. Live route reuse works because `mainContent` replaces that block while leaving chrome intact.

### Can features evolve independently?

| Feature | Independent? | Constraint |
|---------|--------------|------------|
| Hero / express | Mostly | Home composition lives in shell |
| Dashboard | Partial | Filter depends on sports-nav; rows open betting-panel streams |
| Left sidebar | Partial | Sports-nav context is app-wide |
| Right rail | Partial | Composes registration + bet slip |
| Bet slip | Partial | Embeds betting-panel favorite widget and registration footer |
| Live match | Yes for main view | Still requires full shell payload |

### Adding a route

A new route can reuse `SportbookShell` with `mainContent`, as the live page does. It currently must also call `getHomePageData("en")` because the shell requires `HomePageData`. That is reuse with payload coupling, not full independence.

Shared layout is reusable across the two existing routes. Root layout is not the betting shell.

---

## 9. State Ownership Matrix

| Domain | Owner | Consumers | Update | Persistence | Lifetime | Derived / duplicate | Sync |
|--------|-------|-----------|--------|-------------|----------|---------------------|------|
| Bet selections | `BetSlipProvider` | odds, slip, express, favorite widget, rails | context callbacks | optional `localStorage` coupon `sportbook:coupon:v1` | page shell mount | `totalOdds` derived | none across routes |
| Saved coupon snapshot | `BetSlipProvider` | `BetSlipSaveLoad` | save/load/refresh | same key | page shell mount | mirrors storage | read on init |
| Sports filter / LIVE-SPORTS / expand | `SportsNavProvider` | sidebar, dashboard filter, mobile rail | context setters | none | page shell mount | `hasExpandedRows` derived from expand set + live path | pathname used for collapse-all |
| Left collapse | `LeftSidebarProvider` | sidebar, collapse button, grid sync | toggle + auto-collapse | none | page shell mount | grid `data-left-collapsed` mirrors React state | DOM attribute after effect |
| Right collapse + streams | `BettingPanelProvider` | right rail, event rows, grid sync | toggle/expand/open/close | none | page shell mount | grid `data-right-collapsed` mirrors React state | DOM attribute after effect |
| Pin events | `BettingDashboard` local state | championship order | local toggle | none | dashboard mount | sorted feed derived | none |
| Registration tab/submit | `RegistrationWidget` local | form UI | local | none | widget mount | none | none |
| Slip UI (stake, tabs, settings) | `BetSlipPanel` local | panel only | local | none | panel mount | rendered selections for animation | local animation state |
| Markets drawer UI | `EventMarketsDrawer` local | drawer | local | `sb_markets_drawer_state_v1` | drawer mount | none | write on change |
| Mobile app promo dismiss | `BettingPanelMobileAppWidget` local | widget | close handler | `sportbook:betting-panel-app-promo:dismissed` | widget mount | none | read on init |
| Header height CSS var | `SiteChrome` | sticky sidebar CSS | ResizeObserver | none | chrome mount | `--site-header-actual-height` | DOM style |

### Global state assessment

The four providers are justified: slip, sports filter, and both rails are consumed across distant columns. No Redux/Zustand requirement is demonstrated.

Context values are memoized in all four providers.

### DOM-synchronized React state

Collapse is React state, then copied to `[data-layout=betting-grid]` attributes so CSS grid tracks can change. That is an intentional bridge, not a second owner. Risk: first paint uses expanded tracks until the effect runs.

```10:16:src/components/layout/left-sidebar-grid-sync.tsx
  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-left-collapsed", collapsed ? "true" : "false");
    return () => {
      grid.removeAttribute("data-left-collapsed");
    };
  }, [collapsed]);
```

### SSR / hydration

`readSavedCoupon()` returns `null` when `window` is undefined. `BetSlipProvider` initializes `savedSnapshot` with that function. Default save/load tab is `"save"`, and the save button depends on in-memory selections, not `savedSnapshot`. First-paint mismatch from `savedSnapshot` is therefore **not confirmed**.

`BettingPanelMobileAppWidget` is different: it is mounted in the expanded right rail, initializes `dismissed` from `localStorage`, and returns `null` when dismissed. Server HTML includes the widget; a returning visitor’s first client render can omit it. That is a confirmed hydration defect.

`EventMarketsDrawer` also reads `localStorage` in `useState` initializers, but the drawer mounts only after the user expands markets. That is a later client mount, not initial SSR hydration of the home tree. Residual risk remains if the drawer is ever server-rendered open.

### Storage failure handling

| Helper | Read failure | Write failure |
|--------|--------------|---------------|
| `bet-slip-storage.ts` | try/catch, returns null | `writeSavedCoupon` has no try/catch |
| `betting-panel-app-promo-storage.ts` | try/catch | try/catch |
| markets drawer | try/catch | try/catch |

---

## 10. TypeScript Architecture

[`src/types/sportbook.ts`](../../src/types/sportbook.ts) holds shared models: `Locale`, sidebar feeds, sports menu, dashboard events, express panels, hero/games, `BetSelection`, `HomePageData`.

This is appropriate for the current project. Features share event, odds, and feed shapes. Splitting the file is not recommended solely because it is ~308 lines.

Observations:

- `Locale = "en"` matches current catalogs.
- `HomePageData` is the shell contract.
- `ExpressDayBundle` is a deprecated alias of `ExpressDayPanel` and has no remaining imports.
- Component props are mostly local to each file.
- Feature UI types such as `LiveMenuCoverage` and `BettingPanelStreamItem` live next to providers, except `filter-dashboard.ts` imports the sports-nav type.
- Registration country/currency JSON has no shared types in `sportbook.ts`.
- No explicit `any` or non-null assertion search hits except `heroes[index]!` in `hero-carousel.tsx` line 38, after a `count === 0` guard.
- Repositories assert JSON as feed types (`as DashboardFeed`, etc.). Storage asserts parsed coupon JSON.

Shared types do create a common dependency, but they model one product surface. They do not currently force unrelated apps to share a package.

---

## 11. Existing Data Layer Boundaries

Step 01 inspected two repositories in detail. The remaining eight follow the same pattern.

### Repository pattern

Every repository:

1. Imports one `src/data/en/*.json` file
2. Exposes a typed async getter
3. Throws if `locale !== "en"`
4. Returns `json as FeedType`

```8:14:src/repositories/dashboard.repository.ts
class JsonDashboardRepository implements IDashboardRepository {
  async getDashboardFeed(locale: Locale): Promise<DashboardFeed> {
    if (locale !== "en") {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return feedEn as DashboardFeed;
  }
}
```

Inspected remaining modules: favorite-matches, recommended, top-competitions, top-games, express-day, betting-panel-favorite-bets, betting-panel-mobile-app, sports-menu. All match this pattern.

### Service responsibility

`getHomePageData` loads ten feeds in `Promise.all` and returns `HomePageData`. It does not transform feeds. Suitable orchestration for the current mock app.

### Direct JSON exceptions

| File | Import | Classification of data |
|------|--------|------------------------|
| `left-sidebar-live-menu-header.tsx` line 9 | `sports-menu-live-meta.json` | Product-like mock counts (`allCount`, `streamCount`) |
| `left-sidebar-collapsed-rail.tsx` line 16 | same live-meta JSON | Same counts on collapsed rail |
| `registration-one-click-fields.tsx` lines 8–9 | countries + currencies | Closer to static reference lists |
| `registration-phone-mega-field.tsx` line 11 | currencies | Closer to static reference lists |

Documented rule ([`AGENTS.md`](../../AGENTS.md) line 261): “UI must not import JSON directly in client modules.”

Live-meta is duplicated into two client modules. Country/currency lists are static mock configuration, but they still violate the written client JSON rule.

No future API behavior is assumed. Detailed API readiness is Step 05. No new client library is recommended.

---

## 12. Scalability Assessment

| Goal | Supporting architecture | Constraints | Limitations | Missing evidence | Change now? |
|------|-------------------------|-------------|-------------|------------------|-------------|
| Continue adding frontend features | Feature folders, shared UI, shell | Cross-feature imports; shell knows home modules | New features may keep landing in `layout/` | Future feature list | DEFER structural change |
| Add pages without duplication | `SportbookShell` + `mainContent` | Shell requires full `HomePageData` | Live route loads unused home-main feeds | Whether more routes are imminent | DEFER payload split until a second non-home main view needs it |
| Reuse components | UI primitives, shell, sport icon | Some reuse crosses feature folders | Bet slip / rail coupling | None | KEEP primitives; DEFER decoupling |
| Design consistency | Tokens + shared controls | Out of this audit’s token scope | Visual acceptance still open | Screenshot compare not run | NOT THIS STEP |
| Future backend integration | Service + repository boundary | JSON assertions; direct UI JSON; `en`-only | Repositories are mock adapters, not HTTP clients | API contracts | KEEP boundary; FIX direct JSON before API; library DEFERRED |
| Multi-website reuse | `data-theme`, messages, tokens | No branding config; hardcoded Sportbook metadata | Theme hook only | Brand requirements | DEFER |
| Iframe embedding | None found | No headers/helpers | `localStorage` assumes first-party storage | Embed requirements | DEFER |

KISS/YAGNI: do not introduce a new state library, API client, or package split now. The current mock architecture is small enough that targeted boundary fixes matter more than a new enterprise layout.

---

## 13. Consolidated Architecture Findings

### ARCH-001 — Page → service → repository → JSON direction

- **Category:** Data layer
- **Evidence:** `src/app/page.tsx` lines 4–6; `src/services/home-page.service.ts` lines 1–50; `src/repositories/dashboard.repository.ts` lines 1–18
- **Observed:** UI does not import repositories. Pages load through the service.
- **Principle:** Keep data access behind a service/repository boundary
- **Impact:** Future API swap can start at repositories without rewriting every view
- **Confidence:** VERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** KEEP
- **Benefit:** Preserves the current integration seam
- **Modules:** app, services, repositories
- **Regression risk:** None if kept
- **Acceptance:** UI continues not to import repositories

### ARCH-002 — Direct JSON imports in client modules

- **Category:** Data-source coupling
- **Evidence:** `left-sidebar-live-menu-header.tsx` line 9; `left-sidebar-collapsed-rail.tsx` line 16; `registration-one-click-fields.tsx` lines 8–9; `registration-phone-mega-field.tsx` line 11; `AGENTS.md` line 261
- **Observed:** Four client modules import `@/data/en/*.json`
- **Excerpt:**

```8:9:src/components/registration/registration-one-click-fields.tsx
import registrationCountries from "@/data/en/registration-countries.json";
import registrationCurrencies from "@/data/en/registration-currencies.json";
```

- **Principle:** Documented project rule: UI must not import JSON directly in client modules
- **Impact:** Client bundles own data files; live-meta is duplicated; API replacement would miss these paths
- **Confidence:** VERIFIED
- **Classification:** CONFIRMED RULE VIOLATION
- **Action:** FIX
- **Priority:** Before API integration
- **Benefit:** Restores one data boundary
- **Modules:** left sidebar live header/rail, registration fields
- **Regression risk:** Count labels and dropdown options if wiring changes
- **Acceptance:** Those four modules receive data via props or a repository/service path; no client `@/data` imports remain

### ARCH-003 — Live route loads unused home-main feeds

- **Category:** Next.js data loading
- **Evidence:** live `page.tsx` lines 57–62; `sportbook-shell.tsx` lines 91–97
- **Observed:** Live route loads full `HomePageData`. With `mainContent` set, hero/dashboard/express are not rendered. Sidebar and rail feeds are still required.
- **Principle:** Load what the route renders, without treating shared chrome loading as waste
- **Impact:** Live page is coupled to home payload shape. Performance impact is unmeasured.
- **Confidence:** VERIFIED load/render mismatch; performance impact UNVERIFIED
- **Classification:** MAINTAINABILITY CONCERN
- **Action:** DEFER
- **Benefit of later change:** Narrower route contracts
- **Modules:** live page, shell, home-page service
- **Regression risk:** Missing sidebar/rail data if split carelessly
- **Acceptance:** If changed later, live route still receives every feed the shared chrome renders

### ARCH-004 — Shell owns home-feature composition

- **Category:** Feature boundaries
- **Evidence:** `sportbook-shell.tsx` lines 5–7 and 91–97
- **Observed:** Shell imports and renders `HomeHeroBlock`, `FilteredBettingDashboard`, `ExpressDaySection` unless `mainContent` is passed
- **Principle:** Layout shell vs page composition
- **Impact:** New home sections require shell edits; live route already uses the escape hatch
- **Confidence:** VERIFIED
- **Classification:** MAINTAINABILITY CONCERN
- **Action:** DEFER
- **Benefit of later change:** Home page owns home sections; shell owns chrome
- **Modules:** shell, home page, live page
- **Regression risk:** Home layout order
- **Acceptance:** Home and live routes still share chrome; home section order unchanged unless intentionally redesigned

### ARCH-005 — Bet slip depends on betting-panel layout widgets

- **Category:** Cross-feature coupling
- **Evidence:** `bet-slip-panel.tsx` lines 26–27 and 495–503
- **Observed:** Empty slip embeds `BettingPanelFavoriteBetWidget`; panel also imports `BettingPanelRegistrationFooter`
- **Principle:** Feature modules should not need another feature’s layout widgets unless that composition is intentional
- **Impact:** Bet slip cannot move without betting-panel UI
- **Confidence:** VERIFIED
- **Classification:** MAINTAINABILITY CONCERN
- **Action:** DEFER
- **Benefit of later change:** Clearer feature ownership
- **Modules:** bet-slip, right rail
- **Regression risk:** Empty-slip favorite carousel
- **Acceptance:** Empty slip still shows the favorite widget if that remains a product requirement

### ARCH-006 — Match row opens betting-panel streams

- **Category:** Cross-feature coupling
- **Evidence:** `event-row.tsx` lines 16, 73, 183
- **Observed:** Dashboard row calls `useBettingPanel().openStream`
- **Principle:** Feature communication through a narrow shared action is acceptable; hidden layout coupling is not
- **Impact:** Dashboard rows require `BettingPanelProvider`
- **Confidence:** VERIFIED
- **Classification:** MAINTAINABILITY CONCERN
- **Action:** KEEP for now
- **Benefit:** Current stream UX works
- **Modules:** dashboard, right rail
- **Regression risk:** Stream open from match rows
- **Acceptance:** Stream action remains available from event rows

### ARCH-007 — Shared lib imports a client provider type

- **Category:** Dependency direction
- **Evidence:** `src/lib/filter-dashboard.ts` line 1
- **Observed:** `import type { LiveMenuCoverage } from "@/components/sports/sports-nav-provider"`
- **Principle:** Shared utilities should not depend on feature UI modules
- **Impact:** Lib layer points upward into components
- **Confidence:** VERIFIED
- **Classification:** MAINTAINABILITY CONCERN
- **Action:** IMPROVE
- **Priority:** Low; type-only import
- **Benefit:** `lib` stays independent of client UI
- **Modules:** `filter-dashboard.ts`, sports-nav provider, types
- **Regression risk:** Filter typing
- **Acceptance:** `filter-dashboard.ts` no longer imports from `components/`

### ARCH-008 — Collapse state mirrored through DOM attributes

- **Category:** State ownership
- **Evidence:** `left-sidebar-grid-sync.tsx` lines 10–16; `betting-panel-grid-sync.tsx` lines 10–16; `betting-layout-classes.ts` lines 11–13
- **Observed:** React collapse state is copied to grid data attributes after mount
- **Principle:** One owner, explicit sync
- **Impact:** Works with current CSS. First paint may use expanded tracks until effects run. Auto-collapse also runs after mount.
- **Confidence:** VERIFIED mechanism; visual flash UNVERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** KEEP
- **Benefit:** Grid CSS can react without prop-drilling attrs through every column
- **Modules:** providers, grid sync, layout classes
- **Regression risk:** Collapsed desktop widths
- **Acceptance:** Collapsed rails still change grid tracks at `lg`

### ARCH-009 — Mobile app promo hydration from localStorage

- **Category:** SSR / hydration
- **Evidence:** `mobile-app-widget.tsx` lines 35 and 46–47; `betting-panel-app-promo-storage.ts` lines 3–8; widget mounted from `betting-panel.tsx` lines 158–162
- **Observed:** Server read returns `false`. Client initializer reads `localStorage`. If dismissed, first client render returns `null` while server HTML included the widget.
- **Excerpt:**

```35:47:src/components/layout/betting-panel/mobile-app-widget.tsx
  const [dismissed, setDismissed] = useState(() => readMobileAppPromoDismissed());
  const [platform, setPlatform] = useState<MobileAppPlatformId>("android");
  ...
  if (dismissed || !active) {
    return null;
  }
```

- **Principle:** Server and first client render must match
- **Impact:** Hydration mismatch for returning visitors who dismissed the promo
- **Confidence:** VERIFIED from code paths; browser repro not run this step
- **Classification:** CONFIRMED DEFECT
- **Action:** FIX
- **Priority:** High relative to other UI-state issues
- **Benefit:** Stable hydration
- **Modules:** mobile app widget, right rail
- **Regression risk:** Dismiss persistence
- **Acceptance:** First client render matches server HTML; dismiss still persists after hydration

### ARCH-010 — Saved coupon snapshot initialized from localStorage

- **Category:** SSR / hydration
- **Evidence:** `bet-slip-provider.tsx` lines 35–36; `bet-slip-save-load.tsx` lines 25, 45–48; save/load rendered from `bet-slip-panel.tsx` lines 792–795
- **Observed:** `savedSnapshot` is read during provider init. Default save/load tab is `"save"`, whose disabled state uses in-memory selections, not `savedSnapshot`.
- **Principle:** Storage reads during render can hydrate differently
- **Impact:** First-paint mismatch not confirmed on the default save tab. Load-tab enablement could differ if that tab were the initial view.
- **Confidence:** PARTIAL
- **Classification:** POTENTIAL RISK
- **Action:** VERIFY
- **Benefit:** Confirm whether any first paint reads `savedSnapshot`
- **Modules:** bet slip provider, save/load
- **Regression risk:** Load button enablement
- **Acceptance:** Hydration check of save/load on a browser with a stored coupon

### ARCH-011 — Markets drawer restores localStorage on mount

- **Category:** Persistence
- **Evidence:** `event-markets-drawer.tsx` lines 317–373; drawer mounted only when markets/subgames expand (`event-row.tsx` lines 236–238, 297–298)
- **Observed:** Drawer state initializers read `localStorage`. Drawer is not in the default home tree.
- **Principle:** Avoid divergent SSR/client initial state
- **Impact:** Not an initial home hydration path today. Becomes relevant if the drawer is server-rendered open.
- **Confidence:** VERIFIED mount condition
- **Classification:** POTENTIAL RISK
- **Action:** DEFER
- **Modules:** markets drawer, event row
- **Regression risk:** Persisted collapse/pin state
- **Acceptance:** Drawer restore still works after open

### ARCH-012 — Providers remount on route change

- **Category:** State lifetime
- **Evidence:** `layout.tsx` lines 17–21; both pages render `SportbookShell`; shell creates providers at lines 54–57
- **Observed:** Betting providers are not in the root layout. Client navigation between home and live remounts the shell.
- **Principle:** State lifetime should match the intended UX
- **Impact:** In-memory slip/filter/collapse reset on route change. Saved coupon remains in storage.
- **Confidence:** VERIFIED structure; runtime navigation not re-tested this step
- **Classification:** POTENTIAL RISK
- **Action:** VERIFY
- **Benefit:** Confirm whether slip must survive home ↔ live navigation
- **Modules:** layout, pages, shell, providers
- **Regression risk:** If providers move to layout, state lifetime changes
- **Acceptance:** Owner confirms required slip lifetime across routes

### ARCH-013 — Live Suspense fallback is null; no route error/loading files

- **Category:** Next.js boundaries
- **Evidence:** live `page.tsx` lines 60–62; no `loading.tsx` / `error.tsx` under `src/app`
- **Observed:** Live `params` are unwrapped inside Suspense with empty fallback. JSON loading is local and currently unlikely to suspend on I/O.
- **Principle:** Route transitions should have an intentional pending/error UI when async work can suspend
- **Impact:** Low for current local JSON. Becomes relevant with real async APIs.
- **Confidence:** VERIFIED files; runtime pending behavior UNVERIFIED
- **Classification:** POTENTIAL RISK
- **Action:** DEFER until API integration
- **Modules:** live page, app router
- **Regression risk:** Blank main area if fallback remains null during real fetches
- **Acceptance:** API step defines loading/error UI

### ARCH-014 — Repository JSON assertions and en-only guard

- **Category:** Data layer
- **Evidence:** all 10 repositories, e.g. `dashboard.repository.ts` lines 10–13
- **Observed:** JSON is asserted to feed types; non-`en` throws
- **Principle:** Runtime data should be validated when it becomes untrusted
- **Impact:** Fine for committed mock JSON. Insufficient for network payloads later.
- **Confidence:** VERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** KEEP now; IMPROVE at API integration
- **Modules:** repositories
- **Regression risk:** None now
- **Acceptance:** Current mock pages still load; API step adds validation if payloads become external

### ARCH-015 — Shared types in one file

- **Category:** TypeScript
- **Evidence:** `src/types/sportbook.ts` lines 1–307
- **Observed:** One shared model file for the betting home surface
- **Principle:** Split types when ownership diverges, not because of length
- **Impact:** Simple imports today
- **Confidence:** VERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** KEEP
- **Modules:** types, all consumers
- **Regression risk:** None if kept
- **Acceptance:** No type-file split required by this audit

### ARCH-016 — Deprecated ExpressDayBundle unused

- **Category:** TypeScript
- **Evidence:** `sportbook.ts` lines 258–259; no other `ExpressDayBundle` references
- **Observed:** Deprecated alias remains
- **Principle:** Remove unused aliases when touching the file
- **Impact:** Minor noise
- **Confidence:** VERIFIED
- **Classification:** OPTIONAL IMPROVEMENT
- **Action:** DEFER
- **Modules:** types
- **Regression risk:** Low
- **Acceptance:** Alias removed only with a types cleanup, not as a standalone architecture change

### ARCH-017 — Presentational modules marked client without client APIs

- **Category:** Client boundaries
- **Evidence:** `left-sidebar-skeleton.tsx` lines 1–5; `sb-loading-dots.tsx` lines 1–3; `smooth-collapse.tsx` line 1
- **Observed:** Some UI files declare `"use client"` but use no hooks or browser APIs
- **Principle:** Client directives should mark actual client need
- **Impact:** Harmless while parents are already client modules. No bundle measurement.
- **Confidence:** VERIFIED directives and lack of hooks in those files
- **Classification:** OPTIONAL IMPROVEMENT
- **Action:** DEFER
- **Modules:** skeletons, loading dots, smooth collapse
- **Regression risk:** Accidental server import of a still-client child
- **Acceptance:** No change required now

### ARCH-018 — Coupon write lacks storage failure handling

- **Category:** Persistence
- **Evidence:** `bet-slip-storage.ts` lines 23–30 vs read path lines 10–20
- **Observed:** Read catches storage/JSON errors. Write calls `localStorage.setItem` without try/catch.
- **Principle:** Browser storage can throw
- **Impact:** Save action can throw in quota/privacy modes
- **Confidence:** VERIFIED code; runtime throw not reproduced
- **Classification:** POTENTIAL RISK
- **Action:** FIX when save/load is next touched
- **Modules:** bet-slip storage
- **Regression risk:** Save success reporting
- **Acceptance:** Save failure does not crash the panel

### ARCH-019 — Hardcoded locale `"en"` at both routes

- **Category:** i18n / multi-site readiness
- **Evidence:** `page.tsx` line 5; live `page.tsx` line 57; `Locale = "en"`
- **Observed:** Routes always request English
- **Principle:** Locale should come from routing when more than one locale exists
- **Impact:** None for current English-only scope
- **Confidence:** VERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** DEFER
- **Modules:** pages, i18n, repositories
- **Regression risk:** None now
- **Acceptance:** Revisit when a second locale is required

### ARCH-020 — cacheComponents enabled without local use cache

- **Category:** Next.js caching
- **Evidence:** `next.config.ts` lines 5–6; no `"use cache"` in `src/`
- **Observed:** Flag is on; app code does not opt into cache functions
- **Principle:** Do not infer behavior from config flags alone
- **Impact:** Unknown without runtime/docs verification of this Next version
- **Confidence:** VERIFIED config and missing directive; runtime effect UNVERIFIED
- **Classification:** INSUFFICIENT EVIDENCE
- **Action:** VERIFY
- **Modules:** next config, pages
- **Regression risk:** Unknown
- **Acceptance:** Later step confirms whether the flag changes data caching for these pages

### ARCH-021 — No circular dependency found on audited paths

- **Category:** Dependency analysis
- **Evidence:** import tracing of app, shell, rails, bet slip, dashboard, providers, lib, services, repositories
- **Observed:** Cross-feature imports exist; no cycle found on those paths
- **Principle:** Cycles make ownership and bundling harder
- **Impact:** Current graph is navigable
- **Confidence:** PARTIAL — not a full automated scan
- **Classification:** INSUFFICIENT EVIDENCE for a global claim; no cycle observed
- **Action:** KEEP current direction; VERIFY with a cycle tool only if later refactors add edges
- **Modules:** `src/`
- **Regression risk:** None
- **Acceptance:** New imports do not introduce feature cycles

### ARCH-022 — API client absent

- **Category:** API readiness
- **Evidence:** Step 01; no `fetch`/HTTP client in `src/`
- **Observed:** All product data is local JSON
- **Principle:** Do not select an API library before contracts exist
- **Impact:** None for current mock scope
- **Confidence:** VERIFIED
- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Action:** DEFER
- **Modules:** data layer
- **Regression risk:** None
- **Acceptance:** API library remains deferred

---

## 14. Existing Implementations to Preserve

- App Router pages as data-loading entry points
- `getHomePageData` + repository seam
- Server `SportbookShell` composing client providers
- `mainContent` reuse for the live route
- Shared UI primitives and `cn()` / i18n helpers
- Memoized context providers for slip, sports nav, and rails
- Home hero server wrapper around client carousel/strip
- English-only locale until a second locale is required
- No API client until contracts exist

---

## 15. Improvements Required Before API Integration

These are architecture prerequisites, not an API design:

1. **FIX ARCH-002:** remove direct client JSON imports so every feed has one access path.
2. **FIX ARCH-009:** stop reading dismiss state in a way that can hydrate differently from the server.
3. **VERIFY ARCH-010 / ARCH-012:** confirm coupon hydration and whether slip state must survive route changes.
4. **IMPROVE ARCH-014 at the API boundary:** do not keep unchecked `as Feed` assertions for untrusted payloads.
5. **DEFER ARCH-013 until then, but do not keep `fallback={null}`** if live/home data becomes a real async fetch.

Do not add RTK Query, TanStack Query, Axios, Redux, or similar in this step.

---

## 16. Improvements That Can Be Deferred

- Split live-route payload (ARCH-003)
- Move home section composition out of the shell (ARCH-004)
- Decouple bet slip from betting-panel widgets (ARCH-005)
- Move `LiveMenuCoverage` out of the client provider module (ARCH-007) — small, optional before API
- Drawer storage restore (ARCH-011)
- Presentational `"use client"` cleanup (ARCH-017)
- Remove unused `ExpressDayBundle` (ARCH-016)
- Branding config, multi-website packaging, iframe support
- API library selection

---

## 17. Unknowns and Verification Limitations

- No build, hydration, or navigation runtime test was run.
- ARCH-009 is confirmed from code paths; a browser hydration warning was not captured in this step.
- ARCH-010 first-paint impact is not confirmed.
- ARCH-012 remount behavior is inferred from App Router page/layout structure, not from a recorded client transition.
- No automated full-graph cycle detection.
- `cacheComponents` runtime effect is unverified.
- Performance cost of loading unused live-route feeds is unmeasured.
- Visual clone acceptance is out of scope.
- Owner has not confirmed whether bet slip must persist across `/` and `/en/live/[matchId]`.

---

## 18. Evidence Index

### Git

- `git rev-parse HEAD` → `54a1ae5c29f297732640e9c3afb5eefd082329d8`
- `git status -sb` → `main...origin/main`, untracked `docs/`

### Routes and shell

- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/en/live/[matchId]/page.tsx`
- `src/components/layout/sportbook-shell.tsx`
- `src/services/home-page.service.ts`
- `next.config.ts`

### State

- `src/components/bet-slip/bet-slip-provider.tsx`
- `src/components/sports/sports-nav-provider.tsx`
- `src/components/layout/left-sidebar-provider.tsx`
- `src/components/layout/shell/betting-panel-provider.tsx`
- `src/components/layout/left-sidebar-grid-sync.tsx`
- `src/components/layout/shell/betting-panel-grid-sync.tsx`
- `src/hooks/use-lg-auto-collapse.ts`
- `src/lib/bet-slip-storage.ts`
- `src/lib/betting-panel-app-promo-storage.ts`
- `src/components/layout/betting-panel/mobile-app-widget.tsx`
- `src/components/bet-slip/bet-slip-save-load.tsx`
- `src/components/dashboard/event-markets-drawer.tsx`

### Coupling and data

- `src/components/bet-slip/bet-slip-panel.tsx`
- `src/components/dashboard/event-row.tsx`
- `src/lib/filter-dashboard.ts`
- `src/components/layout/left-sidebar-live-menu-header.tsx`
- `src/components/layout/left-sidebar-collapsed-rail.tsx`
- `src/components/registration/registration-one-click-fields.tsx`
- `src/components/registration/registration-phone-mega-field.tsx`
- `src/repositories/*.repository.ts`
- `src/types/sportbook.ts`
- `AGENTS.md` line 261

### Prior baseline

- `docs/audit/01-project-discovery.md`

---

Step 02 audit complete. No implementation. Do not proceed to Step 03 from this report alone.
