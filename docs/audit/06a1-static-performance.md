# Step 06A.1 — Static Performance and Asset Audit

| Field | Value |
|---|---|
| Date | 2026-12-20 |
| Mode | Read-only static audit (no build, no browser, no Lighthouse, no tests) |
| Deliverable | This file only |
| Prior audits reused by reference | `01`–`05` (ARCH / DS / LAY / DATA IDs; not re-explained) |
| Evidence-rule classes | CONFIRMED INEFFICIENCY · POTENTIAL PERFORMANCE RISK · MEASUREMENT REQUIRED · SUITABLE IMPLEMENTATION · OPTIONAL IMPROVEMENT · INSUFFICIENT EVIDENCE |

Nothing below states a bundle size, transfer size, timing, Lighthouse score, Core Web Vital or percentage saving. Where only a source-file byte count is available it is labelled **source bytes** and is never a proxy for browser transfer size.

---

## 1. Executive summary

Static review found **no blocking performance defect**, one **confirmed configuration mismatch** (the `priority` hero image is not part of the initial render), and a small set of **measurement-required** risks concentrated in scroll listeners, the bet-slip context fan-out, layout-affecting animations and the volume of data/catalog serialized to the client.

| Theme | Headline (static evidence only) | Finding |
|---|---|---|
| Hero image | `priority` is set on the Serie A WebP, but carousel index `0` is a gradient slide (`hero-no-risk`, no `imageSrc`); the WebP slide is index `1` and mounts only after the 8 s timer or a click. No preload hint is emitted at initial render, so the LCP candidate at load is **not** this image. | PERF-001 |
| Runtime assets | 48 files / 116,323 B; one WebP is 63.5 % of bytes; 0 referenced-but-missing; 25 files (14,375 B) have no literal reference. Unreferenced files cost nothing at runtime. | PERF-002, PERF-003 |
| Image components | 16×16 crest WebPs go through `next/image` (optimizer path) while sport icons use native `<img>`; SVG `next/image` sources are served as-is by Next. | PERF-004, PERF-005 |
| Client data | `sports-menu.json` (52,582 source B / 30,503 B compact) flows as a prop into a Client Component; `en.json` (26,597 source B) is imported by `src/lib/i18n.ts`, which 57 modules import (49 of them Client Components). | PERF-006, PERF-007 |
| Scroll listeners | `ChampionshipGroup` registers an always-on `window` scroll listener per group (layout reads each event). Betting-panel collapsed edge registers a capture-phase scroll listener. | PERF-008, PERF-009 |
| Bet slip / odds | Context value changes on every selection change; every `OddsCell` consumes it. Static fan-out risk, unmeasured. | PERF-010, PERF-011 |
| Animations | Slip row keyframes animate `grid-template-rows`; `SmoothCollapse` transitions `grid-template-rows`; panel uses `transition-[max-height]` and card `transition-all`. No `backdrop-filter`/blur found. Global reduced-motion override present. | PERF-013, PERF-014 |
| Lazy-load candidates | `EventMarketsDrawer` (721 lines, conditionally mounted) and `react-day-picker` (portal-only) are statically imported. | PERF-012 |
| Fonts / config | Roboto 400/500/700 latin, `display: swap` is a suitable config; `font-semibold`/`font-extrabold` rely on nearest-weight matching. `cacheComponents`/`partialPrefetching` effect is unverifiable statically. | PERF-015, PERF-017 |

Runtime measurement backlog for Step 06A.2 is in §11. Nothing was executed.

---

## 2. Git baseline and concurrent changes

| Item | Value |
|---|---|
| Commit (HEAD) | `54a1ae5c29f297732640e9c3afb5eefd082329d8` (`54a1ae5` — "feat: add clear bet slip confirmation modal and update bet slip styling") |
| Branch | `main` (tracking `origin/main`) |
| Commits since `54a1ae5` | none — HEAD **is** `54a1ae5`; all differences below are working-tree only |

### Working tree at audit time

| Path | State | Origin |
|---|---|---|
| `src/components/bet-slip/bet-slip-panel.tsx` | modified (+42 / −7) | User P8.34 |
| `src/components/bet-slip/baseline-odds-panel.tsx` | untracked (new) | User P8.34 |
| `src/messages/en.json` | modified (+5 keys) | User P8.34 |
| `src/app/globals.css` | modified (+25: `--shadow-bet-slip-popover` theme line, `sb-popover-enter/exit` keyframes) — **appeared during this audit** | User P8.34 (concurrent) |
| `src/styles/tokens.css` | modified (+1: `--shadow-bet-slip-popover`) — **appeared during this audit** | User P8.34 (concurrent) |
| `references/user-intake/manifest.json` | modified | User P8.34 |
| `references/user-intake/p8-34-*.png` (11) | untracked | User P8.34 |
| `docs/` | untracked | Audit reports 01–06A.1 (this audit) |

All modified/untracked **application** files are the user's concurrent P8.34 work. This audit did not touch them.

### Committed vs working-tree behavior relevant to performance

| Aspect | Committed (`54a1ae5`) | Working tree (P8.34) | Perf relevance |
|---|---|---|---|
| New local state in `BetSlipPanel` | — | `baselineOpen`, `baselineOdds`, `cancelOnScoreChange` (`bet-slip-panel.tsx:100–102`) | Three more `useState` on a component that already holds 15 `useState` calls (working tree); every setter re-renders the whole 838-line panel. |
| Render-phase state reset | selection-diff reset only (`:120–134`) | adds `if (selections.length === 0 && baselineOpen) setBaselineOpen(false)` (`:160–162`) | Extra render-phase `setState`; React-sanctioned, only fires when the condition holds. |
| `BaselineOddsPanel` | absent | new client component; `window` `keydown` listener (`baseline-odds-panel.tsx:59`) + CSS mask `icon-times.svg` (`:28–29`) | Listener only while mounted/open; one more mask-image fetch site (see PERF-016). |
| Message catalog | 26,597 source B (working tree) | +5 keys | Negligible. |
| Popover motion | no `sb-popover-*` keyframes | `sb-popover-enter/exit` (opacity + `translateY`) in `globals.css:189–212` | Compositor-friendly properties; suitable. |

CSS facts in §8 were taken from the working tree as of the final re-check (the two CSS edits above landed while this audit was running; `git status` was re-run before finishing).

Line numbers below refer to the **working tree**. The git-diff of `bet-slip-panel.tsx` was confirmed as +42/−7, so committed line numbers differ by at most ~35 lines for that file only.

---

## 3. Client JavaScript architecture

Reuse: Step 02 §6 client-boundary inventory, ARCH-002, ARCH-003, ARCH-020. Facts re-counted for this audit: **101** `.ts/.tsx` files under `src/` (11,529 lines), **65** declare `"use client"`. A `"use client"` directive alone is **not** treated as a cost; descendants of a client parent are not independent entry points.

### 3.1 Significant client entry points / graphs (by source size, static)

| File | Lines | Source B | Why it matters |
|---|---|---|---|
| `components/bet-slip/bet-slip-panel.tsx` | 838 | 42,486 | Largest client module; many states, timers, tooltips (11 `SbTooltip` sites). |
| `components/dashboard/event-markets-drawer.tsx` | 721 | 24,365 | Conditionally mounted but statically imported (PERF-012). |
| `components/layout/left-sidebar-sports-menu-header.tsx` | 545 | 20,399 | Statically imports `SbCalendar` → `react-day-picker`. |
| `components/dashboard/championship-group.tsx` | 384 | 14,005 | Per-group scroll listener (PERF-008). |
| `components/dashboard/event-row.tsx` | 306 | 13,291 | Imports the markets drawer. |
| `components/ui/sb-scroll-select.tsx` | 470 | 13,193 | Listeners only while open (suitable). |

Source bytes only; no bundle sizes are claimed (no build evidence — see §11).

### 3.2 Static JSON and server→client data boundaries

| Data | Source bytes | Path to client | Note |
|---|---|---|---|
| `sports-menu.json` | 52,582 pretty / 30,503 compact; 88 nodes with `id`+`labelKey`; sections `railShortcuts`(9) `top`(5) `categoriesAz`(5) `play1x`(5) `additionalSections`(4) | `getHomePageData` → `SportbookShell` → `menu={sportsMenu}` to `"use client"` `SportsSidebar` / `LeftSidebarSportsTree` / `LeftSidebarCollapsedRail`; `railShortcuts` to `MobileIconRail` | Props to Client Components are serialized into the RSC payload. Pretty-print whitespace is irrelevant to the bundled/serialized form. Wire size **UNVERIFIED**. |
| `src/messages/en.json` | 26,597 | `src/lib/i18n.ts` imports it and builds a flattened catalog at module load; `t()` is imported by Client Components (e.g. `odds-cell.tsx`, `hero-carousel.tsx`) | Whole catalog is reachable from client chunks, once per bundle. |
| `sports-menu-live-meta.json` / `registration-currencies.json` / `registration-countries.json` | 44 / 188 / 1,124 | Direct imports in four client modules (ARCH-002) | Negligible size; performance impact **none material**. |
| `dashboard-feed.json` | 15,737 | Server repository → props (9 championships, 12 events, 69 nodes with `odds`) | Small at mock scale. |
| Other feeds | 17–2,489 each | repositories → shell props | Small. |

Duplicate data: the home feed set is also loaded by `/en/live/[matchId]` (ARCH-003) — double-loading is a **route-level** inefficiency, measured effect UNVERIFIED.

### 3.3 Code-splitting / lazy-loading candidates (static)

| Candidate | Evidence | Status |
|---|---|---|
| `EventMarketsDrawer` | Statically imported by `event-row.tsx:21`; mounted only when `showAllMarkets` (`:235–237`) or sub-game expanded (`:298`). Contains `CORE_MARKETS`/`QUICK_EVENTS_MARKETS`/`STATS_MARKETS` constants (DATA-004). | OPTIONAL IMPROVEMENT, needs build evidence (PERF-012) |
| `SbCalendar` / `react-day-picker` | Static import `left-sidebar-sports-menu-header.tsx:15`; rendered only inside a portal when `activeField` is set (`:447–460`). | OPTIONAL IMPROVEMENT (PERF-012) |
| `BaselineOddsPanel`, `ClearBetSlipDialog` | Conditional panels in the bet slip. | Small; no recommendation without chunk evidence |
| `next/dynamic` / `React.lazy` | **None** in `src/` | Fact |

---

## 4. React rendering analysis

Reuse: ARCH-008 (collapse sync), ARCH-009, ARCH-012, ARCH-013. Static risks are separated from measured bottlenecks; **no measurements exist yet**.

| Area | Static observation | Verdict |
|---|---|---|
| `BetSlipProvider` | `value` is `useMemo`-ed and callbacks are `useCallback` (`bet-slip-provider.tsx:87–113`). `saveSlipToStorage` depends on `selections`, so the value identity changes on every selection change regardless. `totalOdds` is memoized. | SUITABLE; consumer fan-out in PERF-010 |
| `OddsCell` | Calls `useBetSlip()` and `selections.some(...)` per cell (`odds-cell.tsx:30,35`); wraps each cell in an `SbTooltip` (Radix `Tooltip.Root`). 69 odds nodes in mock feed. | PERF-010 / PERF-011, MEASUREMENT REQUIRED |
| `BetSlipPanel` | 15 `useState` (12 committed + 3 P8.34 baseline states — committed count inferred from the +3 diff); render-phase derived-state pattern (`:120–134`) is the documented React pattern; 320 ms timeout with cleanup (`:137–143`); `toFixed` math in render (`:149`). | SUITABLE; scale concern only |
| Dashboard lists | `BettingDashboard` sorts championships (`betting-dashboard.tsx:25`) and `ChampionshipGroup` sorts events (`championship-group.tsx:206`) only when pins exist; N = 9 / 12 at mock scale. `FilteredBettingDashboard` uses `useMemo`. | SUITABLE; no `memo`/virtualization justified |
| Keys | Mapped lists use stable ids (`championship`/`event`/`sub.id`/hero `id`). | SUITABLE |
| Sports menu tree | 88 nodes, client component; per-row `SbTooltip` (`left-sidebar-sports-tree.tsx:140`). | MEASUREMENT REQUIRED for DOM/Fiber count |
| Markets drawer | `filterGroups` copies/filters/sorts per render (`:414–431`); drawer state seeded via **four** `readPersistedDrawerState()` calls (`:362–372`, each reads `localStorage`) and a mount-time `localStorage.setItem` effect (`:375–386`). Drawer is conditional. | POTENTIAL, low (PERF-012) |
| Carousels | `HeroCarousel` 8 s `setInterval` (skipped under reduced motion), re-renders only the carousel. Top-games carousel stepper is local state. | SUITABLE |
| Sidebar collapse | State → DOM-attribute sync via effects (ARCH-008); `useLgAutoCollapse` matchMedia (1024–1279). | MEASUREMENT REQUIRED (sync cost, layout) |
| Registration | Local field state; static country/currency JSON imports. | SUITABLE |

### 4.1 Effects, timers, listeners, observers

| Location | Mechanism | Active when | Layout read? | Cleanup | Verdict |
|---|---|---|---|---|---|
| `championship-group.tsx:136–145` | `window` `scroll` (passive) + `resize` | **Always, once per group** | `getComputedStyle` + `getBoundingClientRect` per event, `setIsStuck` (bails out if unchanged) | yes | PERF-008 |
| `championship-group.tsx:147–176` | `mousedown`/`keydown`/`scroll`(capture)/`resize` | only while a market dropdown is open | no | yes | SUITABLE |
| `betting-panel-collapsed-edge.tsx:50–57` | `resize` + `scroll` (**capture**) | while the collapsed edge is rendered (`betting-panel.tsx:102`) | `getBoundingClientRect` + `setSlipTopPx` | yes | PERF-009 |
| `left-sidebar-sports-menu-header.tsx:154–212,214–242` | `resize`/`scroll`(capture), `pointerdown`/`keydown` | only while `open` | `getBoundingClientRect` | yes | SUITABLE |
| `sb-scroll-select.tsx:229–265` | `resize`/`scroll`, scroll parents, `mousedown` | only while open | via `measureListPanel` | yes | SUITABLE |
| `site-chrome.tsx:26–27` | `ResizeObserver` → `--site-header-actual-height` | always | observer-driven | yes | SUITABLE (var feeds sticky sidebar `max-height`, `tokens.css:160`) |
| `use-lg-auto-collapse.ts:12–19` | `matchMedia` change | always | no | yes | SUITABLE |
| `hero-carousel.tsx:27–34` | `setInterval` 8 s | when `count > 1` and not reduced-motion | no | yes | SUITABLE |
| `bet-slip-panel.tsx:137–143` | `setTimeout` 320 ms | when a row is leaving | no | yes | SUITABLE |
| `baseline-odds-panel.tsx:59`, `clear-bet-slip-dialog.tsx:60`, `mobile-sheet.tsx:20,80` | `window` `keydown` | while mounted/open | no | yes | SUITABLE |

---

## 5. Runtime asset inventory

Method: Node `fs` over `public/` only (reference screenshots under `references/` and `docs/` are **excluded**). SHA-256 used for duplicates. WebP dimensions read from RIFF headers. Source bytes ≠ browser transfer.

### 5.1 Totals

| Metric | Value |
|---|---|
| Runtime files | **48** |
| Total source bytes | **116,323** |
| Raster | 5 WebP (77,320 B = 66.5 %) |
| Vector | 43 SVG (39,003 B = 33.5 %) |
| PNG / JPEG / AVIF / GIF | **0** |
| `src/app/favicon.ico` (app dir, not `public/`) | 15,086 B |

| Folder | Files | Source B |
|---|---|---|
| `assets/promo` | 1 | 73,832 |
| `assets/ui` | 31 | 23,207 |
| `assets/sidebar/play` | 10 | 14,609 |
| `assets/teams` | 4 | 3,488 |
| `assets/ui/flags` | 2 | 1,187 |

### 5.2 Largest 20 runtime assets

| # | Source B | Path |
|---|---|---|
| 1 | 73,832 | `assets/promo/hero-serie-a-1440x248.webp` |
| 2 | 6,064 | `assets/sidebar/play/sports-320.svg` |
| 3 | 3,447 | `assets/ui/phone-qr-illustration.svg` |
| 4 | 3,006 | `assets/ui/qr-android.svg` |
| 5 | 1,502 | `assets/sidebar/play/sports-243.svg` |
| 6 | 1,162 | `assets/sidebar/play/sports-313.svg` |
| 7 | 1,083 | `assets/sidebar/play/sports-327.svg` |
| 8 | 1,020 | `assets/sidebar/play/sports-310.svg` |
| 9 | 1,001 | `assets/sidebar/play/sports-210.svg` |
| 10 | 933 | `assets/sidebar/play/sports-236.svg` |
| 11 | 903 | `assets/ui/award-top-games.svg` |
| 12 | 886 | `assets/teams/team-eng-16.webp` |
| 13 | 886 | `assets/teams/team-ger-16.webp` |
| 14 | 880 | `assets/teams/team-sunderland-16.webp` |
| 15 | 872 | `assets/ui/logo-android.svg` |
| 16 | 836 | `assets/teams/team-milan-16.webp` |
| 17 | 802 | `assets/ui/match-icon-globe.svg` |
| 18 | 778 | `assets/ui/icon-settings.svg` |
| 19 | 774 | `assets/ui/match-icon-stats.svg` |
| 20 | 756 | `assets/ui/match-icon-tour-table.svg` |

The top asset is **63.5 %** of all runtime source bytes; assets 2–20 are ≤ 6,064 B each.

### 5.3 Dimensions

| File | Encoding | Source px | Intended display (static) |
|---|---|---|---|
| `hero-serie-a-1440x248.webp` | VP8 (lossy), no alpha flag | 1440 × 248 | Hero container `h-hero` (248 px tall; ≈1254 px wide at ≥ lg per `sizes`) |
| `team-eng-16`, `team-ger-16`, `team-sunderland-16`, `team-milan-16` | VP8X | 16 × 16 each | rendered 14 px (`team-flag-icon.tsx:15–16`) and 16 px (`express-day-panel.tsx:93–94,106–107`) |

Hero source height equals the container height, so no vertical downscale is implied; the source is **not** oversized relative to its container (width 1440 vs ≈1254 px displayed, cropped via `object-cover`). Crests are 16 px sources shown at 14–16 px: sharp at DPR 1, **below native pixel density at DPR ≥ 2** (fidelity, not size, concern; UNVERIFIED visually).

### 5.4 Duplicates, SVG complexity, embedded raster

| Check | Result |
|---|---|
| Duplicate content (SHA-256) | **1 pair**: `ui/icon-coupon-champ.svg` ≡ `ui/match-icon-champ.svg` (678 B each) — both unreferenced |
| SVGs with `<image>` or base64 | **0** |
| SVGs > 1,500 B | `sports-320.svg` 6,064 B (4 `<path>`), `phone-qr-illustration.svg` 3,447 B (6 paths), `qr-android.svg` 3,006 B (1 path), `sports-243.svg` 1,502 B (1 path) — vector path data only |

### 5.5 Referenced vs unreferenced (literal-path scan)

Scan scope: all `src/**/*.{ts,tsx,json,css,mjs}` for `/assets/*.{svg,webp,png,jpg,avif,gif}` strings; text files outside `node_modules`, `.next`, `.git`, `public`, `references`, `docs` searched by basename for the unreferenced set.

| Result | Count |
|---|---|
| Distinct referenced asset paths | 23 |
| Referenced but **missing** on disk | **0** |
| Runtime files with **no literal reference** | **25** (all SVG, 14,375 B = 12.4 % of runtime bytes) |
| Dynamic path construction found (`/assets/${…}`) | none; sport icons use a literal `PLAY_SPORT_SRC` map |

Unreferenced: `award-top-games`, `chevron-double-left/right`, `express-angle-left/right`, `express-times`, `icon-close-xs`, `icon-coupon-champ`, `icon-fast-reg`, `icon-phone-reg`, `logo-android`, `logo-apple`, `match-icon-{champ,coef-graph,favorite,field-zone,globe,pin,stats,stream,tour-table}`, `nav-angle`, `star`, `thumbs-up`, `trophy-champ`. Only `AGENTS.md` / rule files mention `icon-coupon-champ`, `star`, `thumbs-up` as documentation text.

Files in `public/` that are never requested add **zero** bytes to page loads; this is repository hygiene, not runtime cost. Several may be intentionally staged for P8 work.

---

## 6. Image optimization assessment

### 6.1 Implementation inventory

| Mechanism | Sites | Detail |
|---|---|---|
| `next/image` — hero | `hero-banner.tsx:31–38` | `fill`, `priority`, `sizes="(min-width: 1024px) 1254px, 100vw"`, `alt=""`; container height reserved by `h-hero` (no CLS from height) |
| `next/image` — crests | `team-flag-icon.tsx:12–19` (14×14), `express-day-panel.tsx:90,103` (16×16) | raster WebP via default loader |
| `next/image` — flags/QR/other | `sb-scroll-select.tsx:106` (20×20), `registration-phone-mega-field.tsx:48`, `mobile-app-widget.tsx:98,106` (96×118, 52×52) | SVG sources |
| Native `<img>` | `sidebar-sport-icon.tsx:44,67` | 10 sport SVGs + `flag-in.svg`; no `width`/`height` attributes — size comes from `className` (default `h-5 w-5`), so space is reserved by CSS |
| CSS `mask-image` | `bet-slip-panel.tsx:77–78` (`icon-settings.svg`), `baseline-odds-panel.tsx:28–29`, `clear-bet-slip-dialog.tsx:23–24` (`icon-times.svg`) | inline style `url(/assets/ui/…)` |
| Inline gradients | `hero-banner.tsx:7–10`, `game-cards-strip.tsx` | no image fetch |
| Icon components | `@tabler/icons-react` in 35 files | inline SVG React components |
| `images` config in `next.config.ts` | **absent** — defaults (formats, `minimumCacheTTL`, `deviceSizes`) apply | Fact |
| `quality` prop | none set (default) | Fact |
| `loading` attribute | none set | Fact |

`next/image` for `.svg` sources: confirmed in installed Next (`node_modules/next/dist/shared/lib/get-img-props.js:247`) — with the default loader and `dangerouslyAllowSVG` unset, `.svg` sources are served as-is (unoptimized). So the SVG `Image` usages do not go through `/_next/image`; the raster crests and hero **do**.

### 6.2 LCP candidates (static)

| Candidate | Evidence | Status |
|---|---|---|
| Hero Serie A WebP | `heroes[1]` in `home-hero.json`; `HeroCarousel` starts at `index` `0` (`hero-carousel.tsx:22`) and renders only `heroes[index]` (`:38`). Slide 0 = `hero-no-risk`, `variant: "brand"`, **no `imageSrc`** → gradient + `<h2>`. | **Not rendered at load** → PERF-001 |
| Hero slide-0 `<h2>` text | gradient background (`HERO_GRADIENTS.brand`) + text, no network image | Probable text/box LCP — **UNVERIFIED** (needs runtime LCP) |
| Left-sidebar / betting-panel content | no large images | INSUFFICIENT EVIDENCE |

### 6.3 Assessment

- No blind conversion is recommended: 43 SVGs are legitimate vectors with no embedded raster; the only large file is already lossy WebP.
- Quality/size trade-offs of the hero WebP cannot be judged without a visual-fidelity review (P8 reference lock) and runtime transfer data → MEASUREMENT REQUIRED.
- Alt text: all decorative images use `alt=""` with `aria-hidden` or an accessible wrapper (`team-flag-icon.tsx` wraps with `role="img"` + `aria-label`); hero a11y text is provided via `sr-only` paragraph (`hero-banner.tsx:39–42`). SUITABLE.

---

## 7. Font optimization

| Item | Static evidence | Status |
|---|---|---|
| Loader | `next/font/google` `Roboto` in `src/app/layout.tsx:5–10` — self-hosted by Next at build time | SUITABLE |
| Subsets | `["latin"]` only | SUITABLE (no Cyrillic/other locales in `en` catalog) |
| Weights | `["400","500","700"]` (three static files per loaded subset) | SUITABLE |
| `display` | `swap` | SUITABLE (FOUT instead of invisible text) |
| Application | `variable: "--font-roboto"` on `<html>`; `--font-family-base: var(--font-roboto), "Roboto", sans-serif` (`tokens.css:118`); `body` uses it (`globals.css:273–274`) | SUITABLE; `next/font` fallback metrics are expected in the variable value — UNVERIFIED at runtime |
| Weight utilities in TSX | `font-semibold` ×39, `font-medium` ×39, `font-normal` ×22, `font-bold` ×13, `font-extrabold` ×2 | 600 and 800 are **not loaded**; browsers resolve to the nearest loaded face (700 for 600/800). No extra request, but rendered weights may differ from the intended design (visual, not perf) |
| Unused weights | none loaded that are unused (400/500/700 are all referenced) | SUITABLE |
| Duplicate font requests | cannot be determined statically | MEASUREMENT REQUIRED |
| Layout shift on swap | text metrics depend on fallback adjustment; headers/rows use fixed heights (`h-control`, `h-odds-cell`) which limits shift | POTENTIAL, LOW — measure CLS |

Configuration is judged, **network behavior is not** (number of font files, preload hints, transfer size → §11).

---

## 8. CSS and animation performance

Reuse: Step 03 (tokens) is **not** repeated. Only meaningful performance items below.

| Item | Location | Property animated / cost | Status |
|---|---|---|---|
| Slip row enter/exit | `globals.css:213–232` (`sb-slip-row-enter/exit`) applied in `bet-slip-panel.tsx:268–269` | **`grid-template-rows`** 0fr↔1fr, 320 ms — triggers layout every frame on a betting-panel subtree | PERF-013 |
| Slip card enter/exit | `globals.css:233–271` (`sb-slip-card-enter/exit`), `bet-slip-panel.tsx:282–283` | `opacity`/`transform` (compositor-friendly) **plus `box-shadow` inset** (paint) | PERF-013 (low) |
| Slip card `transition-all` | `bet-slip-panel.tsx:280` | transitions every changed property incl. layout ones | PERF-013 |
| Panel `transition-[max-height]` | `bet-slip-panel.tsx:177` | layout-affecting 200 ms transition when `max-h` is applied (`selections.length > 0`) | PERF-013 |
| `SmoothCollapse` | `components/ui/smooth-collapse.tsx:26` | `transition-[grid-template-rows,opacity]` 300 ms | PERF-013 |
| Popover keyframes (working tree only) | `sb-popover-enter/exit`, `globals.css:189–212` | `opacity` + `transform` | SUITABLE |
| Loading dots | `sb-loading-dot-wave` | `transform` + `opacity` | SUITABLE |
| Skeletons | `animate-pulse motion-reduce:animate-none` (`betting-panel-skeleton.tsx:7`, `left-sidebar-skeleton.tsx:7`) | opacity | SUITABLE |
| Reduced motion | `globals.css` global `@media (prefers-reduced-motion: reduce)` forcing `animation-duration/transition-duration: 0.01ms !important` (`globals.css:308–315`) | disables all motion | SUITABLE (blunt but effective) |
| `backdrop-filter` / `blur-*` | **none** found in `src/` | — | SUITABLE |
| Box-shadows | static on cards/tooltips (`left-sidebar-deck.tsx:68`, `sports-sidebar.tsx:109`, `betting-panel-collapsed-edge.tsx:139,183`); sticky champ header shadow toggled by `isStuck` (`championship-group.tsx:225`) | paint cost only; static | SUITABLE, MEASUREMENT REQUIRED only if paint profiling flags it |
| Gradients | hero slide gradients + `after:` brand sheen (`hero-banner.tsx`), `game-cards-strip.tsx` | single large painted surface (248 px band) | SUITABLE |
| CSS size | `globals.css` 10,901 B / 318 lines; `tokens.css` 8,913 B; `primitives.css` 3,366 B. `reference-palette.css` (53,701 B) is **not imported** (`globals.css:2` is commented out) | Tailwind v4 generates utilities on demand; compiled CSS size **UNVERIFIED** | SUITABLE; measure in §11 |
| Runtime style recalculation | `SiteChrome` ResizeObserver writes `--site-header-actual-height`; `--sidebar-max-height` and `--sticky-sidebar-top` depend on it | recalcs only when header height changes | SUITABLE |

---

## 9. Dependency and bundle risks

Source of truth: `package.json`. Disk size of `node_modules` is **not** used as a proxy. No bundle composition evidence exists (no build run).

| Dependency | Use (static) | Import pattern | Assessment |
|---|---|---|---|
| `@radix-ui/react-tooltip` ^1.4.4 | `SbTooltip` wrapper (`a11y/sb-tooltip.tsx`); one `Tooltip.Provider` in `sportbook-shell.tsx:58`; **53** `<SbTooltip` call sites across 26 files | namespace import | SUITABLE library; per-instance `Tooltip.Root` + portal on open → PERF-011 |
| `@radix-ui/react-scroll-area` ^1.4.3 | `SbScrollArea` rails | named | SUITABLE |
| `@tabler/icons-react` ^3.58.0 | 35 files, named imports | named | `@tabler/icons-react` is in Next's default `optimizePackageImports` list (`node_modules/next/dist/server/config.js:1085`) → tree-shaking handled by framework; effective result UNVERIFIED without build |
| `react-day-picker` ^10.0.3 | `SbCalendar` (`ui/sb-calendar.tsx:4`), portal-only usage | static import in header | lazy candidate (PERF-012). Note: `sb-calendar.tsx:15` comment says "v9" while `package.json` is v10 (documentation drift, not perf) |
| `clsx` ^2.1.1, `tailwind-merge` ^3.7.3 | `cn()` (`src/lib/cn.ts`) used app-wide in client components | named | `tailwind-merge` runs at render for every `cn()` call that merges; cost is per-render string work — MEASUREMENT REQUIRED only if profiling shows `twMerge` hot; **no removal recommended** |
| Carousel library | **none** — hand-written `HeroCarousel`, `SbCarouselStepper` | — | SUITABLE (no dependency cost) |
| Other client deps | none (`next`, `react`, `react-dom` aside) | — | — |

No package replacement or removal is recommended: there is no bundle evidence.

---

## 10. Rendering and caching configuration

Reuse: ARCH-003, ARCH-013, ARCH-020 — not re-explained.

| Setting / behavior | Evidence | Status |
|---|---|---|
| `cacheComponents: true`, `partialPrefetching: true` | `next.config.ts` | Present; **runtime effect INSUFFICIENT EVIDENCE** — no `"use cache"` directives in `src/` (ARCH-020), data is local JSON read per request |
| Route data loading | both `/` and `/en/live/[matchId]` call `getHomePageData("en")` (10 repositories via `Promise.all`); live route uses home feeds only for shell chrome (ARCH-003) and wraps content in `<Suspense fallback={null}>` (`[matchId]/page.tsx:59–61`; ARCH-013) | Static duplicate-load; cost UNVERIFIED (local JSON → likely small) |
| `next/link` | present in 7 modules (deck cards, toolbar, collapsed rail, favorite-bet widget, live detail) | prefetch behavior under `partialPrefetching` — MEASUREMENT REQUIRED |
| `images` config | absent → defaults | Fact; see §6 |
| `experimental.optimizePackageImports` | not set; Tabler covered by default list | SUITABLE |
| Server/client boundaries | server `SportbookShell` composes client providers; props carry sports-menu/feed data | see PERF-006 |
| Stale build output | a `.next/` directory exists on disk | **Not inspected or relied upon** — the `.next` contents may not match HEAD/working tree; fresh build evidence belongs to Step 06A.2 |

---

## 11. Runtime measurement backlog (Step 06A.2 — **not executed**)

Constraints for 06A.2: production build (`next build`) + `next start`; Chromium at 1920×1080 DPR 1 (reference) and 390×844 DPR 2 (mobile); cold cache and warm cache runs; no CPU/network throttle values are assumed here.

| # | Scenario | Page / interaction | Method | Resolves |
|---|---|---|---|---|
| M1 | Production build output | `npm run build` (ask-before-build lock applies) | Read Next route table + per-route JS sizes from build output | PERF-006/007/012/018 |
| M2 | Initial JavaScript transfer | `/` first load | Network panel / CDP `Network.loadingFinished` summed by `.js`, split compressed vs decoded | PERF-006/007/012 |
| M3 | Route-specific resources | `/` vs `/en/live/{id}` | Compare request lists and RSC payload sizes between routes | PERF-006, PERF-017 |
| M4 | Network request inventory | `/` cold load | CDP Network log: count by type, fonts, images, `/_next/image` | PERF-004/005/015/016 |
| M5 | Image transfer vs source | hero slide 0 and slide 1; crests | Compare `encodedDataLength` vs §5 source bytes; check chosen `srcset` width | PERF-001/002/004 |
| M6 | Rendered image dimensions | hero, crests, sport icons | `getBoundingClientRect` + `currentSrc`, `naturalWidth` vs rendered size (DPR 1 and 2) | PERF-002/004 |
| M7 | LCP | `/` desktop + mobile | `PerformanceObserver('largest-contentful-paint')`, identify element/URL; repeat with carousel at index 0 | PERF-001 |
| M8 | CLS | `/` load + 10 s idle (covers 8 s hero advance) | `layout-shift` entries incl. font swap and slide switch | PERF-001/015 |
| M9 | Interaction latency | add/remove odds, open drawer, collapse sidebars | Event Timing API (INP-style) + Performance trace | PERF-010/011/019 |
| M10 | Long tasks | load, scroll, bet-slip updates | `PerformanceObserver('longtask')`, trace main thread | PERF-008/009/010 |
| M11 | React rendering hotspots | add 1/5/10 selections; collapse; slip row exit | React Profiler (dev build) commit counts + `why-did-you-render`-style inspection, **dev only** | PERF-010/011 |
| M12 | DOM element count | `/`, with markets drawer open, sidebar expanded | `document.querySelectorAll('*').length`, Fiber/Tooltip.Root count, per scenario | PERF-011/020 |
| M13 | Route transitions | `/` → `/en/live/{id}` → back | Trace soft-nav duration, RSC fetch, prefetch requests | PERF-017 |
| M14 | Sidebar collapse | left and right collapse/expand @ ≥1280 and 1024–1279 | Trace layout/style recalcs, check grid-sync effect re-layout (ARCH-008) | PERF-019 |
| M15 | Long list scroll | `/` scroll full dashboard with devtools Performance | Frames/long tasks; count `scroll` handler invocations and `getBoundingClientRect` calls (`championship-group.tsx:136–145`) | PERF-008/009 |
| M16 | Bet slip updates | 1 → 10 selections; remove; clear; open baseline/settings | Trace animation (`grid-template-rows`) frame cost; commit count of `BetSlipPanel` | PERF-010/013 |
| M17 | Fonts | cold `/` | Network: woff2 count/size/preload; `document.fonts` loaded faces; swap timing | PERF-015 |
| M18 | Compiled CSS | production build | Size of emitted CSS chunk(s) | §8 |

Not executed in 06A.1.

---

## 12. Consolidated performance findings

Format: **Class** · locations · current implementation · evidence · impact · recommended action · required measurement · specialist · regression risk. "Impact" is qualitative only.

### PERF-001 — `priority` hero image is not in the initial render — **CONFIRMED INEFFICIENCY**

- **Location:** `src/components/promo/hero-banner.tsx:31–38`; `src/components/promo/hero-carousel.tsx:22,38`; `src/data/en/home-hero.json` (`heroes[0]` has no `imageSrc`, `heroes[1].imageSrc` = Serie A WebP).
- **Current implementation:** `HeroCarousel` starts at `index = 0` and renders only `heroes[index]`. `priority` is set on the WebP slide, which is `heroes[1]`.
- **Evidence:** static (data + component). `next/image` `priority` emits a preload only when the component renders; slide 1 mounts only after the 8 s interval (`hero-carousel.tsx:27–34`, skipped under reduced motion) or a nav/dot click.
- **Impact:** no preload for the 73,832 B WebP; first display of slide 1 requires a fetch at slide-change time (possible blank/late paint) — **unmeasured**. `priority` currently has no initial-render effect, and the initial LCP element is probably the slide-0 text/gradient (UNVERIFIED).
- **Recommended action:** decide intended initial slide with the user (P8 reference may require slide order), then either put the image slide first or remove `priority` and preload/prefetch the slide-1 asset at an appropriate moment. Do not change slide order without reference confirmation.
- **Measurement:** M5, M7, M8.
- **Specialist:** Next.js performance + P8 visual owner.
- **Regression risk:** medium (visual order locked to reference; carousel tests).

### PERF-002 — One WebP is 63.5 % of runtime source bytes — **MEASUREMENT REQUIRED**

- `public/assets/promo/hero-serie-a-1440x248.webp` 73,832 B, 1440×248, lossy VP8. Displayed ≈1254×248 (`sizes` at ≥ lg) with `object-cover`; not oversized vertically. Optimizer re-encode, chosen `srcset` width and whether the optimizer upscales beyond 1440 are **UNVERIFIED**. Source quality vs reference fidelity cannot be judged statically.
- **Action:** none until M5/M6. **No** blind recompression. **Specialist:** image optimization. **Risk:** high if re-encoded (reference fidelity, P8).

### PERF-003 — 25 runtime SVGs have no literal reference — **OPTIONAL IMPROVEMENT** (hygiene)

- §5.5. 14,375 B, 12.4 % of runtime bytes, one byte-identical pair (`icon-coupon-champ` ≡ `match-icon-champ`). No dynamic path construction found.
- **Impact:** none on page load (never requested). Possible staged P8 assets.
- **Action:** confirm with the user before removing anything; do not delete without that. **Measurement:** none. **Specialist:** repo maintainer. **Risk:** low (but removal could break future P8 work).

### PERF-004 — Raster crests use the `next/image` optimizer path — **MEASUREMENT REQUIRED**

- `team-flag-icon.tsx:12–19` (14×14), `express-day-panel.tsx:90–110` (16×16); sources 836–886 B, 16×16 VP8X.
- **Evidence:** raster `Image` with default loader (no `unoptimized`); `.svg` sources are exempt (§6.1). Each distinct `(src, width)` may become a `/_next/image` request whose overhead can exceed the bytes saved for 16 px files; also 16 px sources are below native density at DPR 2.
- **Action:** measure before deciding (M4–M6). If requests are redundant, consider `unoptimized` for tiny local crests — only with evidence. **Specialist:** Next image. **Risk:** low–medium.

### PERF-005 — Sport icons use native `<img>` — **SUITABLE IMPLEMENTATION**

- `sidebar-sport-icon.tsx:44,67`; 10 distinct SVGs (14,609 B total, largest `sports-320.svg` 6,064 B) shared across rows; same URL cached by the browser; size reserved by class (`h-5 w-5`).
- **Evidence:** static; no CLS risk from missing dimensions given fixed class sizes. Request count / lazy behavior for collapsed or off-screen rows UNVERIFIED.
- **Action:** none; optionally measure M4. **Risk:** low.

### PERF-006 — Sports-menu data serialized into a Client Component prop — **MEASUREMENT REQUIRED**

- `sports-menu.json` (30,503 B compact, 88 labelled nodes) → `sportbook-shell.tsx:72–75` → client `SportsSidebar`/`LeftSidebarSportsTree`/`LeftSidebarCollapsedRail`; also built for the live route (ARCH-003).
- **Evidence:** static boundary; wire/gzip size, HTML vs RSC duplication UNVERIFIED.
- **Impact:** RSC payload growth proportional to menu size on both routes.
- **Action:** measure M2/M3; only then consider server-rendering static tree parts or splitting data (ties to ARCH-002/DATA items). **Specialist:** Next RSC. **Risk:** medium (collapse/expand client state tied to tree).

### PERF-007 — Entire message catalog reachable from client chunks — **POTENTIAL PERFORMANCE RISK**

- `src/lib/i18n.ts:2,22–37` imports `en.json` (26,597 B) and flattens it at module load; 57 modules import `i18n`, 49 are Client Components.
- **Evidence:** static import graph; client chunk composition UNVERIFIED. Flatten cost runs once per module instance (client and server).
- **Impact:** catalog bytes in client JS; scales linearly with additional locales if loaded statically.
- **Action:** measure M1/M2; no change now (single locale; shared label rule in USER-CORRECTIONS). **Specialist:** i18n/Next. **Risk:** medium.

### PERF-008 — Per-group always-on scroll listener with layout reads — **POTENTIAL PERFORMANCE RISK**

- `championship-group.tsx:136–145`: each `ChampionshipGroup` registers `window` `scroll` (passive) + `resize`; each event calls `getComputedStyle(el).top` and `getBoundingClientRect()` then `setIsStuck`.
- **Evidence:** static; 9 groups in mock data → 9 handlers per scroll event, each forcing style/layout reads (interleaved with no writes, so at most one layout per frame if nothing dirties between). `setIsStuck` bails out when unchanged.
- **Impact:** scales with group count in real feeds; current mock scale is small.
- **Action:** measure M10/M15 first. If confirmed, alternatives include a shared observer or `IntersectionObserver` sentinel — **not recommended without measurement**; sticky shadow visuals are P8-locked. **Specialist:** React performance. **Risk:** medium.

### PERF-009 — Capture-phase scroll listener on the collapsed betting-panel edge — **POTENTIAL PERFORMANCE RISK**

- `betting-panel-collapsed-edge.tsx:42–57`: `window` `scroll` (capture) + `resize`; `getBoundingClientRect` + `setSlipTopPx` each event; mounted only in the collapsed desktop state (`betting-panel.tsx:102`).
- **Evidence:** capture phase fires for nested scroll containers too; setter bails out when the rounded value is unchanged.
- **Action:** measure M14/M15; no change now. **Specialist:** React performance. **Risk:** low–medium.

### PERF-010 — Bet-slip context fan-out — **POTENTIAL PERFORMANCE RISK**

- `bet-slip-provider.tsx:87–113` (memoized value); consumers: `OddsCell` (`odds-cell.tsx:30`), `EventMarketsDrawer` (`:358`), `SidebarDeckMatchCard` (`:64`), `BettingPanel` (`:48`), `BettingPanelCollapsedEdge` (`:38`), `MobileEdgeRail`, `MobileChrome`, `BetSlipPanel`, favorite widget, express panel.
- **Evidence:** every `selections` change produces a new context value (and a new `saveSlipToStorage`), re-rendering all consumers; each `OddsCell` runs `selections.some(...)`. 69 odds nodes in mock data.
- **Impact:** static scales with visible odds × selections; actual cost **unmeasured**.
- **Action:** measure M9/M11/M16. Only if hotspots appear, consider splitting actions vs selection-ID set across contexts, or per-cell selection selectors. No `React.memo`/`useMemo` recommended now (no profiling justification). **Specialist:** React performance. **Risk:** medium (touches P8.34 working-tree files).

### PERF-011 — A Radix `Tooltip.Root` per control/odds cell — **MEASUREMENT REQUIRED**

- `a11y/sb-tooltip.tsx:63–122`; 53 call sites (26 files); `OddsCell` wraps every cell (`odds-cell.tsx:41`); each instance holds a `useRef`/`useState` + Radix context state; content is portaled only when open.
- **Evidence:** static instance count scales with rows × markets. Fiber/DOM cost UNVERIFIED.
- **Action:** M11/M12 first. **Specialist:** React performance. **Risk:** medium (a11y tooltips are a P8 lock).

### PERF-012 — Eagerly imported, conditionally rendered features — **OPTIONAL IMPROVEMENT**

- (a) `EventMarketsDrawer` (721 lines): static import `event-row.tsx:21`; conditional mount `:235–237`, `:298`. On mount: four `readPersistedDrawerState()` calls (`event-markets-drawer.tsx:362–372`, each reads/parses `localStorage`) and a write effect (`:375–386`).
- (b) `SbCalendar` / `react-day-picker`: static import `left-sidebar-sports-menu-header.tsx:15`; rendered in a portal only when a date field is active (`:447–460`).
- **Evidence:** static; no chunk-size data. Conditional mount is SUITABLE; eager import is the open question.
- **Action:** after M1/M2 show meaningful chunk weight, consider `next/dynamic`/`React.lazy` for (a) and (b), and a single lazy-initialized state read for (a). **Specialist:** Next bundling. **Risk:** low–medium (late-loaded drawer could flash; keep reserved height).

### PERF-013 — Layout-affecting animations in the bet slip and collapses — **POTENTIAL PERFORMANCE RISK**

- `globals.css:213–232` (`grid-template-rows` keyframes), `bet-slip-panel.tsx:177,268–269,280–283`, `smooth-collapse.tsx:26`.
- **Evidence:** static property analysis (layout properties animated on 200–320 ms durations); element subtree size small today.
- **Impact:** unmeasured. Reduced-motion disables these globally.
- **Action:** profile M16/M14. Alternatives (transform/opacity-based motion) are visual changes subject to P8; do not change without approval. **Specialist:** CSS performance. **Risk:** high for visual regression.

### PERF-014 — Shadows, gradients, filters, reduced motion — **SUITABLE IMPLEMENTATION**

- No `backdrop-filter`/blur; shadows static; global reduced-motion override (`globals.css:308–315`). Sticky-header shadow toggles on state (paint). No action.

### PERF-015 — Roboto configuration and unloaded weights — **SUITABLE IMPLEMENTATION / MEASUREMENT REQUIRED**

- §7. Config is appropriate; 600/800 utilities map to 700 at render; network behavior unverified. **Measurement:** M17, M8. **Risk:** low.

### PERF-016 — CSS `mask-image` icons fetched at first paint — **MEASUREMENT REQUIRED**

- `bet-slip-panel.tsx:77–78` (`icon-settings.svg`, 778 B), `baseline-odds-panel.tsx:28–29`, `clear-bet-slip-dialog.tsx:23–24` (`icon-times.svg`, 429 B). Inline-style `url()` is discovered only when the element renders; no preload.
- **Evidence:** static; late-paint/pop-in risk for tiny SVG masks is unmeasured. The gear icon sits in the always-rendered slip header region.
- **Action:** M4/M8. **Specialist:** frontend performance. **Risk:** low.

### PERF-017 — Caching/prefetch configuration effect unverifiable — **INSUFFICIENT EVIDENCE**

- `next.config.ts` (`cacheComponents`, `partialPrefetching`), no `"use cache"`, duplicate home-data load on live route (ARCH-003), `fallback={null}` Suspense (ARCH-013). Configuration presence is not proof of caching. **Measurement:** M3, M13. **Specialist:** Next.js. **Risk:** n/a.

### PERF-018 — Dependency set — **SUITABLE IMPLEMENTATION**

- §9. No evidence supporting package replacement/removal; Tabler import pattern is framework-optimized; no carousel dependency. `tailwind-merge` render-time cost is a watch item for M11 only.

### PERF-019 — Sidebar-collapse state→DOM-attribute synchronization — **MEASUREMENT REQUIRED**

- ARCH-008, `*-grid-sync.tsx`, `use-lg-auto-collapse.ts`. State changes propagate to DOM attributes in effects after paint, which can produce a second style/layout pass; `max-h` and sticky positions depend on CSS variables. Static risk only. **Measurement:** M14. **Specialist:** layout/React. **Risk:** medium (LAY locks).

### PERF-020 — List/virtualization — **INSUFFICIENT EVIDENCE**

- Mock scale: 9 championships / 12 events / 69 odds nodes / 88 menu nodes. Virtualization, `React.memo`, `useMemo` are **not** justified today. Re-evaluate after M12/M15 with a production-sized feed. **Risk:** n/a.

### Summary table

| ID | Class | Area |
|---|---|---|
| PERF-001 | CONFIRMED INEFFICIENCY | Hero `priority` on a non-initial slide |
| PERF-002 | MEASUREMENT REQUIRED | Hero WebP 63.5 % of runtime bytes |
| PERF-003 | OPTIONAL IMPROVEMENT | 25 unreferenced SVGs (12.4 % of bytes, zero runtime cost) |
| PERF-004 | MEASUREMENT REQUIRED | Raster crests via `/_next/image` |
| PERF-005 | SUITABLE IMPLEMENTATION | Native `<img>` sport icons |
| PERF-006 | MEASUREMENT REQUIRED | Sports-menu prop → client |
| PERF-007 | POTENTIAL PERFORMANCE RISK | `en.json` in client graph |
| PERF-008 | POTENTIAL PERFORMANCE RISK | Per-group scroll listener |
| PERF-009 | POTENTIAL PERFORMANCE RISK | Capture-phase scroll listener (collapsed edge) |
| PERF-010 | POTENTIAL PERFORMANCE RISK | Bet-slip context fan-out |
| PERF-011 | MEASUREMENT REQUIRED | Tooltip root per cell |
| PERF-012 | OPTIONAL IMPROVEMENT | Drawer + calendar lazy candidates |
| PERF-013 | POTENTIAL PERFORMANCE RISK | Layout-affecting animations |
| PERF-014 | SUITABLE IMPLEMENTATION | Shadows/gradients/reduced motion |
| PERF-015 | SUITABLE IMPLEMENTATION / MEASUREMENT REQUIRED | Roboto config |
| PERF-016 | MEASUREMENT REQUIRED | Mask-image icons |
| PERF-017 | INSUFFICIENT EVIDENCE | cacheComponents / prefetch |
| PERF-018 | SUITABLE IMPLEMENTATION | Dependencies |
| PERF-019 | MEASUREMENT REQUIRED | Collapse sync |
| PERF-020 | INSUFFICIENT EVIDENCE | Virtualization / memoization |

---

## 13. Evidence index and limitations

### Evidence index

| Evidence | Command / source | Used in |
|---|---|---|
| Commit, branch, status, diff stat | `git rev-parse HEAD`, `git branch --show-current`, `git status --porcelain`, `git diff --stat` | §2 |
| Asset counts, sizes, SHA-256, WebP dimensions, SVG flags | Node `fs`/`crypto` over `public/` | §5 |
| Asset reference map | Node regex scan of `src/**` for `/assets/*` + literal basename scan of other text files | §5.5 |
| Source-file sizes, client-file counts, i18n importers | Node `fs` over `src/` | §3 |
| Data-file sizes, feed counts, sports-menu node count | Node over `src/data/en/*.json` | §3.2 |
| `next/image` SVG handling | `node_modules/next/dist/shared/lib/get-img-props.js:247` | §6.1 |
| Tabler in `optimizePackageImports` | `node_modules/next/dist/server/config.js:1085` | §9 |
| Source reads | `hero-banner`, `hero-carousel`, `home-hero.json`, `odds-cell`, `bet-slip-provider`, `bet-slip-panel`, `championship-group`, `betting-panel-collapsed-edge`, `sb-scroll-select`, `left-sidebar-sports-menu-header`, `sb-tooltip`, `event-markets-drawer`, `sidebar-sport-icon`, `team-flag-icon`, `globals.css`, `layout.tsx`, `next.config.ts`, `package.json` | §3–§10 |
| Prior audits | `docs/audit/01`–`05` (ARCH-002/003/008/009/012/013/020, DATA-004/005) | referenced, not repeated |

### Limitations

1. **No runtime evidence.** No build, browser, Lighthouse, trace or test was run. All bundle, transfer, timing, LCP, CLS, INP and Fiber-count questions are open (§11).
2. **Source bytes ≠ transfer bytes.** §5 sizes are on-disk sizes; Next optimizer output, compression and caching are unmeasured.
3. **`.next/` exists but was not inspected** (could be stale).
4. **Literal-path asset scan.** Assets referenced only through runtime-constructed strings would be missed; none were found, but absence of evidence is not proof.
5. **Working-tree code.** Line numbers refer to the user's current P8.34 working tree; `bet-slip-panel.tsx` differs from HEAD by +42/−7.
6. **Mock data scale.** Findings tied to counts (9 groups, 12 events, 69 odds, 88 menu nodes) must be re-evaluated with production-sized feeds.
7. **Hero LCP element** at initial load is inferred statically (slide 0 has no image); the actual LCP element is UNVERIFIED.
8. **Font network behavior, `/_next/image` behavior, and `cacheComponents` effect** are configuration-level judgments only.
9. **Scope.** Architecture, layout, tokens and data-contract audits were not repeated (see Steps 01–05).
10. **Concurrent edits.** `globals.css` and `tokens.css` changed in the working tree while this audit ran (P8.34 shadow token + popover keyframes). Incidental observation, **not a performance finding**: the new `@theme inline` line `--shadow-bet-slip-popover: var(--shadow-bet-slip-popover);` (`globals.css:116`) maps the token to itself; worth checking in the P8.34 verification pass.

**END OF STEP 06A.1 REPORT.**

