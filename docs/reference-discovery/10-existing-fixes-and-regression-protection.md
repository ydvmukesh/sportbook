# Existing Fixes and Regression Protection Registry

Dedicated record of verified bug fixes, browser workarounds, layout locks, and reference-aligned visual refinements. Check this file before modifying any layout, scroll, CSS token, portal, or interactive component.

---

### FIX-001 — Fast-Scroll Missing-Tile White Flash & Static GPU Backdrop
- **Original problem:** Fast scrolling caused Chromium's compositor to miss rasterizing new scroll tiles, filling un-painted gutter/listing areas with white frames.
- **Affected component:** `SportbookShell`, `RootLayout`, `BettingLayoutGrid`
- **Relevant source paths:** `src/app/layout.tsx`, `src/components/layout/shell/sportbook-shell.tsx`, `src/lib/betting-layout-classes.ts`
- **Root cause:** `bg-page` (`#1c4268`) was painted inside the scrolling container, and `html`/`body` window scrolling caused root-layer tile checkerboarding.
- **Existing solution:** Lock `html`/`body` (`lg:h-dvh lg:overflow-hidden`) with `bg-page` on `<body>`, render a static `fixed inset-0 -z-10 bg-page transform-gpu` backdrop behind a `bg-transparent` shell, and let `<main>` own scroll (`lg:inset-y-0 lg:right-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]`).
- **Why the solution must be preserved:** Prevents white-tile flash on rapid wheel/scrollbar drags while keeping the main scrollbar on the outer viewport edge.
- **Related implementation dependencies:** `FIX-002` (gutters/scrollbar offset), `FIX-003` (top sticky mask), `FIX-004` (bottom radius without full-feed `overflow-clip`).
- **Regression risk:** High — moving `bg-page` only onto the scroller or unlocking window scroll brings back white flashes.
- **Required verification before future changes:** Verify `npm run check:css-vars`, `npm run lint`, `npm run typecheck`, and fast-scroll visual check at `1920×1080`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md` (Desktop scroll, gutters & sticky mask).

---

### FIX-002 — Equal 8px Desktop Gutters, Scrollbar Clearance & Valid CSS `calc()`
- **Original problem:** Left/right outer gutters were `12px`, main column had extra `55px`/`59px` horizontal insets, `BettingPanel` overlapped the `15px` scrollbar, and `calc()` without spaces was dropped by CSS.
- **Affected component:** `BettingPanel`, `NavSidebarShell`, `BettingLayoutGrid`
- **Relevant source paths:** `src/styles/tokens.css`, `src/components/layout/betting-panel/betting-panel.tsx`, `src/lib/betting-layout-classes.ts`
- **Root cause:** `--layout-main-content-inset-left` (`3.4375rem`) / `--layout-main-content-inner-gutter-right` (`3.6875rem`), `12px` `--layout-page-gutter-desktop`, and unspaced `calc(a+b)` in Tailwind arbitrary `lg:right-[...]`.
- **Existing solution:** Set `--layout-page-gutter-desktop`, `--layout-column-gap-left`, and `--layout-column-gap-right` to `var(--space-2)` (`8px`); zeroed main horizontal insets; defined `--layout-betting-panel-right: calc(var(--layout-page-gutter-desktop) + var(--layout-scrollbar-gutter));` with proper spaces and referenced it in `betting-panel.tsx`.
- **Why the solution must be preserved:** Keeps left/right outer gutters (`8px`) and column gaps (`8px`) balanced while keeping `BettingPanel` clear of the Windows scrollbar.
- **Related implementation dependencies:** `FIX-001`, `FIX-005`.
- **Regression risk:** High — removing spaces in `calc()` or changing `--layout-main-track-margin-right` breaks betting-panel alignment.
- **Required verification before future changes:** Visual inspection at `1920×1080` + `npm run check:css-vars`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.

---

### FIX-003 — Top Sticky Mask & No Placeholder SiteChrome / SkipLink
- **Original problem:** Placeholder `SiteChrome` header (`Sportbook`) and `SkipLink` were unwanted in iframe/desktop mode, and `lg:pt-2` on `<main>` allowed scrolled rows to peek above sticky championship headers.
- **Affected component:** `SportbookShell`, `ChampionshipGroup`, `BettingLayoutGrid`
- **Relevant source paths:** `src/components/layout/shell/sportbook-shell.tsx`, `src/lib/betting-layout-classes.ts`, `src/components/dashboard/championship-group.tsx`, `src/styles/tokens.css`
- **Root cause:** `lg:pt-2` inside the scrollport did not mask `y = 0..8px` during scroll; `--site-header-actual-height` needed `0px` after `SiteChrome` removal.
- **Existing solution:** Removed `SiteChrome` and `SkipLink` (`src/components/a11y/skip-link.tsx` deleted); set `--site-header-actual-height: 0px`; replaced `lg:pt-2` on `<main>` with a `lg:sticky lg:top-0 lg:z-30 lg:h-2 lg:w-full lg:bg-page` mask and set `ChampionshipGroup` sticky headers to `lg:top-[var(--sticky-sidebar-top)]` + `will-change-transform`.
- **Why the solution must be preserved:** Keeps sticky championship headers aligned with both sidebars (`8px` from top) with zero peeking rows.
- **Related implementation dependencies:** `FIX-001`, `FIX-004`.
- **Regression risk:** Medium-High — re-adding `lg:pt-2` or removing the sticky `h-2` mask causes scrolled rows to peek at the top edge.
- **Required verification before future changes:** Scroll test on desktop (`1920×1080`) + `npm run typecheck`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.

---

### FIX-004 — Bottom Border-Radius on Match Feed Without Breaking Sticky
- **Original problem:** Bottom corners of the last `ChampionshipGroup` appeared square (`0px`), while wrapping `BettingDashboard` in `overflow-clip`/`overflow-hidden` hurt scroll compositing and clipped upward toolbar dropdowns.
- **Affected component:** `MatchDashboardShell`, `BettingDashboard`, `ChampionshipGroup`
- **Relevant source paths:** `src/components/dashboard/match-dashboard-shell.tsx`, `src/components/dashboard/betting-dashboard.tsx`, `src/components/dashboard/championship-group.tsx`
- **Root cause:** `[data-ui="match-feed"]` painted `bg-surface-main` without `rounded-b-lg`, and `last:overflow-hidden` broke `position: sticky` on the last group.
- **Existing solution:** Keep `overflow-x-clip rounded-lg` on `MatchDashboardShell`, add `rounded-b-lg` on `[data-ui="match-feed"]`, and apply `last:overflow-clip last:rounded-b-lg` only on `ChampionshipGroup`.
- **Why the solution must be preserved:** Clips bottom corners cleanly while keeping upward toolbar dropdowns unclipped and sticky headers functional.
- **Related implementation dependencies:** `FIX-001`, `FIX-003`.
- **Regression risk:** Medium — wrapping `BettingDashboard` in `overflow-hidden`/`overflow-clip` breaks sticky or clips toolbar dropdowns.
- **Required verification before future changes:** Check bottom of match feed and upward toolbar dropdowns + `npm run lint`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.

---

### FIX-005 — BettingPanel & SbScrollSelect Stacking Context (`z-index`) + Fixed 32px Trigger Height
- **Original problem:** Collapsed `BettingPanel` flyouts (`z-50`) rendered behind `ChampionshipGroup` sticky headers (`z-20`); `SbScrollSelect` jumped from `32px` to `~38px` when opened and its `z-20` portal rendered behind `BettingPanel` (`lg:z-30`).
- **Affected component:** `BettingPanel`, `SbScrollSelect`
- **Relevant source paths:** `src/components/layout/betting-panel/betting-panel.tsx`, `src/components/ui/sb-scroll-select.tsx`
- **Root cause:** Sticky/fixed `BettingPanel` created a stacking context; `SbScrollSelect` open `<input>` had `py-2` without `h-control` and portal used `z-20`.
- **Existing solution:** `BettingPanel` uses `lg:z-30`; `SbScrollSelect` locks both `triggerClosed` and `triggerOpen` to `h-control` (`32px`) with `py-0 leading-none` on `<input>`, and portals list at `z-50`.
- **Why the solution must be preserved:** Prevents flyout overlapping, select layout shift on open, and hidden dropdown menus behind `BettingPanel`.
- **Related implementation dependencies:** `FIX-002`.
- **Regression risk:** Medium — lowering portal `z-index` below `30` hides the dropdown behind `BettingPanel`.
- **Required verification before future changes:** Open `SbScrollSelect` in `RegistrationWidget` and inspect collapsed `BettingPanel` flyout over scrolled matches.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.

---

### FIX-006 — SbTooltip Sticky-Header Collision & Bet Slip Phantom Gaps
- **Original problem:** `SbTooltip` `side="auto"` only checked `rect.top < 40` (ignoring sticky headers); `BetSlipPanel` had `16px–20px` gaps from `flex gap-2` applied to closed `0px` `SmoothCollapse` children.
- **Affected component:** `SbTooltip`, `BetSlipPanel`
- **Relevant source paths:** `src/components/ui/sb-tooltip.tsx`, `src/components/bet-slip/bet-slip-panel.tsx`
- **Root cause:** Missing sticky-header boundary in `computePreferredVerticalSide`; parent `flex gap-2` adding spacing around closed `SmoothCollapse` nodes.
- **Existing solution:** `getStickyHeaderBottom()` + `collisionPadding` in `SbTooltip`; removed parent `gap-2` in `BetSlipPanel` and used `mt-2`/`pt-2` on visible inner wrappers.
- **Why the solution must be preserved:** Ensures tooltips flip cleanly below sticky headers and bet-slip spacing stays uniform (`8px`).
- **Related implementation dependencies:** None.
- **Regression risk:** Low-Medium.
- **Required verification before future changes:** `npm run check:css-vars`, `npm run lint`, `npm run typecheck`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.

---

### FIX-007 — Express Panels & SbCarouselStepper Reference Parity
- **Original problem:** Express panels had mismatched grid stretch, `44px` instead of `2.75rem`, missing date divider, hardcoded `<IconCricket>`, non-interactive odds pills, missing tooltips, and `SbCarouselStepper` had hover background box + wide `/total` spacing.
- **Affected component:** `ExpressDaySection`, `ExpressDayPanel`, `SbCarouselStepper`
- **Relevant source paths:** `src/components/dashboard/express-day-section.tsx`, `src/components/dashboard/express-day-panel.tsx`, `src/components/ui/sb-carousel-stepper.tsx`, `src/messages/en.json`
- **Root cause:** Incomplete visual/interaction parity with reference.
- **Existing solution:** `items-start`, `mt-2` + `gap-2`, `2.75rem` date col with `border-r border-border-list pr-2`, `group/teams` + `group-hover/teams:underline`, `h-odds-cell min-w-[3.75rem]` interactive `<button>` wired to `useBetSlip()`, `SbTooltip` on odds/champ/market, `common.normal.delete` tooltip + `stroke={2.5}` on `IconX`, and `SbCarouselStepper` `h-4 w-4` `stroke={2.5}` `text-text-on-nav hover:text-text-on-nav/65` with tight `current/total`.
- **Why the solution must be preserved:** Reference-aligned visual and interactive behavior across all carousels and express cards.
- **Related implementation dependencies:** `SbTooltip`, `BetSlipProvider`.
- **Regression risk:** Low-Medium.
- **Required verification before future changes:** `npm run check:css-vars`, `npm run lint`, `npm run typecheck`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`, `references/user-intake/manifest.json` (`P8.41`).

---

### FIX-008 — Iframe Readiness & HTML-Driven Multi-Theme Architecture
- **Original problem:** Cross-origin `<iframe>` embedding requires `frame-ancestors`, crash-safe `localStorage`, parent `postMessage` sync, and direct `<html data-theme="...">` control without `localStorage` theme overrides.
- **Affected component:** `next.config.ts`, `RootLayout`, `EmbedBridgeSync`, storage helpers, `primitives.css`
- **Relevant source paths:** `next.config.ts`, `src/app/layout.tsx`, `src/lib/safe-storage.ts`, `src/lib/embed-bridge.ts`, `src/components/layout/embed-bridge-sync.tsx`, `src/styles/primitives.css`
- **Root cause:** Default framing headers, unguarded `window.localStorage` calls, and missing parent-iframe lifecycle bridge.
- **Existing solution:** `Content-Security-Policy: frame-ancestors *` (configurable via `EMBED_ALLOWED_ORIGINS`); `safeGetItem`/`safeSetItem`/`safeRemoveItem` with in-memory fallback; `EmbedBridgeSync` (`SPORTBOOK:READY`, `SPORTBOOK:RESIZE`, `SPORTBOOK:SET_MODE`); multi-theme palettes (`default`, `emerald`, `crimson`, `violet`, `amber`, `gold`) controlled solely via `<html data-theme="...">` in `layout.tsx`.
- **Why the solution must be preserved:** Allows safe cross-origin iframe embedding and zero-flash per-client theming via a single HTML attribute.
- **Related implementation dependencies:** `src/lib/bet-slip-storage.ts`, `src/lib/betting-panel-app-promo-storage.ts`, `src/components/dashboard/event-markets-drawer.tsx`.
- **Regression risk:** High — raw `window.localStorage` calls crash in sandboxed iframes; adding `localStorage` theme overrides causes initial color flicker.
- **Required verification before future changes:** `npm run check:css-vars`, `npm run lint`, `npm run typecheck`.
- **Existing evidence references:** `references/USER-CORRECTIONS.md`.
