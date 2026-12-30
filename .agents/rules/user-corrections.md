---
description: Locked user UI corrections, token rules, font scale, 32px control height, and sidebar/betting-panel constraints
trigger: always_on
---

# Sportbook User Corrections (Do Not Re-Ask)

**Full registry:** `references/USER-CORRECTIONS.md` — always read it and `references/user-intake/manifest.json` before UI work.

## Token & Styling Locks

- **Tailwind v4 utilities only** in TSX (`cn()`); semantic tokens in `src/styles/tokens.css` mapped via `@theme inline` in `src/app/globals.css`.
- **Forbidden:** `--sb-` prefix, raw hex in TSX, `--palette-*` in `src/components/`, new BEM blocks in `globals.css`, or `hsl(var(--gray-*))` in `tokens.css` (verified by `npm run check:css-vars`).
- **Typography scale (user lock):** Reference UI uses **16 / 14 / 12 / 10 px** only (`text-base`/`text-lg`, `text-md`, `text-sm`, `text-2xs`). Keep `tokens.css` scale unless a P8 diff row + user `go` changes it.
- **Control height (user lock):** Buttons, tabs, and text inputs target **32px** total border-box height (`h-control` / `min-h-control` or `h-8` / `min-h-8`).
- **Color scale:**
  - `#276aa5` (`primary` / `nav-mid`) — active tabs, links, primary actions
  - `#205583` (`primary-hover` / `nav-toggle-bg`) — muted primary surfaces, collapse idle, inactive flush tabs
  - `#1d4268` (`text-text-primary`) — primary body copy
  - `#d4dee8` (`bg-sidebar-row-active`, `bg-champ-head`)
  - `#f3f8fc` (`bg-sidebar-menu-section-band`, tooltip bg)
  - `#224f7c` (`text-sidebar-menu-section-label`, `text-odds-value`)
  - `#ffffff` (`text-text-on-nav`)
  - `#e9eef2` (`border-border-list`)
  - `#7eac2f` (`bg-accent-cta`)
  *(Note: `primitives.css` defines `--palette-primary-emphasis: #246094` while `USER-CORRECTIONS.md` notes `#2c77ba` — use `hover:bg-primary-emphasis` utility.)*

## Component & Behavior Locks (Prevent Regressions)

- **Collapse L+R:** Idle `bg-primary-hover` / `bg-nav-toggle-bg` → hover `bg-primary-emphasis` + `text-text-on-nav` (`rounded-lg`, `min-h-8`, `font-medium`; never `bg-white/5`).
- **Sidebar sport rows:** `hover:bg-sidebar-row-active` (`#d4dee8`).
- **Statistics / Results:** Only in bottom bar (`sports-menu-bottom-actions.tsx`); do not attach default `subLinks` to every sport row chevron.
- **Section bands:** Top / A–Z / 1xPlay + `additionalSections` use `bg-sidebar-menu-section-band` and `text-sidebar-menu-section-label`.
- **Stream tooltip:** `side="top"`, `align="start"`, `alignOffset={8}`.
- **Segmented tabs (`SbSegmentedTabs`):** `inset` inactive hover `bg-primary/80`; `flush` inactive hover `bg-primary-emphasis` + `text-nav-toggle-text-hover`.
- **Registration defaults:** `oneClick` active on load, tab order `One-click` → `By phone`. Fields + caret + list labels use `text-md` + `text-nav-mid`. Legal text uses `text-2xs` + `text-text-muted` with `text-nav-mid` links. Bonus ribbon is solid `bg-nav-toggle-bg`.
- **Right rail shells:** **No** outer `bg-registration-panel` or extra wrapper padding on the registration widget or flyout — **do not restore** from older intake screenshots.
- **Bet slip (`P8.8` / `P8.11`):** `data-region="betting-panel-bet-slip-band"` wraps panel + `betting-panel-registration-cta`; favorite bet embedded when empty; flat inner slip; mobile app below flyout scroll.
- **Bet slip stake band (`P8.32`):** Stake stepper, chips, and stake-row gear **24px**; **1px** `#bfcfde` divider (`bet-slip-divider`) between chips and Maximum stake; odds-change select **32px**. Do not restore a missing divider or 32px stake-row gear.
- **Bet slip vertical spacing:** Never use `flex gap-2` on a container with closed `SmoothCollapse` children; use `mt-2`/`pt-2` on inner wrappers.
- **Desktop scroll, gutters & sticky mask:** Static `fixed inset-0 -z-10 bg-page transform-gpu` backdrop behind `bg-transparent` shell; `main` owns scroll (`lg:inset-y-0 lg:right-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]`). Outer gutters and column gaps are `8px` (`var(--space-2)`); `BettingPanel` uses `lg:right-[var(--layout-betting-panel-right)]` (never `calc()` without spaces). No `SiteChrome` header (`--site-header-actual-height: 0px`), no `SkipLink`, no `lg:pt-2` on `<main>` (use the `8px` sticky navy mask + `lg:top-[var(--sticky-sidebar-top)]` + `will-change-transform` on `ChampionshipGroup` headers).
- **Bottom corners + sticky:** Never wrap `BettingDashboard` in `overflow-clip`/`overflow-hidden`; use `rounded-b-lg` on `[data-ui="match-feed"]` and `last:overflow-clip last:rounded-b-lg` on `ChampionshipGroup`.
- **Express panels & stepper:** `items-start`, `mt-2`/`gap-2`, `2.75rem` date col + `border-r border-border-list pr-2`, `group/teams` + `group-hover/teams:underline`, `h-odds-cell min-w-[3.75rem]` interactive button wired to `useBetSlip()`, `SbTooltip` on odds/champ/market, `Delete` tooltip + `stroke={2.5}` on `IconX`. `SbCarouselStepper` (`onNav`): `h-4 w-4`, `stroke={2.5}`, `text-text-on-nav hover:text-text-on-nav/65`, no hover bg box, tight `current/total`.
- **Iframe & theming:** `Content-Security-Policy: frame-ancestors *`, always use `@/lib/safe-storage` (never raw `window.localStorage`), `EmbedBridgeSync` `postMessage` bridge; themes are set solely via `<html data-theme="...">` in `layout.tsx` (no `localStorage` theme override or `ThemeDotsSwitcher`).
- **i18n shared labels (`common.normal.*`):** Generic shared UI labels (such as `Previous` / `Next` / `Delete`) must use `common.normal.*` in `src/messages/en.json` instead of duplicating keys per section.

## Mandatory Pre-Edit & Post-Edit Guard

- **Targeted registry lookup (only when editing these exact files):** Read only the matching lines in `docs/reference-discovery/10-existing-fixes-and-regression-protection.md` before editing:
  - `FIX-001` (L7–20): `layout.tsx`, `sportbook-shell.tsx`, `betting-layout-classes.ts`
  - `FIX-002` (L21–34): `tokens.css`, `betting-panel.tsx`, `betting-layout-classes.ts`
  - `FIX-003` (L35–48): `sportbook-shell.tsx`, `championship-group.tsx`, `tokens.css`
  - `FIX-004` (L49–62): `match-dashboard-shell.tsx`, `betting-dashboard.tsx`, `championship-group.tsx`
  - `FIX-005` (L63–76): `betting-panel.tsx`, `sb-scroll-select.tsx`
  - `FIX-006` (L77–90): `sb-tooltip.tsx`, `bet-slip-panel.tsx`
  - `FIX-007` (L91–104): `express-day-section.tsx`, `express-day-panel.tsx`, `sb-carousel-stepper.tsx`
  - `FIX-008` (L105–119): `next.config.ts`, `safe-storage.ts`, `embed-bridge.ts`, `embed-bridge-sync.tsx`, `primitives.css`
- **Live-file priority:** If a live file on disk differs from `10-existing-fixes-and-regression-protection.md`, the live file wins — never revert manual user edits.
- **Skip ceremony:** Do not run `git log`, before/after captures, or doc updates for routine edits; only update `10-existing-fixes-and-regression-protection.md` when a new scroll/layout/regression bug is solved.
- **Post-edit verification (Tiered — avoid wasted time/tokens):**
  - *Tier 1 (every code edit):* Run `npm run check:css-vars`, `npm run check:import-boundaries`, and targeted `npx eslint <changed-files>`. Skip full-repo `eslint .` and `tsc --noEmit` for small CSS/Tailwind/JSX-only edits.
  - *Tier 2 (type/API/logic/multi-file edits):* Also run `npm run typecheck` when TypeScript types, props, interfaces, hooks, services, repositories, or imports change.
  - *Tier 3 (milestones / routing / layout / explicit user request):* Run full `npm run check` (`lint` + `typecheck` + `build`) and relevant Playwright tests.
