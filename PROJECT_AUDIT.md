# Project Audit — `sportbook`

Audit against bundled official Next.js `16.5.1` documentation (`node_modules/next/dist/docs`), based on static inspection of `src/`, `next.config.ts`, `package.json`, `tsconfig.json`, and `scripts/`. No code fixes were applied.

---

## 1. Setup

| Item | Observed Value | Source |
|---|---|---|
| **Next.js** | `16.5.1` (Turbopack) | `package.json` |
| **React / React DOM** | `19.3.1` | `package.json` |
| **TypeScript** | `^5` (`strict: true`, `moduleResolution: "bundler"`, `@/* -> ./src/*`) | `package.json`, `tsconfig.json` |
| **Router type** | **App Router** (`src/app/`) — no `pages/` directory | `src/app/` |
| **Styling** | `tailwindcss` `4.3.3`, `@tailwindcss/turbopack` `4.3.3`, `clsx` `^2.1.1`, `tailwind-merge` `^3.7.3` | `package.json`, `src/app/globals.css` |
| **Key UI / Utility Libraries** | `@radix-ui/react-scroll-area` `^1.4.3`, `@radix-ui/react-tooltip` `^1.4.4`, `@tabler/icons-react` `^3.58.0`, `react-day-picker` `^10.0.3`, `swiper` `^14.5.0` | `package.json` |
| **Dev / Test Tooling** | `eslint` `^10`, `eslint-config-next` `16.5.1`, `@playwright/test` `^1.65.2` | `package.json` |
| **Node Engine** | `>=22.12.0 <23` | `package.json` |
| **`next.config.ts` settings** | `allowedDevOrigins: ["127.0.0.1"]`, `cacheComponents: true`, `partialPrefetching: true`, `images.remotePatterns: [{ protocol: "https", hostname: "v3.cdnpost24.com" }]`, `turbopack.rules["*.css"]` wired to `@tailwindcss/turbopack` | `next.config.ts` |

**Note on `next.config.ts` vs `16.5.1` docs:**
- `cacheComponents: true` + `partialPrefetching: true` match `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md` and `partialPrefetching.md` (PPR + React `<Activity>` enabled).
- `src/proxy.ts` uses the Next.js 16 `proxy` convention (`middleware` replacement per `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md`).

---

## 2. Folder Tree

*(Skipping `node_modules`, `.next`, `references/assets`, `public/assets`, `tests/__snapshots__`, `playwright-report`, `test-results`.)*

```text
sportbook/
├── .agents/                    # Workspace rules & P8 visual refinement skill
├── .cursor/                    # IDE / editor configuration
├── .github/                    # CI workflows
├── cache/                      # Local cache artifacts
├── docs/                       # Architecture blueprint, audits, regression registry
├── public/                     # Static public assets
├── references/                 # Design reference screenshots, HTML, palette, crops
├── scripts/                    # check-css-vars.mjs, check-import-boundaries.mjs, audit scripts
├── src/
│   ├── proxy.ts                # Request proxy for legacy live match validation
│   ├── actions/                # Server Actions ("use server")
│   ├── app/                    # App Router routes, layouts, loading/error boundaries, globals.css
│   │   ├── [locale]/
│   │   │   ├── (betting)/
│   │   │   │   ├── @sidebar/   # Parallel sidebar slot ((home), live/[[...segments]], results, default)
│   │   │   │   ├── (home)/
│   │   │   │   ├── live/[[...segments]]/
│   │   │   │   └── results/
│   │   │   └── (statistic)/
│   │   │       └── statistic/[[...segments]]/
│   ├── components/
│   │   ├── app/                # AppStatusScreen
│   │   ├── bet-slip/           # BetSlipProvider, BetSlipPanel, save/load, dialogs
│   │   ├── dashboard/          # Match feed, toolbar, event rows, markets drawer, live match detail
│   │   ├── layout/
│   │   │   ├── betting-panel/  # Right rail widgets (stream, mobile app, favorite bet, collapse)
│   │   │   ├── mobile/         # Mobile bottom bar, icon rail, edge rail, header actions, sheets
│   │   │   ├── shell/          # SportbookShell, BettingLayoutGrid, sidebar/rail providers & sync
│   │   │   └── sports-nav/     # SportsSidebar, competitions deck, sports tree
│   │   │   ├── promo/              # HomeHeroBlock, HomeHeroSkeleton, HeroCarousel, HeroBanner, GameCardsStrip
│   │   ├── registration/       # RegistrationWidget, one-click & phone fields
│   │   ├── results/            # ResultsPageView, ResultsProvider, ResultsSidebar, toolbar, tables
│   │   ├── sections/           # BettingSections (Server async section wrappers)
│   │   ├── sports/             # SportsNavProvider
│   │   ├── statistic/          # StatisticShell, StatisticSidebar, sports strip, matches/tournament/rating views
│   │   └── ui/                 # Reusable primitives (SbButton, SbCalendar, SbModal, SbScrollSelect, SbTooltip, etc.)
│   ├── data/en/                # Static JSON mock fixtures
│   ├── hooks/                  # Client hooks (if any — not individually audited)
│   ├── lib/                    # i18n, locale, cn, route parsers, filtering, safe-storage, embed-bridge
│   ├── messages/               # en.json i18n dictionary
│   ├── repositories/           # Typed async data loaders over src/data/en/*.json
│   ├── services/               # Domain orchestration (home-page, results, statistic, live, etc.)
│   ├── styles/                 # primitives.css, tokens.css, reference-palette.css
│   └── types/                  # sportbook.ts, statistic.ts, results.ts, lineups.ts, etc.
├── tests/                      # Playwright e2e & visual comparison specs
├── next.config.ts
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Routing

| URL Pattern | `layout.tsx` Chain | `page.tsx` | `loading.tsx` | `error.tsx` / `not-found.tsx` |
|---|---|---|---|---|
| `/` | `src/app/layout.tsx` | `src/app/page.tsx` (redirects to `/en`) | — | `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx` |
| `/[locale]` (`/en`) | `app/layout.tsx` → `[locale]/layout.tsx` → `[locale]/(betting)/layout.tsx` (with `@sidebar`) | `src/app/[locale]/(betting)/(home)/page.tsx` (+ `@sidebar/(home)/page.tsx`) | `(home)/loading.tsx`, `@sidebar/(home)/loading.tsx` | Inherits root `error.tsx` / `global-error.tsx` / `not-found.tsx` |
| `/[locale]/live/[[...segments]]` | Same `(betting)` chain | `src/app/[locale]/(betting)/live/[[...segments]]/page.tsx` (+ `@sidebar/live/[[...segments]]/page.tsx`) | `live/.../loading.tsx`, `@sidebar/live/.../loading.tsx` | Inherits root; uses `EventNotFoundState` / `notFound()` in page |
| `/[locale]/results` | Same `(betting)` chain | `src/app/[locale]/(betting)/results/page.tsx` (+ `@sidebar/results/page.tsx`) | `results/loading.tsx`, `@sidebar/results/loading.tsx` | Inherits root |
| `/[locale]/statistic/[[...segments]]` | `app/layout.tsx` → `[locale]/layout.tsx` → `[locale]/(statistic)/statistic/layout.tsx` | `src/app/[locale]/(statistic)/statistic/[[...segments]]/page.tsx` | `src/app/[locale]/(statistic)/statistic/loading.tsx` | Inherits root `error.tsx` / `not-found.tsx` (`parseStatisticRoute` triggers `notFound()`) |

- **API routes (`route.ts`):** None (`0` files).
- **Proxy:** `src/proxy.ts` intercepts unknown legacy `/{locale}/live/{matchId}` paths and rewrites to `/__sportbook-unknown-live-match` (resolves to `not-found.tsx`).

---

## 4. Components

**Totals (`src/components/`):** `145` component files — **`33` Server Components**, **`112` Client Components (`"use client"`)**.

### Summary by Folder

| Folder | Total | Server | Client | Key Consumers | Primary `"use client"` Reasons |
|---|---:|---:|---:|---|---|
| `app/` | 1 | 1 | 0 | `error.tsx`, `not-found.tsx` | — |
| `bet-slip/` | 6 | 0 | 6 | `RightRailBetSlipBand`, 12+ consumers of `BetSlipProvider` | `createContext`, `useState`, `useEffect`, `useRef`, DOM/events |
| `dashboard/` | 48 | 12 | 36 | `(home)/page.tsx`, `live/page.tsx`, `BettingSections` | `useState`, `useEffect`, `useRef`, `createContext`, `next/navigation`, click/filter/drawer state |
| `layout/betting-panel/` | 8 | 1 | 7 | `RightRail`, `RightRailBetSlipBand` | `useState`, `useRef`, `next/navigation`, DOM/events |
| `layout/mobile/` | 5 | 0 | 5 | `SportbookShell` | `useState`, `useEffect`, `useRef`, dialog/sheet DOM |
| `layout/shell/` | 12 | 3 | 9 | `(betting)/layout.tsx`, `ResultsSidebar`, `SportsSidebar`, `EventRow` | `createContext`, `useState`, `useEffect`, `next/navigation`, DOM sync |
| `layout/sports-nav/` | 15 | 1 | 14 | `@sidebar/*/page.tsx`, `SportsSidebar` | `useState`, `useEffect`, `useRef`, `next/navigation`, accordion/tree events |
| `promo/` | 5 | 3 | 2 | `BettingSections` → `HomeHeroBlock`, `(home)/page.tsx` | `useState`, `useEffect`, `useRef`, carousel/DOM |
| `registration/` | 3 | 0 | 3 | `RightRail`, `MobileEdgeRail`, `MobileHeaderActions` | `useState`, `useRef`, form events |
| `results/` | 9 | 3 | 6 | `results/page.tsx`, `@sidebar/results/page.tsx` | `createContext`, `useState`, `useEffect`, `useRef`, events |
| `sections/` | 1 | 1 | 0 | `(home)/page.tsx` | — |
| `sports/` | 1 | 0 | 1 | 13 files (`SportsNavProvider`) | `createContext`, `useState`, `useEffect`, `next/navigation` |
| `statistic/` | 7 | 4 | 3 | `statistic/layout.tsx`, `statistic/page.tsx` | `useState`, `useRef`, `usePathname`, `useRouter`, events |
| `ui/` | 24 | 4 | 20 | Shared primitives across all features (incl. `SbTooltip`) | `useState`, `useEffect`, `useRef`, Radix/DOM/events |

### Flagged Components

- **Truly Unused in `src/` (4 files):**
  - `src/components/dashboard/event-action-bar.tsx` (Server, 93L)
  - `src/components/dashboard/live-route-placeholder.tsx` (Server, 38L)
  - `src/components/layout/shell/floating-support-button.tsx` (Server, 27L)
  - `src/components/layout/shell/site-chrome.tsx` (Client, 44L — intentionally retired per `USER-CORRECTIONS.md`)
- **Oversized Components (`>= 250` lines — 18 files, all Client Components):**
  - `src/components/bet-slip/bet-slip-panel.tsx` (997L)
  - `src/components/dashboard/match-dashboard-toolbar.tsx` (858L)
  - `src/components/dashboard/event-markets-drawer.tsx` (819L)
  - `src/components/dashboard/live-match-detail-view.tsx` (710L)
  - `src/components/layout/sports-nav/left-sidebar-sports-menu-header.tsx` (562L)
  - `src/components/dashboard/championship-group.tsx` (533L)
  - `src/components/ui/sb-scroll-select.tsx` (491L)
  - `src/components/dashboard/betting-on-players-view.tsx` (427L)
  - `src/components/dashboard/prematch-scoreboard-body.tsx` (425L)
  - `src/components/layout/betting-panel/right-rail-stream-widget.tsx` (410L)
  - `src/components/dashboard/event-row.tsx` (368L)
  - `src/components/layout/sports-nav/left-sidebar-sports-tree.tsx` (336L)
  - `src/components/ui/sb-calendar.tsx` (335L)
  - `src/components/statistic/statistic-matches-view.tsx` (313L)
  - `src/components/dashboard/cricket-live-stats-panel.tsx` (281L)
  - `src/components/results/results-toolbar.tsx` (278L)
  - `src/components/dashboard/event-markets-notifications-menu.tsx` (265L)
  - `src/components/dashboard/live-match-cards-strip.tsx` (258L)
  - `src/components/ui/compact-match-card.tsx` (255L)
- **Potential Duplication / Overlap:**
  - `left-sidebar-grid-sync.tsx` and `right-rail-grid-sync.tsx` perform parallel route/collapse attribute syncing.
  - `statistic-sidebar.tsx` and `statistic-sports-strip.tsx` both duplicate the same `pathname.indexOf("/statistic")` parsing block locally.
  - `results-page-view.tsx` / `results-sport-group.tsx` and `statistic-matches-view.tsx` share similar tournament-grouped match table patterns (different domain schemas, not identical).

---

## 5. Data

- **Data source:** All domain data is static JSON mock fixtures under `src/data/en/*.json` (`dashboard-feed.json`, `sports-menu.json`, `top-events.json`, `express-day.json`, `home-hero.json`, `statistic.json`, etc.), loaded via async repositories (`src/repositories/*.repository.ts`) and service layer (`src/services/*.service.ts`).
- **Fetching / API routes / Sockets:**
  - `0` `fetch(...)` calls in `src/`.
  - `0` Next.js API `route.ts` handlers.
  - `0` WebSocket / SSE / polling connections.
  - `2` Server Actions (`"use server"`): `src/actions/favorite-matches.actions.ts` and `src/actions/recommended.actions.ts` (client retry wrappers).
- **Caching & Revalidation:**
  - `cacheComponents: true` is enabled in `next.config.ts`, **but `"use cache"` directive is used in `0` files**, and `cacheLife` / `cacheTag` / `revalidatePath` / `revalidateTag` are used in `0` files.
  - Request-level deduplication uses React's `cache()` in `src/services/home-page.service.ts`, `src/services/results.service.ts`, and `src/services/scoreboard-lineups.service.ts`.
- **Client State Management:**
  - React Context providers (`BetSlipProvider`, `SportsNavProvider`, `LeftSidebarProvider`, `RightRailProvider`, `ResultsProvider`, `EventMarketsDataProvider`) + local `useState` + `safe-storage` (`localStorage` wrapper). No Redux/Zustand/TanStack Query.

---

## 6. Loading and Errors

- **Route-level `loading.tsx`:**
  - `src/app/[locale]/(betting)/(home)/loading.tsx` → `HomePageSkeleton`
  - `src/app/[locale]/(betting)/live/[[...segments]]/loading.tsx` → `LiveHomeSkeleton` / `LiveMatchDetailSkeleton`
  - `src/app/[locale]/(betting)/results/loading.tsx` → `ResultsPageSkeleton`
  - `src/app/[locale]/(statistic)/statistic/loading.tsx` → `StatisticContentSkeleton`
- **`Suspense` boundaries:** `13` `<Suspense>` usages across `src/app/` and components (e.g. `(home)/page.tsx` wraps Hero, DashboardFeed, and Express separately; `statistic/[[...segments]]/page.tsx` wraps `StatisticPageContent`).
- **Skeletons vs Spinners:**
  - Dedicated `animate-pulse` skeletons in `home-skeletons.tsx`, `live-home-skeleton.tsx`, `live-match-detail-skeleton.tsx`, `left-sidebar-skeleton.tsx`, `right-rail-skeleton.tsx`, `results-skeleton.tsx`, `statistic-skeleton.tsx`.
  - `0` `animate-spin` utility usages (`SbLoadingDots` and `StreamLoadingWave` are used instead).
- **Error Handling & Not Found:**
  - Root `src/app/error.tsx` (`"use client"`, uses `retry()` prop — Next.js 16 signature), `src/app/global-error.tsx` (`"use client"`, renders `<html>`/`<body>`), `src/app/not-found.tsx`.
  - Section-level `SectionErrorBoundary` (`src/components/ui/section-error-boundary.tsx`) wraps async sections on `(home)/page.tsx` and `statistic/page.tsx`.
  - Sub-routes (`live`, `results`, `statistic`) rely on root `error.tsx` / `not-found.tsx` (no per-section `error.tsx` files).
- **Empty States:** `NoBetsState`, `MatchFeedEmptyState`, `MatchOddsEmptyState`, `EventNotFoundState`, `SectionStatus`, plus inline empty states in `statistic-matches-view.tsx` / `statistic-tournament-view.tsx` / `statistic-rating-view.tsx`.

---

## 7. Styling

- **Primary approach:** Tailwind CSS v4 (`@import "tailwindcss";` + `@theme inline` in `src/app/globals.css`) wired through `@tailwindcss/turbopack`.
- **Token architecture:** `src/styles/primitives.css` (`--palette-*`) → `src/styles/tokens.css` (semantic `--color-*`, `--layout-*`, `--space-*`) → `@theme inline` utilities in `globals.css`. (`src/styles/reference-palette.css` is commented out / archive-only.)
- **Class merging:** `cn()` helper (`clsx` + `tailwind-merge`) in `src/lib/cn.ts`.
- **Inline `style={{ ... }}`:** Present in `19` component TSX files (mostly dynamic heights/transforms/progress widths/scroll offsets in `SmoothCollapse`, `SbRollingDigit`, `SbModal`, `SbPopoverCard`, `RightRailStreamWidget`, etc.).
- **Conflicts / Risks:**
  - `src/app/layout.tsx` locks `html` and `body` to `lg:h-dvh lg:overflow-hidden` (`FIX-001` for `SportbookShell`), forcing every alternative shell (such as `StatisticShell`) to implement its own `lg:h-dvh lg:overflow-y-auto` container instead of normal document scrolling.
  - `npm run check:css-vars` passes with `0` errors/warnings (enforcing zero raw hex/rgb in TSX).

---

## 8. Inconsistencies

1. **Data-layer import boundary violations (`npm run check:import-boundaries` fails on 6 pre-existing files):**
   - Client UI importing services/repositories/data: `src/components/dashboard/match-lineups-dropdown.tsx`, `src/components/results/results-provider.tsx`, `src/components/sections/betting-sections.tsx` (Server component inside `components/`, flagged by `components/` rule).
   - Cross-feature coupling: `src/components/promo/home-hero-block.tsx` (flagged by `promo-no-shell-imports`), `src/components/dashboard/event-row.tsx` and `src/components/dashboard/live-match-detail-view.tsx` importing `layout/` directly instead of using `betting-dashboard-with-rail.tsx`.
2. **Data fetching split across `layout.tsx` vs `page.tsx` vs Client Providers:**
   - `(betting)` loads shell data in `layout.tsx` and passes `eventMarkets` / `finishedStats` via `EventMarketsDataProvider` context, while `(home)/page.tsx` loads sections via `BettingSections`, and `results-provider.tsx` imports data on the client side.
3. **Caching split:**
   - `next.config.ts` enables `cacheComponents: true` + `partialPrefetching: true`, yet `src/services/` only uses React `cache()` (not `"use cache"`), and no segment exports `cacheLife` / `cacheTag`.
4. **Locale handling in `RootLayout` vs `[locale]/layout.tsx`:**
   - `src/app/layout.tsx` hardcodes `<html lang={DEFAULT_LOCALE}>` instead of reflecting `[locale]` dynamically (acceptable while only `en` exists, inconsistent once additional locales are enabled).
5. **Client route parsing duplication:**
   - `statistic-sidebar.tsx` and `statistic-sports-strip.tsx` duplicate `pathname.indexOf("/statistic")` parsing, whereas `page.tsx` receives `segments` from Next.js params.

---

## 9. Gaps Against the Next.js `16.5.1` Docs

| Issue | Files | Doc Recommendation (`node_modules/next/dist/docs`) | Priority | Risk of Changing |
|---|---|---|---|---|
| **`cacheComponents: true` enabled without `"use cache"` boundaries** | `next.config.ts`, `src/services/*.ts` | `cacheComponents.md`, `directives/use-cache.md`: With `cacheComponents: true`, data reads are dynamic by default unless wrapped in `"use cache"` (+ `cacheLife`/`cacheTag`) or `<Suspense>` | Medium | Low (adds explicit caching; test PPR prerender with `next build`) |
| **Root `next/font/google` (`Roboto`) requires internet at build time** | `src/app/layout.tsx`, `src/app/global-error.tsx` | `components/font.md`: Use `next/font/local` for offline/air-gapped CI builds if `fonts.googleapis.com` is unreachable | Medium | Low (self-host WOFF2 fonts) |
| **Static `<html lang="en">` in root layout** | `src/app/layout.tsx`, `src/app/[locale]/layout.tsx` | `project-structure.md` (*Multiple root layouts*): Move `<html>`/`<body>` into `[locale]/layout.tsx` (and handle `/` redirect in `proxy.ts`) when enabling multiple locales | Low (only `en` today) | Medium (`FIX-001` scroll/font classes live on `html`/`body`) |
| **No segment-level `error.tsx` for `live`, `results`, `statistic`** | `src/app/[locale]/(betting)/live/`, `results/`, `(statistic)/statistic/` | `project-structure.md` (*Component hierarchy*): Route-level `error.tsx` isolates failures inside the shell instead of replacing the whole shell via root `error.tsx` | Low | Low (additive files only) |
| **Client components importing server data/repositories (`check:import-boundaries` failures)** | `results-provider.tsx`, `match-lineups-dropdown.tsx`, `betting-sections.tsx` | `getting-started/server-and-client-components.md`: Fetch data in Server Components/Actions and pass serializable props to Client Components | High | Medium (requires lifting `results-provider` / lineup reads to Server Components or Actions) |
| **Unused components & oversized client bundles (500–997L)** | `bet-slip-panel.tsx` (997L), `match-dashboard-toolbar.tsx` (858L), `event-markets-drawer.tsx` (819L), 4 unused files | `getting-started/server-and-client-components.md`: Keep `"use client"` boundaries small at leaves to minimize client JS | Low–Medium | Medium (UI regression risk; requires Playwright visual checks) |

---

## 10. Mixed Patterns

| Concern | Approaches Observed in Codebase | Files Using Each | External Reference / Origin (if evidenced) | Suggested Standard & Reason |
|---|---|---|---|---|
| **Data Fetching** | 1. **Server Component → Service → Repository → JSON** (`cache()`-deduped in `home-page.service.ts`)<br>2. **Layout Context Injection** (shell fetches in `layout.tsx`, passes down via `EventMarketsDataProvider`)<br>3. **Client-side service/data import** (violates `check:import-boundaries`)<br>4. **Server Actions (`"use server"`)** for client retry | 1. `src/app/[locale]/(betting)/(home)/page.tsx`, `src/app/[locale]/(statistic)/statistic/[[...segments]]/page.tsx`, `src/services/*.ts`<br>2. `src/app/[locale]/(betting)/layout.tsx` → `EventMarketsDataProvider`<br>3. `src/components/results/results-provider.tsx`, `src/components/dashboard/match-lineups-dropdown.tsx`<br>4. `src/actions/favorite-matches.actions.ts`, `src/actions/recommended.actions.ts` | Bulletproof React / Next.js Server Component data flow (documented in `docs/architecture-blueprint.md`) | **Standard: #1 (Server Component → Service → Repository → Props) + #4 (Server Actions for client-triggered mutations/retries).** Keeps mock/API data off the client bundle and eliminates `check:import-boundaries` violations. |
| **State Management** | 1. **URL-driven state** (`usePathname` / route `segments` / `router.push`)<br>2. **Feature React Context Providers** (`createContext` + `useState`)<br>3. **Component-local `useState`** + `safe-storage` (`localStorage` bridge) | 1. `src/app/[locale]/(statistic)/statistic/[[...segments]]/page.tsx`, `src/components/statistic/*`, `src/components/sports/sports-nav-provider.tsx`<br>2. `BetSlipProvider`, `ResultsProvider`, `LeftSidebarProvider`, `RightRailProvider`, `EventMarketsDataProvider`<br>3. `bet-slip-panel.tsx`, `registration-widget.tsx`, `match-dashboard-toolbar.tsx` | Documented in `FRONTEND-ENGINEERING-STANDARD.md` §1.5 | **Standard: Keep all three strictly by scope** — URL for shareable navigation/filters (`statistic`, `live`), Context only for cross-component shared state (`BetSlipProvider`), local `useState` for ephemeral UI. Avoid duplicating URL state in `useState`. |
| **Components** | 1. **Thin Server Components + leaf `"use client"` islands**<br>2. **Monolithic `"use client"` views** (500–997L handling layout, state, and sub-views together) | 1. `src/components/sections/betting-sections.tsx`, `src/components/statistic/statistic-shell.tsx`, `src/components/promo/home-hero-block.tsx`<br>2. `bet-slip-panel.tsx` (997L), `match-dashboard-toolbar.tsx` (858L), `event-markets-drawer.tsx` (819L), `live-match-detail-view.tsx` (710L) | Next.js Server/Client boundary pattern (`docs/architecture-blueprint.md`) | **Standard: #1 (Server Components by default, small leaf `"use client"` islands).** Reduces client JS bundle size and simplifies testing/maintenance. |
| **Skeletons & Loading** | 1. **Route `loading.tsx` + `<Suspense>` with `animate-pulse` skeletons**<br>2. **Inline dot/wave indicators** (`SbLoadingDots`, `StreamLoadingWave`)<br>3. **Boolean `isLoading` prop** inside components | 1. `home-skeletons.tsx`, `live-home-skeleton.tsx`, `results-skeleton.tsx`, `statistic-skeleton.tsx`<br>2. `sb-button.tsx`, `live-match-detail-skeleton.tsx`, `inline-stream-player.tsx`, `right-rail-stream-widget.tsx`<br>3. `home-hero-block.tsx` (`isLoading?: boolean`) | Next.js App Router `loading.tsx` + React `Suspense` (and `.agents/rules/skeleton-loading-standard.md`) | **Standard: #1 (`loading.tsx` + `<Suspense>` with `animate-pulse` semantic-token skeletons) for async/route loading**, reserving #2 (`SbLoadingDots` / `StreamLoadingWave`) strictly for button pending states and video stream buffering. |
| **Modals & Overlays** | 1. **`SbModal`** (`createPortal` + `role="dialog"` + focus trap)<br>2. **`BottomSheet` / `SheetOverlay`** (mobile drawer)<br>3. **`SbPopoverCard` / `ToolbarDropdown`** (custom positioned `role="dialog"` / menus)<br>4. **Radix Tooltip** (`@radix-ui/react-tooltip`) | 1. `sb-modal.tsx` (`clear-bet-slip-dialog.tsx`, `event-markets-modals.tsx`)<br>2. `mobile-sheet.tsx` (`mobile-bottom-bar.tsx`, `mobile-edge-rail.tsx`, `mobile-header-actions.tsx`)<br>3. `sb-popover-card.tsx`, `toolbar-dropdown.tsx`<br>4. `src/components/a11y/sb-tooltip.tsx` | Custom portal primitives + Radix UI (`@radix-ui/react-tooltip` only) | **Standard: `SbModal` for desktop/centered dialogs and `BottomSheet` for mobile drawers**, unified on one shared focus-trap/Escape-handling hook (or Radix Dialog primitive) to avoid duplicated portal/accessibility logic. |
| **Forms** | 1. **Controlled `<form onSubmit>` with local `useState`**<br>2. **Standalone `<input>` / `<button>` controls without `<form>`** (bet slip stake/save-load, search filters) | 1. `src/components/registration/registration-widget.tsx`<br>2. `bet-slip-panel.tsx`, `bet-slip-save-load.tsx`, `statistic-sidebar.tsx`, `statistic-matches-view.tsx`, `results-toolbar.tsx` | Standard React controlled inputs | **Standard: Controlled `<form onSubmit>` for submission flows** (registration, bet slip placement/save-load) for native Enter-key submit & accessibility; plain controlled `<input type="search">` for instant client filtering. |
| **Styling** | 1. **Tailwind v4 `@theme` utilities + `cn()`** over `primitives.css` → `tokens.css`<br>2. **Inline `style={{ ... }}`** (19 TSX files for dynamic geometry/transforms)<br>3. **Global `html`/`body` viewport overflow lock** (`FIX-001`) requiring per-shell scroll containers | 1. All components + `src/app/globals.css`, `src/styles/primitives.css`, `src/styles/tokens.css`<br>2. `SmoothCollapse`, `SbModal`, `SbPopoverCard`, `SbScrollSelect`, `SbRollingDigit`, `RightRailStreamWidget`, etc.<br>3. `src/app/layout.tsx` (`lg:h-dvh lg:overflow-hidden`) | W3C DTCG / Carbon-style 2-layer token model (`docs/architecture-blueprint.md`, `USER-CORRECTIONS.md`) | **Standard: #1 (Tailwind v4 `@theme` utilities + `cn()`).** Keep inline `style={{ ... }}` strictly for runtime-computed values (collapse height, modal coordinates, progress widths). |
| **Folder Naming** | 1. **Domain-based feature folders** (`statistic/`, `results/`, `bet-slip/`, `registration/`, `sports-nav/`, `betting-panel/`)<br>2. **Legacy position-based file & symbol prefixes** (`left-sidebar-*`, `right-rail-*`) inside `layout/`<br>3. **Next.js route groups** `(betting)` / `(statistic)` under `[locale]` | 1. `src/components/statistic/`, `src/components/results/`, `src/components/layout/{shell,sports-nav,betting-panel,mobile}/`<br>2. `left-sidebar-shell.tsx`, `right-rail.tsx`, `useLeftSidebar`, `useRightRail` (preserved for `FIX-001`–`FIX-005` & Playwright selectors)<br>3. `src/app/[locale]/(betting)/`, `src/app/[locale]/(statistic)/` | Bulletproof React + Next.js official project structure (`docs/architecture-blueprint.md`, `FRONTEND-ENGINEERING-STANDARD.md` §1.4) | **Standard: #1 & #3 (Domain-based folders + `[locale]/(group)` routing).** New modules should use domain names only; legacy `left-sidebar-*` / `right-rail-*` symbol renames can happen incrementally when generalizing those primitives. |

---

## 11. Dependencies

### Packages Doing Overlapping Jobs

| Capability | Packages / Approaches in Repo | Actual Usage | Notes |
|---|---|---|---|
| **Carousels & Horizontal Steppers** | `swiper` (`^14.5.0`) vs custom `SbCarouselStepper` / `scrollBy` | `swiper` used in `4` files (`live-league-tiles-strip.tsx`, `live-match-cards-strip.tsx`, `game-cards-strip.tsx`, `hero-carousel.tsx`); custom steppers used in `statistic-sports-strip.tsx`, `express-day-panel.tsx`, `right-rail-favorite-bet-widget.tsx` | `swiper` is justified for touch-drag promo/card carousels; simple `<`/`>` pagers (`SbCarouselStepper`) avoid `swiper` bundle weight. |
| **Custom Scrollbars** | `@radix-ui/react-scroll-area` (`^1.4.3`) vs native CSS overflow (`overflow-y-auto`, `[scrollbar-gutter:stable]`, `[scrollbar-width:none]`) | `@radix-ui/react-scroll-area` wrapped only in `src/components/ui/sb-scroll-area.tsx` (12 consumers); `statistic-shell.tsx`, `statistic-sports-strip.tsx`, and `sb-scroll-select.tsx` use native CSS scrollbars | Custom scrollbars (`SbScrollArea`) vs native viewport scrollbars (`StatisticShell`, `SportbookShell` `<main>`) serve different containers; keeping `SbScrollArea` for inner panels is reasonable. |
| **Tooltips vs Popovers / Dialogs** | `@radix-ui/react-tooltip` (`^1.4.4`) vs custom portal DOM (`SbModal`, `SbPopoverCard`, `BottomSheet`, `ToolbarDropdown`) | `@radix-ui/react-tooltip` used only in `src/components/a11y/sb-tooltip.tsx`; modals/popovers/dropdowns are hand-rolled | Not duplicate packages, but mixed primitive strategy (Radix for tooltips, custom portals for dialogs/popovers). |

### Installed Packages — Unused Check

| Package | Section | Direct Code Imports | Status |
|---|---|---:|---|
| `@radix-ui/react-scroll-area` | `dependencies` | 1 (`sb-scroll-area.tsx`) | Used |
| `@radix-ui/react-tooltip` | `dependencies` | 1 (`sb-tooltip.tsx`) | Used |
| `@tabler/icons-react` | `dependencies` | 72 files | Used |
| `clsx` | `dependencies` | 1 (`src/lib/cn.ts`) | Used |
| `next` | `dependencies` | Core framework | Used |
| `react` / `react-dom` | `dependencies` | Core framework | Used |
| `react-day-picker` | `dependencies` | 1 (`sb-calendar.tsx`) | Used |
| `swiper` | `dependencies` | 4 component files | Used |
| `tailwind-merge` | `dependencies` | 1 (`src/lib/cn.ts`) | Used |
| `@playwright/test` | `devDependencies` | `playwright.config.ts`, `tests/*`, `scripts/*` | Used |
| `@tailwindcss/turbopack` | `devDependencies` | `next.config.ts` | Used |
| `eslint` / `eslint-config-next` | `devDependencies` | `eslint.config.mjs`, `npm run lint` | Used |
| `tailwindcss` | `devDependencies` | `src/app/globals.css`, `next.config.ts` | Used |
| `typescript` | `devDependencies` | `npm run typecheck`, `tsconfig.json` | Used |
| `@types/node`, `@types/react`, `@types/react-dom` | `devDependencies` | 0 explicit imports (ambient TypeScript type definitions for `tsc`) | Used by TypeScript compiler |

**Result:** `0` unused runtime `dependencies` and `0` unused `devDependencies` found.
