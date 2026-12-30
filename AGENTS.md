# Sportbook — agent instructions

Single source of truth for requirements, architecture, progress, and validation. Read this file at the start of every session.

**Standing UI-first policy (2026-12-22):** [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](references/PROJECT-DEVELOPMENT-DIRECTION.md). **Engineering standard:** [`FRONTEND-ENGINEERING-STANDARD.md`](FRONTEND-ENGINEERING-STANDARD.md). **Always-on workspace rules & Next.js App Router workflow:** [`.agents/rules/frontend-engineering-standard.md`](.agents/rules/frontend-engineering-standard.md), [`.agents/rules/user-corrections.md`](.agents/rules/user-corrections.md), [`.agents/rules/skeleton-loading-standard.md`](.agents/rules/skeleton-loading-standard.md). Regression alias: [`SPORTBOOK-REGRESSION-PROTECTION.md`](SPORTBOOK-REGRESSION-PROTECTION.md) → FIX registry. P8 / [`references/USER-CORRECTIONS.md`](references/USER-CORRECTIONS.md) still win on visual locks.

---

## Project objective

Deliver a **maintainable, reference-driven visual clone** of the supplied 1xBet-style betting home layout (desktop and mobile), using the approved Next.js + TypeScript + Tailwind v4 stack. Custom branding strings and assets will be supplied later; **layout, density, section order, and proportions** follow reference evidence.

**Execution model (approved 2026-12-10):** Reference Evidence → one approved **micro-task** → implementation → section visual comparison → correction → user approval → next task. **Do not** treat a green build or Playwright self-snapshots as visual acceptance.

**Non-goals:** real backend, payments, registration, or wagering; third-party scripts; redesign or generic dashboard styling.

---

## Project identity

| Field | Value |
|-------|--------|
| Name | `sportbook` |
| Root | `D:\Work\office\sportbook` |
| Package manager | npm (`package-lock.json` committed when repo is tracked) |

**Do not** copy architecture, components, or docs from `nectardb` or `jalwa77-nextjs`. **Do not** paste legacy Vue/HTML markup into React components.

---

## Approved stack (installed)

| Package | Version | Notes |
|---------|---------|--------|
| next | 16.5.1 | App Router, `src/app` |
| react / react-dom | 19.3.1 | |
| typescript | ^5 | `"strict": true` in `tsconfig.json` |
| tailwindcss | 4.3.3 | `@import "tailwindcss"` in `src/app/globals.css` |
| @tailwindcss/turbopack | 4.3.3 | Wired in `next.config.ts` for `*.css` |
| eslint | ^10 | `eslint-config-next` 16.5.1 |
| @playwright/test | ^1.65.2 | `tests/`, `playwright.config.ts` |

---

## Reference materials and source-of-truth rules

### Reference URL

| URL | Notes |
|-----|--------|
| [https://1xlite-32558307.com/en?v=2](https://1xlite-32558307.com/en?v=2) | User-supplied reference; live host may redirect (e.g. `1xlite-88560.pro`). **If live differs from screenshots, screenshots win** for visual targets. |

### Files on disk (verified)

| Asset | Path | Classification |
|-------|------|----------------|
| Desktop full-page screenshot | [`references/desktop.png`](references/desktop.png) | AVAILABLE — **MEASURED** 1920×6707 px (full scroll capture, **not** viewport height) |
| Mobile full-page screenshot | [`references/mobile.webp`](references/mobile.webp) | AVAILABLE — **MEASURED** 728×12186 px (full scroll capture, **not** viewport height) |
| Reference crop manifest + PNGs | [`references/crops/manifest.json`](references/crops/manifest.json) | AVAILABLE — P1.2 comparison regions (see **Measurement lock**) |
| HTML fragment (Vue SSR capture) | [`references/reference-html.md`](references/reference-html.md) | AVAILABLE — structure/content; **no** bundled CSS |
| Current implementation screenshot | [`references/current-result.png.png`](references/current-result.png) | AVAILABLE — regression / diff baseline only |
| User screen-share intake | [`references/user-intake/`](references/user-intake/) | AVAILABLE — P8 archived images + [`manifest.json`](references/user-intake/manifest.json) |
| Reference HSL theme export | [`references/reference-palette.css`](references/reference-palette.css) | AVAILABLE — archive; runtime copy [`src/styles/reference-palette.css`](src/styles/reference-palette.css) |
| Authorized visual asset library | [`references/assets/`](references/assets/) | AVAILABLE — read-only source; **442+** files (WEBP/SVG/PNG observed); **UNINDEXED** (no catalog — map per micro-task) |

**Still absent in `references/`:** extracted CSS, bundled font files.

**Present (read-only):** [`references/assets/`](references/assets/) — do **not** modify originals. **`public/`** has no copied runtime assets yet (populate under `public/assets/` during relevant micro-tasks).

**Obsolete paths (do not use):** `references/screencapture-1xlite-*.png`, `references/iPhone-13-PRO-*.webp` — files were renamed; only the table above is valid.

### Evidence hierarchy

1. Approved requirements (this file + user Master Instruction).
2. **Original reference screenshots** — appearance and section ordering.
3. **Verified computed styles** — dimensions and CSS when measured (live read-only or future export).
4. **HTML fragment** — structure and visible copy.
5. **Authorized files in [`references/assets/`](references/assets/)** when task-matched and visually verified; screenshots/HTML still govern layout if mapping is uncertain.
6. **Existing application** — reuse **architecture and mock behavior only**, not visual layout as truth.

### Reference assets — permanent instruction

Applies to every **screenshot-visible** component in an **approved micro-task** (no separate asset phase; no new roadmap IDs).

| Rule | Requirement |
|------|----------------|
| Discovery | Inspect [`references/assets/`](references/assets/) **incrementally** for the task region only — do not bulk-catalog in AGENTS. |
| Before use | **Verify** file exists, format is usable, and appearance **matches** the reference region for that task. |
| Preference | Use **matching authorized** assets over placeholders, generic icons, or generated substitutes when evidence supports the match. |
| Preservation | Keep [`references/assets/`](references/assets/) **unchanged**; integrate via copy into app asset paths (e.g. [`public/assets/`](public/assets/) when created), not in-place edits. |
| Architecture | Preserve theme tokens, reusable components, JSON data, TypeScript contracts, and responsive behavior. |
| Micro-task workflow | Record asset findings in task **reference evidence** (classification: **AVAILABLE_AND_AUTHORIZED** \| **PLACEHOLDER** \| **BLOCKED**). |

**Do not** add a standalone asset-discovery phase or repeat full-tree audits outside task scope.

### Reference-derived layout rules (verified / measured)

| Rule | Status |
|------|--------|
| Desktop comparison viewport | **MEASURED** — 1920×1080, DPR≈1 (CDP audit) |
| Three columns: left / main / right widths | **MEASURED** — ~254 / ~1373 / ~254 px |
| Express / accumulator panels | **VERIFIED** — bottom of **main column**; two panels **side-by-side** on desktop, stacked on mobile (not inside right sidebar only) |
| Registration visible tabs | **VERIFIED** — **One-click** and **By phone** in HTML fragment (**implementation scope**). **SCREENSHOT_DERIVED** — [`desktop.png`](references/desktop.png) appears to show four tab labels (incl. email/social); treat as reference chrome only until P4 task defines tab strip vs overlay. |
| Global chrome beyond betting layout | **SCREENSHOT_DERIVED** — full desktop/mobile PNGs include site header above `betting-layout-app`; HTML fragment may omit it. Clone scope per task uses crops below. |

### Measurement lock (P1.2)

Authoritative crop list: [`references/crops/manifest.json`](references/crops/manifest.json). Regenerate crops with the one-off Node + `sharp` extract script (same deps as Next image pipeline; **not** a new app dependency).

#### Compare viewports

| Platform | Width × height | DPR | Status | Notes |
|----------|----------------|-----|--------|-------|
| Desktop | 1920 × 1080 | 1 | **MEASURED** (CDP) | Match Playwright desktop project |
| Mobile (logical) | 390 × 844 | 2 | **PROPOSED** | iPhone-13-Pro-class; maps to file width 728 |
| Mobile file top slice | 728 × 1576 | 1 | **PROPOSED** | `1576 = round(728 × (844/390))`; see `mobile-viewport-top-728x1576.png` |

#### Full-page capture geometry

| Source | Width × height | Status |
|--------|----------------|--------|
| `desktop.png` | 1920 × 6707 | **MEASURED** (PNG IHDR + sharp) |
| `mobile.webp` | 728 × 12186 | **MEASURED** (VP8X + sharp) |

**Do not** compare Playwright full-page shots to entire 6707/12186 px files without cropping to the compare viewport.

#### Desktop layout (locked for P2+)

| Spec | Value | Status | Method |
|------|-------|--------|--------|
| Left / main / right column widths (CSS layout target) | ~254 / ~1373 / ~254 px | **MEASURED** | Prior CDP element boxes @ 1920×1080 |
| Main column start offset from viewport left | ~266 px | **MEASURED** | CDP |
| Column gutter (body blue) between left and main | x ≈ 322–332 @ y=600–900 | **SCREENSHOT_DERIVED** | PNG horizontal scan `rgb(28,66,104)` clusters |
| Column gutter between main and right | x ≈ 1588–1597 @ y=600–900 | **SCREENSHOT_DERIVED** | PNG scan |
| Main interior between gutters (sample) | x 333–1587 → **~1255 px** | **SCREENSHOT_DERIVED** | PNG; **differs** from CDP ~1373 — use CDP for grid, PNG for visual diff |
| Site header height before betting grid | y ≈ **146** px | **SCREENSHOT_DERIVED** | PNG: first stable two-column gutters below chrome |
| Hero band height | **248** px | **MEASURED** | CDP |
| Hero crop region in main column | x=333, y=146, w=1254, h=248 | **MIXED** | x/w from gutters + main inset; h CDP — see `desktop-main-hero.png` |
| Express / accumulator pair (full-page scroll band) | x=333, y=**5780**, w=1254, h=260 | **SCREENSHOT_DERIVED** | PNG (`desktop-express-panels.png`); **corrected** from mistaken y=820 (was match-feed) |
| Express panel widths (sample) | ~559 px, ~566 px | **MEASURED** | CDP @ page bottom |

#### Sample colors (PNG @ y=600)

| Region | RGB | Status |
|--------|-----|--------|
| Page gutter | 28, 66, 104 | **SCREENSHOT_DERIVED** |
| Left sidebar interior (x≈127) | 39, 106, 165 | **SCREENSHOT_DERIVED** |
| Primary green (CTA sample) | 49, 205, 86 | **SCREENSHOT_DERIVED** |
| Main list surface | 232, 238, 242 | **SCREENSHOT_DERIVED** |

#### Crop inventory (acceptance targets)

| Crop ID | Region (x, y, w, h) | Purpose |
|---------|---------------------|---------|
| `desktop-viewport-1920x1080` | 0, 0, 1920, 1080 | Whole first screen |
| `desktop-betting-below-header` | 0, 146, 1920, 934 | Betting layout only |
| `desktop-column-gutters-scan` | 280, 600, 360, 80 | Left gutter verification |
| `desktop-column-gutters-right` | 1560, 600, 120, 80 | Right gutter verification |
| `desktop-left-sidebar-top` | 12, 88, 254, 380 | Left sidebar region — **P3.12** full-sidebar compare; **not** P3.1 acceptance |
| `desktop-main-hero` | 333, 146, 1254, 248 | Hero section |
| `desktop-express-panels` | 333, **5780**, 1254, 260 | Dual accumulator headers + first leg row |
| `mobile-viewport-top-728x1576` | 0, 0, 728, 1576 | Mobile first screen (**PROPOSED** height) |

### Responsive layout specification (P1.6)

#### Responsive priority policy (owner decision)

A dedicated native mobile app is being built separately, so web engineering effort follows this priority order:

| Breakpoint | Priority | Requirement |
|---|---|---|
| **Desktop (`>= 1024px` / `lg+`)** | **100% Primary** | Exact reference layout, visual polish, spacing, animations, and P8 visual locks. |
| **Tablet (`768px–1023px` / `md` to `< lg`)** | **High Priority** | Clean responsive layout with no overlapping controls or horizontal overflow. |
| **Mobile (`< 768px` / `< md`)** | **Functional Baseline Only** | Preserve existing mobile shell/sheets so nothing breaks (no horizontal overflow, readable text, clickable odds/bet-slip). Do **not** spend extra cycles on deep pixel-matching polish for `< 768px` unless explicitly requested. |

#### Tailwind breakpoints (locked)

| Token | Value | Status |
|-------|-------|--------|
| `md` | **768px** | **VERIFIED** (Tailwind v4 default) |
| `lg` | **1024px** | **VERIFIED** (Tailwind v4 default) |
| Desktop visual compare | **1920 × 1080**, DPR **1** | **MEASURED** (CDP + crops) |
| Mobile visual compare | **390 × 844**, DPR **2** | **PROPOSED** (maps to 728px-wide capture) |
| Mobile file scale | **728 / 390 ≈ 1.867** | **PROPOSED** |

CSS mirrors: `--sb-breakpoint-md`, `--sb-breakpoint-lg`, `--sb-viewport-*` in [`tokens.css`](src/styles/tokens.css).

#### Reference layout by viewport (**screenshot-derived**)

| Viewport | Reference (`desktop.png` / `mobile.webp`) | Current app (pre-P2) | Visual status |
|----------|-------------------------------------------|----------------------|---------------|
| **≥ 1920 desktop** | Full site header + **3 columns** (left sports, main, right reg/slip); accumulators **bottom of main** | `lg+` right rail; wrong geometry/styling | **PARTIAL** |
| **Mobile capture (728w)** | **Collapsed left icon rail** + main stack + **vertical edge** “REGISTRATION” / “Bet slip” — **not** chip-only single column | `< md`: sports chips, bottom bar, sheets | **OFF-REFERENCE** |
| **768–1023 tablet** | **UNVERIFIED** (no dedicated reference file) | `md–lg`: expanded left sidebar, bottom bet slip, no right rail | **UNVERIFIED** |

Mobile correction is **P3.11 / P4.9 / P5.19**; tablet spec may need a future reference crop or live measure.

#### Playwright project mapping

| Project | Viewport / device | Use |
|---------|-------------------|-----|
| `chromium` | 1280 × 720 | Functional smoke — **not** acceptance size |
| `desktop-reference` | **1920 × 1080** | Reference desktop crops, P2+ visual gates |
| `mobile-chrome` | Pixel 5 (393 × 727, DPR 2.75) | Existing mobile **functional** e2e |
| `mobile-reference` | **390 × 844**, DPR 2 | Compare to `mobile-viewport-top-728x1576.png` |
| `tablet-chrome` | 768 × 1024 | Tablet functional e2e |

Authoritative JSON: [`references/crops/manifest.json`](references/crops/manifest.json) (`playwrightProjects`, `responsiveBehavior`).

E2e guard: [`tests/responsive-viewports.spec.ts`](tests/responsive-viewports.spec.ts) (reference projects only).

#### Shell class contract today (implementation baseline)

| Range | Left nav | Main | Right reg/slip | Notes |
|-------|----------|------|----------------|-------|
| `< md` | hidden → chips | full width | bottom bar + dialogs | Differs from reference mobile |
| `md` – `lg-1` | `SportsSidebar` w-44 | flex-1 | bottom bar + dialogs | Tablet interim |
| `≥ lg` | `lg:w-sb-sidebar` (254px) | flex-1 | `RightRail` 254px | Desktop interim |

**P2** rewrites grid only; **P3+** align sections to reference mobile/desktop behaviors.

### Design specification (P1 foundation — locked pending P2+ visual proof)

Values below are **not** final theme tokens until P1.3–P1.5 are accepted.

| Token / spec | Value | Status |
|--------------|-------|--------|
| `body` font family | Roboto, sans-serif | **MEASURED** (CDP @ 1920×1080) |
| `body` font size | 16px | **MEASURED** |
| Page / body background (reference sample) | `rgb(29, 66, 104)` | **MEASURED** (CDP); PNG gutter **28,66,104** |
| Sidebar / right rail widths in `tokens.css` | **254px / 254px** | **MEASURED** (P1.3) |
| Page background token | `#1c4268` | **INSPECTED** reference DevTools (2026-12-11) |
| Column shell (`nav-mid`) | `#276aa5` | **INSPECTED** |
| CTA green token | `#7eac2f` | **INSPECTED** |
| Hero / game tile tokens | gradient + tile hues | **ESTIMATED** — refine in P5 |
| Base font family / size | Roboto, **16px**, line-height **1.25** | **MEASURED** base (CDP); **line-height ESTIMATED** |
| Compact UI (`--sb-font-size-xs/sm`) | **11px / 12px** | **SCREENSHOT_DERIVED** (reference density); migrate components in P3–P5 |
| Column gaps | **12px** (left–main), **8px** (main–right), gutter **~10px** | **MEASURED** / **SCREENSHOT_DERIVED** (P1.5) |
| Border | **1px**, color **#d1d7db** (containers), **#d4dee8** (list band) | **SCREENSHOT_DERIVED** (P1.5) |
| Radius scale | **0 / 4 / 6 / 8px** + pill | **ESTIMATED** (reference ~4–8px); P1.5 |
| Space scale | **0–24px** on **4px** steps | **ESTIMATED** baseline (P1.5) |
| Layout dimensions | Reference full-page **~146px** chrome above betting grid (PNG); runtime app uses **no** placeholder `SiteChrome` (`--site-header-actual-height: 0px` per USER-CORRECTIONS); hero band **248px** **MEASURED** | **MIXED** (P1.5 + FIX-003) |
| Breakpoints `md` / `lg` | **768px / 1024px** | **VERIFIED** (P1.6) |
| Mobile compare viewport | 390×844 → file crop 728×1576, scale **~1.867** | **PROPOSED** (P1.6); validate in P8 |
| Tablet reference layout | — | **UNVERIFIED** (no reference asset) |

---

## Architecture (approved — preserve)

**Entry point:** [`docs/architecture-blueprint.md`](docs/architecture-blueprint.md) — layers, data flow, boundaries, deferred API work (summarizes this section + audits).

### Styling convention (Tailwind migration — complete 2026-12-11)

- **UI styling** is **Tailwind v4 utilities** in components via `cn()` ([`src/lib/cn.ts`](src/lib/cn.ts)) and `@theme` tokens (e.g. `bg-page`, `text-sm`, `w-sidebar`, `gap-2`) from [`tokens.css`](src/styles/tokens.css) + [`globals.css`](src/app/globals.css). Arbitrary layout sizes may use theme utilities (`h-odds-cell`) or valid `var(--layout-*)` / `var(--color-*)`.
- **`globals.css`** retains only `@import`, `@theme inline`, `body`, and `prefers-reduced-motion` base — **no** section BEM.
- **Do not** reintroduce legacy `.sb-*` layout rules in `globals.css`.
- Keep **`data-ui` / `data-layout-column` / `data-region` / `data-left-collapsed` / `data-right-collapsed`** for tests and layout sync ([`betting-layout-classes.ts`](src/lib/betting-layout-classes.ts) for grid).

### Design tokens — primitives + semantic + Tailwind (2026-12-13)

| Layer | File | Rule |
|-------|------|------|
| Reference archive | [`reference-palette.css`](src/styles/reference-palette.css) | Live-site HSL triplets — **read-only archive**; **not** imported at runtime. |
| **Primitives** | [`primitives.css`](src/styles/primitives.css) | `--palette-*` — each raw color **once**; `[data-theme="default"]` on `<html>`; future themes override primitives only. |
| **Semantic** | [`tokens.css`](src/styles/tokens.css) | `--color-*`, `--layout-*`, `--space-*` → `var(--palette-*)` where applicable; **INSPECTED** provenance in comments. **No** `hsl(var(--gray-*))` refs. |
| **Tailwind** | [`globals.css`](src/app/globals.css) | `@theme inline` maps semantic tokens to utilities (`bg-page`, `text-nav-mid`, …). Components use utilities, not `--primary-10-bg`. |

Import order (after `tailwindcss`): `primitives.css` → `tokens.css`.

Validation: `npm run check:css-vars` (no legacy palette refs in `tokens.css`); optional `npm run test:token-baseline` (computed anchor JSON).

- **Next.js App Router** — Server Components by default; **client islands** for bet slip, odds clicks, registration form, express-day actions, sports filter, hero carousel (`BetSlipProvider`, `OddsCell`, `RegistrationWidget`, `ExpressDaySection`, `SportsNavProvider`, `HeroCarousel`).
- **Data** — Locale-ready JSON under `src/data/{locale}/`. User-facing strings in `src/messages/{locale}.json` via `src/lib/i18n.ts`. No hardcoded user-facing copy in JSX long-term (known exceptions under known issues).
- **Services** — Typed async repositories under `src/repositories/`; orchestration in `src/services/`. UI must not import JSON directly in client modules.
- **Theme** — `reference-palette.css` + semantic `tokens.css` + `@theme inline` in `globals.css` (see **Two-layer color theme**).
- **i18n** — Structure for multiple locales later; `Locale` type and `en` catalog only today.
- **Branding** — Centralized branding config **planned** (`src/config/branding.ts` or messages extension); not blocking P1 documentation.

### Folder layout (actual)

```
src/
  app/                    # root layout, redirect /, [locale]/(betting) & [locale]/(statistic) routes, globals.css, favicon
  actions/                # server actions (client-callable data boundaries)
  components/
    layout/               # shell/, sports-nav/, betting-panel/, mobile/
    dashboard/            # BettingDashboard, FilteredBettingDashboard, rows, odds, express-day
    results/              # ResultsPageView, ResultsSidebar, ResultsProvider, tables
    statistic/            # StatisticShell, StatisticSidebar, sports strip, matches/tournament/rating views
    sections/             # BettingSections (Server async section wrappers)
    sports/               # SportsNavProvider
    bet-slip/             # BetSlipProvider, BetSlipPanel
    registration/         # RegistrationWidget
    promo/                # HomeHeroBlock, HeroCarousel, game cards, top events
    a11y/                 # SkipLink
  data/en/                # dashboard-feed, sports-menu, top-events, express-day, home-hero
  lib/                    # i18n, filter-dashboard
  messages/en.json
  repositories/
  services/               # getHomePageData
  styles/tokens.css
  types/sportbook.ts
references/               # desktop.png, mobile.webp, reference-html.md, crops/, assets/ (read-only)...
tests/
.github/workflows/playwright.yml
```

**Created (P1.2):** [`references/crops/`](references/crops/) — manifest + PNG crops.

**Created (P8.0):** [`references/user-intake/`](references/user-intake/) — user screen-share archive + manifest schema.

**Planned (not created yet):** `src/config/branding.ts`; **`public/assets/`** — runtime copies of task-selected files from `references/assets/` (populated during P3+ micro-tasks).

### Home page data flow

`src/app/[locale]/(betting)/layout.tsx` → `getBettingShellData(locale)` → `SportbookShell` (sidebars + rails); route `page.tsx` files compose `mainContent` (`BettingSections`, live detail, or results). Client state: in-memory bet slip (clears on refresh). `/statistic` uses `src/app/[locale]/(statistic)/statistic/layout.tsx` → `StatisticShell`.

---

## Implementation inventory

| Area | Files |
|------|--------|
| Theme | `src/styles/reference-palette.css`, `src/styles/tokens.css`, `src/app/globals.css` |
| Types | `src/types/sportbook.ts` |
| Data | `sports-menu.json`, `favorite-matches.json`, `recommended.json`, `top-competitions.json`, `top-games.json`, `dashboard-feed.json`, `top-events.json`, `express-day.json`, `home-hero.json`, `betting-panel-favorite-bets.json`, `betting-panel-mobile-app.json` |
| i18n | `src/messages/en.json`, `src/lib/i18n.ts` |
| Repositories | `sports-menu`, `favorite-matches`, `recommended`, `top-competitions`, `top-games`, `dashboard`, `top-events`, `express-day`, `home-hero`, `betting-panel-favorite-bets`, `betting-panel-mobile-app` |
| Services | `src/services/home-page.service.ts` |
| Layout UI | `sportbook-shell.tsx`, `site-chrome.tsx`, `betting-layout-grid.tsx`, `left-sidebar-shell.tsx`, `left-sidebar-provider.tsx`, `left-sidebar-collapse-button.tsx`, `left-sidebar-grid-sync.tsx`, `left-sidebar-deck-section.tsx`, `favorite-matches-section.tsx`, `recommended-section.tsx`, `top-competitions-section.tsx`, `top-games-section.tsx`, `left-sidebar-sports-menu-tabs.tsx`, `left-sidebar-live-menu-header.tsx`, `left-sidebar-sports-tree.tsx`, `deck-match-card.tsx`, `mobile-icon-rail.tsx`, `mobile-edge-rail.tsx`, `mobile-sheet.tsx`, `mobile-header-actions.tsx`, `mobile-bottom-bar.tsx` (tablet), `sports-sidebar.tsx`, `right-rail.tsx`, `right-rail-provider.tsx`, `right-rail-collapse-button.tsx`, `right-rail-collapsed-edge.tsx`, `right-rail-grid-sync.tsx`, `right-rail-mobile-app-widget.tsx` (**P4** `sb-right-rail`) |
| Dashboard UI | `betting-dashboard.tsx`, `filtered-betting-dashboard.tsx`, `match-dashboard-toolbar.tsx`, `match-dashboard-shell.tsx`, `championship-group.tsx`, `event-row.tsx`, `event-row-controls.tsx`, `event-action-bar.tsx`, `odds-cell.tsx`, `express-day-section.tsx`, `express-day-panel.tsx` |
| Client islands | `bet-slip-provider.tsx`, `bet-slip-panel.tsx`, `registration-widget.tsx`, `registration-phone-mega-field.tsx`, `registration-one-click-fields.tsx`, `sports-nav-provider.tsx`, `hero-carousel.tsx` |
| Promo | `top-events-strip.tsx`, `hero-banner.tsx`, `game-cards-strip.tsx`, `home-hero-block.tsx` (P5.1–P5.2 `sb-main-hero*`) |
| P5 e2e | `main-hero-container.spec.ts`, `main-hero-reference-chrome.spec.ts`, `top-events-strip.spec.ts`, `reference-compare/main-hero-crop.spec.ts` |

---

## Visual and functional acceptance status (P0.6 reclassification)

**Legend:** **IMPLEMENTED** = behavior or structure exists in code; **PARTIAL** = exists but visually or structurally off-reference; **NOT_STARTED** = not attempted; **VISUALLY_VERIFIED** / **ACCEPTED** = only after reference comparison + user approval. **None** of the UI areas below are **ACCEPTED**.

| Area | Architecture / mock | Visual clone vs reference |
|------|---------------------|---------------------------|
| Project foundation (Next, TS, lint, Playwright) | **IMPLEMENTED** | N/A |
| JSON, types, repos, `getHomePageData`, i18n | **IMPLEMENTED** | N/A |
| Theme tokens | **IMPLEMENTED** | **PARTIAL** — P1.3 locks page/sidebar/CTA/rails; hero/game/typography still **ESTIMATED** |
| Global page background / base typography | **PARTIAL** | **PARTIAL** |
| Three-column desktop shell | **PARTIAL** | **PARTIAL** — P2 geometry done; ~89% crop diff vs reference |
| Mobile / tablet shell | **PARTIAL** | **PARTIAL** — P2.4 icon rail + edge slip; tablet interim unchanged; pixel verify P2.5/P8 |
| Left sidebar (full reference sections) | **PARTIAL** | **PARTIAL** — **P3.1–P3.12** structural gates done (~**47%** sidebar-top crop match); deep tree/champs polish open |
| Right sidebar (registration + bet slip) | **IMPLEMENTED** | **PARTIAL** — **P4.3b/P4.4** reference-guided reg+coupon; scroll widgets **NOT_STARTED** |
| Hero / carousel | **IMPLEMENTED** | **PARTIAL** — **P5.1** Serie A WEBP @ **248px**; crop band ~**15%** match (nav/width variance) |
| Game cards strip | **IMPLEMENTED** | **PARTIAL** — **P5.2** compact strip; tiles **PLACEHOLDER** |
| Top events strip | **IMPLEMENTED** | **PARTIAL** — **P5.3** in main below hero; chip art **PLACEHOLDER** |
| Match listing (league group, row, odds) | **IMPLEMENTED** | **PARTIAL** — **P5.4–P5.8** toolbar, 7-col odds, crests; crop **~34%** champ band |
| Sports filter (client) | **IMPLEMENTED** | **PARTIAL** |
| Express / accumulator (bottom main) | **PARTIAL** | **PARTIAL** — single section vs **two** side-by-side panels |
| Mock registration / place bet | **IMPLEMENTED** | N/A (mock scope) |
| Deep links / sports tree routing | **NOT_STARTED** | N/A |
| Reference visual QA (vs `references/*.png`) | **NOT_STARTED** | **NOT_STARTED** |
| Playwright `visual-home` snapshots | **IMPLEMENTED** | **Regression only** — not visual acceptance |

**Paused until visual micro-tasks are approved:** feature polish, new interactions, routing, git strategy (unless user requests).

---

## Active roadmap (P0–P8) — micro-task registry

Statuses: `NOT_STARTED` | `PLANNED` | `APPROVED` | `IN_PROGRESS` | `PARTIAL` | `IMPLEMENTED` | `VISUALLY_VERIFIED` | `ACCEPTED` | `BLOCKED`

| Phase | Scope | Status |
|-------|--------|--------|
| **P0** | Existing project recovery | **PARTIAL** |
| P0.1 | Read AGENTS + Master Instruction | **ACCEPTED** |
| P0.2 | Verify packages and config | **IMPLEMENTED** (no re-run this task) |
| P0.3 | Audit components and data architecture | **IMPLEMENTED** |
| P0.4 | Git boundaries | **IMPLEMENTED** (documented below) |
| P0.5 | Validation baseline (technical) | **IMPLEMENTED** (last run 2026-12-10) |
| P0.6 | Reclassify UI vs reference | **ACCEPTED** (this update) |
| **P1** | Reference and design foundation | **ACCEPTED** (design tokens + spec; visual proof deferred to P2+) |
| P1.1 | Reference inventory + AGENTS correction | **ACCEPTED** |
| P1.2 | Measurement lock (incl. mobile.webp dimensions) | **ACCEPTED** |
| P1.3 | Correct color tokens vs measured sample | **ACCEPTED** |
| P1.4 | Typography tokens | **ACCEPTED** |
| P1.5 | Spacing, borders, radius, dimensions | **ACCEPTED** |
| P1.6 | Responsive layout specifications | **ACCEPTED** |
| **P2** | Global layout only (placeholders) | **ACCEPTED** (shell geometry; **not** visual clone) |
| P2.1 | Page background and base styles | **IMPLEMENTED** (not visually verified vs reference) |
| P2.2 | Three-column desktop layout | **IMPLEMENTED** (not visually verified vs reference) |
| P2.3 | Sidebar/main widths and column gaps | **IMPLEMENTED** (dual gutters in P2.2 CSS) |
| P2.4 | Mobile and tablet layout shell | **IMPLEMENTED** (icon rail + edge strip; not visually verified) |
| P2.5 | Global layout visual comparison | **ACCEPTED** (harness + measured diffs; clone **NOT_ACCEPTED**) |
| **P3** | Left sidebar (complete before P4) | **PARTIAL** |
| P3.1 | Left sidebar container and base styling | **ACCEPTED** (container metrics verified; P3.2–P3.10 out of P3.1 gate) |
| P3.2 | Collapse control | **ACCEPTED** (collapse + **lg** hover peek / **Pin block**) |
| P3.3 | Favorite matches section | **ACCEPTED** (row chrome + match sublist mock; not P3.12 pixel gate) |
| P3.4 | Recommended section | **ACCEPTED** (row chrome + mock expanded body; expanded reference body not crop-verified) |
| P3.5 | Top competitions section | **ACCEPTED** (row chrome + champ list mock; not P3.12 pixel gate) |
| P3.6 | Top Games + featured match card | **ACCEPTED** (reference cricket data + carousel; structural/mock gate) |
| P3.8 | LIVE / SPORTS menu tabs | **ACCEPTED** (bottom tabs + live All/stream header; structural gate) |
| P3.9 | Sports tree row icons + counts | **ACCEPTED** (authorized glyphs + inset rows; structural gate) |
| P3.10 | Sports row expand toggles | **ACCEPTED** (per-row Maximize/Collapse; mock body when no children) |
| P3.11 | Mobile collapsed icon rail | **ACCEPTED** (sport SVG icons @ 48px rail; mobile-reference) |
| P3.12 | Full left-sidebar crop compare | **ACCEPTED** (harness + measured ~53% diff; clone **NOT_ACCEPTED**) |
| **P4** | Right sidebar | **IN_PROGRESS** |
| P4.1 | Right rail container + registration/coupon chrome | **ACCEPTED** (254px + 2 reg tabs; **By phone** default; Bet slip / My bets; structural gate) |
| P4.2 | Right rail collapse + collapsed edge | **ACCEPTED** (48px rail; vertical REG/Bet slip; click expand; single chevron on toggle) |
| P4.3 | Registration form fields (phone mega + one-click) | **ACCEPTED** (IN +91, SMS; structural gate) |
| P4.3b | Registration reference chrome (user images) | **IMPLEMENTED** (tabs, promo, REGISTER, bonus ribbon) |
| P4.4 | Coupon / bet slip reference chrome | **IMPLEMENTED** (nav tabs, settings, empty copy) |
| P4.5 | Right-rail “Bet on the favorite” widget | **IMPLEMENTED** (carousel + add to slip; structural gate) |
| P4.6 | Save / Load bet slip | **IMPLEMENTED** (`coupon-save-load`, localStorage mock; `bet-slip-save-load.spec`) |
| P4.7 | Mobile app promo block | **IMPLEMENTED** (Android/iOS tabs, QR mock, closable + `localStorage`; structural gate) |
| **P5** | Middle content (per-section micro-tasks) | **IN_PROGRESS** |
| P5.1 | Main hero carousel band (248px) | **IMPLEMENTED** (overlay nav/dots; Serie A copy; structural gate) |
| P5.2 | Compact game cards strip | **IMPLEMENTED** (no heading; placeholder thumbs; structural gate) |
| P5.3 | Top events strip (main column) | **IMPLEMENTED** (reference band + league chips; placeholder ball art) |
| P5.4 | Match listing density | **IMPLEMENTED** (stacked teams, 44×28 odds, markets head @ lg; `match-listing-density.spec`) |
| P5.5 | Match listing reference chrome | **IMPLEMENTED** (action bar SVGs, pin/favorite, live minute, champ icon; `match-listing-reference-chrome.spec`) |
| P5.6 | Match feed crop compare | **IMPLEMENTED** (`desktop-main-match-feed` **1254×300**; measured **~21%** match post-P5.7) |
| P5.7 | Match listing polish + champ band crop | **IMPLEMENTED** (dashboard toolbar, `1/X/2` head, tokens; band **~35%** match) |
| P5.8 | Extended markets + team crests | **IMPLEMENTED** (1X/12/2X + `+5`, flags, `match-listing-extended-markets.spec`) |
| **P6** | Bottom accumulator panels (main column) | **PARTIAL** — reference chrome + crop **P6.1** ~**38%** match; clone **NOT_ACCEPTED** |
| **P7** | Integration verification | **IMPLEMENTED** (`npm run verify`; `tests/p7-integration.spec.ts`) |
| **P8** | User-guided visual match (image-to-code) | **IN_PROGRESS** |
| P8.0 | Intake folder + standing workflow (this section) | **IMPLEMENTED** |
| P8.1+ | Per user screen-share micro-tasks | **NOT_STARTED** (await first attached screen) |

### Historical mapping (original 10 phases)

| Old phase | Maps to |
|-----------|---------|
| 0 Reference audit | P0 + P1 |
| 1 Foundation | P0 (technical) |
| 2 Theme | P1.3–P1.5 |
| 3 Data layer | Preserved architecture (complete) |
| 4–8 UI sections | P2–P6 (visual re-implementation) |
| 9–10 QA | P8 (+ ongoing per micro-task) |

---

## P8 — User screen-share → UI match (standing workflow)

**Defaults (locked 2026-12-11):** desktop compare **1920×1080**, DPR **1** (`desktop-reference`); every shared image archived under [`references/user-intake/`](references/user-intake/) + [`manifest.json`](references/user-intake/manifest.json).

**Anti-rework prompts:** [`references/P8-CHAT-PROMPT.md`](references/P8-CHAT-PROMPT.md) · [`references/IDE-AGENT-SETUP.md`](references/IDE-AGENT-SETUP.md) (Cursor + Antigravity paths).

**IDE rules (same P8 gates):** Antigravity [`.agents/rules/`](.agents/rules/) (`trigger: always_on`) + skill [`.agents/skills/p8-visual-refinement/SKILL.md`](.agents/skills/p8-visual-refinement/SKILL.md); Cursor [`.cursor/rules/*.mdc`](.cursor/rules/) (`alwaysApply: true`). Turn A font/color CDP diff before `go`.

### Agent screenshot rule (Cursor + Antigravity)

Permanent screenshot-driven refinement: [`.agents/rules/visual-refinement.md`](.agents/rules/visual-refinement.md) / [`.cursor/rules/visual-refinement.mdc`](.cursor/rules/visual-refinement.mdc). **P8 micro-task IDs, intake manifest, npm gates, and ACCEPTED status remain in this section** — IDE rules define behavior only and do not replace the roadmap registry.

### When the user sends an image (or “ye match karo” / “next screen” / “P8” with little else)

Treat as the **next P8.n micro-task** without re-asking stack or process:

1. **Stack:** Next.js + Tailwind v4 utilities in TSX (`cn()`), tokens in [`tokens.css`](src/styles/tokens.css) / `@theme` — **no** new BEM in [`globals.css`](src/app/globals.css).
2. **Evidence:** User intake image + [`references/desktop.png`](references/desktop.png) / crops **beat** live site; map assets from [`references/assets/`](references/assets/) when visibly verified → copy to `public/assets/`.
3. **Scope:** One UI **region** per image; map to existing [`src/components/`](src/components/) — preserve `getHomePageData`, client islands, i18n, `data-ui` / `data-layout-column` / collapse grid attrs.
4. **Intake:** Save PNG as `references/user-intake/p8-NN-<region>.png`; append manifest entry (`id`, `region`, `componentTargets`, `status`).
5. **Validate:** `npm run check` every P8.n; section Playwright if exists; `npm run verify` when layout/colors may affect reference crops; report **deltas vs intake image** — **not** “green build” acceptance.
6. **Gate:** Mark **ACCEPTED** only on **user approval**; then advance to P8.(n+1).

### Suggested desktop section queue (override if image shows another region)

Site header → left sidebar deck → hero / games / TOP-EVENTS → match dashboard → right rail → express panels → mobile (only when user says mobile).

### npm

| Script | Use |
|--------|-----|
| `test:p8-intake` | User-intake compare specs (when manifest entry has `compareTarget`) |

---

## Visual comparison protocol

- **Primary targets:** pre-cut crops in [`references/crops/`](references/crops/) per [`manifest.json`](references/crops/manifest.json); full files only when a task explicitly requires scroll capture.
- **Desktop viewport:** 1920×1080, DPR 1, Chromium (see manifest `compareViewports.desktop`).
- **Mobile viewport:** logical 390×844, DPR 2, compared against `mobile-viewport-top-728x1576.png` until mapping is **VISUALLY_VERIFIED** (P1.6 / P8).
- **Stabilize:** reduced motion, fixed carousel index, consistent mock data.
- **Do not** use [`tests/__snapshots__/`](tests/__snapshots__) as acceptance; those are app self-regression only.
- **Do not** claim pixel-perfect without section-level evidence.
- Replacing placeholders with task-matched **`references/assets/`** files may improve crop diffs; acceptance rules and regression ceilings are unchanged.

### P2.5 reference crop comparison (measured 2026-12-10)

Harness: [`tests/reference-compare/`](tests/reference-compare/) · run `npm run test:reference-compare`.

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-viewport-1920x1080` | **0.894** | ~10.6% | **MEASURED** — high diff (chrome, content, assets) |
| `desktop-betting-below-header` | **0.886** | ~11.4% | **MEASURED** |
| `mobile-viewport-top-728x1576` | **0.858** | ~14.2% | **MEASURED** |

Method: resize screenshots to crop size, RGB sum threshold **42**, Playwright `@desktop-reference` / `@mobile-reference`. Diff PNGs attached in HTML report. Tests enforce **regression ceilings** only (not acceptance).

### P3.12 left sidebar crop (measured 2026-12-10)

Harness: [`tests/reference-compare/left-sidebar-crop.spec.ts`](tests/reference-compare/left-sidebar-crop.spec.ts) · included in `npm run test:reference-compare`.

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-left-sidebar-top` | **0.529** | ~47.1% | **MEASURED** — better than full viewport; y-offset vs full-page ref (manifest y=88 vs app below `SiteChrome`) |

Method: stabilize expanded deck rows → **`[data-sb="left-sidebar"]` element screenshot** → top **254×380** slice resized to manifest → same RGB threshold **42**. Report: `test-results/reference-compare/p312-left-sidebar-report.json`. Regression ceiling **0.55** (not acceptance).

**Left sidebar visual clone (crop):** **NOT_ACCEPTED** — left column **P3 gate complete**; proceed **P4** right sidebar.

### P5.1 main hero crop (measured 2026-12-10)

Harness: [`tests/reference-compare/main-hero-crop.spec.ts`](tests/reference-compare/main-hero-crop.spec.ts) · included in `npm run test:reference-compare`.

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-main-hero` (banner band **190px**) | **0.849** | ~15.1% | **MEASURED** — user CDN Serie A WEBP; overlay nav/dots + game footer excluded from band compare |

Method: `prefers-reduced-motion` + **`[data-sb="main-hero"]` screenshot** vs reference crop top band **1254×190** → RGB threshold **42**. Asset: `public/assets/promo/hero-serie-a-1440x248.webp` (from user URL). Report: `test-results/reference-compare/p51-main-hero-report.json`. Regression ceiling **0.9** (not acceptance).

**Global layout visual clone:** **NOT_ACCEPTED**.

### P6.1 express panels crop (measured 2026-12-11, crop corrected + chrome polish)

Harness: [`tests/reference-compare/express-panels-crop.spec.ts`](tests/reference-compare/express-panels-crop.spec.ts) · included in `npm run test:reference-compare`. Structural gate: [`tests/express-panels-reference-chrome.spec.ts`](tests/express-panels-reference-chrome.spec.ts).

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-express-panels` **1254×260** @ ref **y=5780** | **0.624** | ~37.6% | **MEASURED** — manifest crop realigned to dual accumulator band; navy header, stepper, leg rows |

Method: `prefers-reduced-motion` + scroll **`[data-sb="express-panels"]` into view** → element screenshot → top slice resized to manifest **1254×260** → RGB threshold **42**. Report: `test-results/reference-compare/p61-express-panels-report.json`. Regression ceiling **0.64** (not acceptance). Prior **y=820** crop compared match listing — **obsolete**.

**Express panels visual clone (crop):** **NOT_ACCEPTED** — structural **P6** gate + measured baseline; polish via **P5.5+** / asset swaps as needed.

### P5.6 match feed crop (measured 2026-12-11)

Harness: [`tests/reference-compare/match-feed-crop.spec.ts`](tests/reference-compare/match-feed-crop.spec.ts) · included in `npm run test:reference-compare`.

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-main-match-feed` **1254×300** | **0.789** | ~21.1% | **MEASURED** — includes TOP-EVENTS tail + toolbar; target **`[data-sb="match-dashboard"]`** post-P5.7 |

Method: `prefers-reduced-motion` + **`[data-sb="match-dashboard"]` screenshot** → top slice resized to manifest → RGB threshold **42**. Report: `test-results/reference-compare/p56-match-feed-report.json`. Regression ceiling **0.8** (not acceptance).

**Match listing visual clone (crop):** **NOT_ACCEPTED** — regression baseline for further **P5.8+** polish.

### P5.7 match champ band crop (measured 2026-12-11)

Harness: [`tests/reference-compare/match-champ-band-crop.spec.ts`](tests/reference-compare/match-champ-band-crop.spec.ts) · included in `npm run test:reference-compare`.

| Crop ID | Diff pixel ratio | Match ~% | Status |
|---------|------------------|----------|--------|
| `desktop-match-champ-band` **1254×250** | **0.65** | ~35% | **MEASURED** — toolbar + champ row vs ref `y=578`; content differs (UEFA mock vs reference cricket) |

Method: `prefers-reduced-motion` + **`[data-sb="match-dashboard"]` screenshot** → top slice **1254×250** → RGB threshold **42**. Report: `test-results/reference-compare/p57-match-champ-band-report.json`. Ceiling **0.67** (not acceptance).

**P5.6 note:** `match-feed-crop` now targets **`match-dashboard`** stack; remeasured **~21%** match (`diffPixelRatio` **0.789**), ceiling **0.8**.

### P3.1 container verification (2026-12-10)

**Scope:** `LeftSidebarShell` column only — width/position, background, borders, inner padding, alignment with main, responsive shell. **Exclude** P3.2–P3.10 UI (collapse control, deck sections, tabs, icons, featured card, sports-tree fidelity) from P3.1 acceptance.

**Method:** Playwright computed layout + styles @ `desktop-reference` / `tablet-chrome` — [`tests/left-sidebar-container.spec.ts`](tests/left-sidebar-container.spec.ts). **Do not** use full-sidebar pixel diff vs `desktop-left-sidebar-top` as P3.1 acceptance (crop includes future-task content).

| Check | Target | Measured (local) | Status |
|-------|--------|------------------|--------|
| Desktop width | **254px** | **254px** | **PASS** |
| Gap to main | **~12px** | **12px** | **PASS** |
| Top align vs main | **0px** | **0px** | **PASS** |
| Aside background | **rgb(39,106,165)** | match | **PASS** |
| Aside border | none | **0px** top | **PASS** |
| Inner padding | **4 / 8 / 8 / 8px** | match (`--sb-space-1/2`) | **PASS** |
| Tablet width | **w-44 (~176px)** interim | **176px** (after fix) | **PASS** |
| Mobile desktop aside | hidden | hidden; icon rail shown | **PASS** |

**P3.1 correction applied:** tablet `md` width was `w-full` (**~752px** @ 768) — fixed to **`md:w-44`** per shell contract (geometry only).

**P3.12 note:** full-page crop y=**88** includes reference chrome band; harness compares **app sidebar element** (below `SiteChrome`). Further pixel work is optional polish, not blocking **P4**.

---

## npm scripts

| Script | Command |
|--------|---------|
| `dev` | `next dev` |
| `build` | `next build` |
| `start` | `next start` |
| `lint` | `eslint .` |
| `typecheck` | `tsc --noEmit` |
| `test:e2e` | `playwright test` |
| `test:reference-compare` | `reference-compare` layout crops @ reference viewports |
| `test:integration` | P7 cross-shell smoke @ `desktop-reference` / `mobile-reference` / `tablet-chrome` |
| `verify` | `check` + `test:integration` + `test:reference-compare` |
| `test:p8-intake` | User screen-share intake compare (`tests/reference-compare/user-intake-crop.spec.ts`) |
| `check` | `lint` + `typecheck` + `build` |

---

## Validation

_Last technical run: 2026-12-11, local `D:\Work\office\sportbook`. **Visual acceptance: not claimed.**_

| Command | Result | Notes |
|---------|--------|--------|
| `npm run lint` | **pass** | Via `npm run check` |
| `npm run typecheck` | **pass** | Via `npm run check` |
| `npm run build` | **pass** | Next.js 16.5.1 Turbopack |
| `npm run check` | **pass** | lint + typecheck + build |
| `npm run verify` | **pass** | check + P7 integration (4 tests) + reference-compare (8 tests) |
| `npm run test:e2e` | **partial** | **chromium:** green after hero/foundation fixes; **firefox/webkit/edge** need `npx playwright install` locally |

**Environment notes:** npm warned about unknown `devdir` in npmrc (non-blocking). Local full multi-browser e2e requires `npx playwright install` (CI installs chromium, firefox, webkit).

**E2E coverage:** above plus **`p7-integration`** (service → shell → bet slip / express / save-load); `visual-home` snapshots refreshed (chromium, mobile-chrome, tablet-chrome) — **regression only**.

**P7 report:** `test-results/integration/p7-integration-report.json` (structural integration, not visual acceptance).

**Not run / not claimed:** pixel diff vs full `references/desktop.png` / `mobile.webp`, performance budgets, full WCAG audit, cross-browser pass on machines without all Playwright browsers.

---

## Git boundaries

| Item | Status |
|------|--------|
| Repository root | `D:\Work\office\sportbook` (`git rev-parse --show-toplevel`) |
| Default branch | `main` |
| Remote | `origin` → `https://github.com/ydvmukesh/sportbook.git` (verify with `git remote -v`) |
| `.gitignore` | Ignores `node_modules`, `.next/`, `test-results/`, playwright reports, `.env*` |
| CI | [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) — lint, typecheck, CSS vars, import boundaries, build, Playwright on push/PR to `main` |

---

## Decisions log

| Date | Decision |
|------|----------|
| 2026-12-10 | Greenfield `sportbook`; stack Next 16 + React 19 + TS strict + Tailwind 4 + Playwright |
| 2026-12-10 | References under `references/`; HTML is structure guide only |
| 2026-12-10 | Data layer + mock client islands implemented (historical tranches) |
| 2026-12-10 | E2E: scope `W1` to UEFA row; odds `aria-label` includes `match.vs` |
| 2026-12-10 | Tablet `md`: sidebar from 768px; mobile chip nav `Sports filter` |
| 2026-12-10 | Playwright self-snapshots — regression only, not visual SoT |
| 2026-12-10 | **Master Instruction** adopted: incremental micro-tasks P0–P8; screenshots beat live site if they differ |
| 2026-12-10 | Accumulators at **bottom of main column**, two panels desktop; registration tabs **One-click + By phone** per evidence |
| 2026-12-10 | **P0.6 + P1.1** documentation-only: AGENTS realigned; no code changes |
| 2026-12-10 | **P1.2** measurement lock: mobile 728×12186; crop manifest; PNG gutters y=146 / x≈322 / x≈1593 |
| 2026-12-10 | **P1.3** tokens: page `#1d4268`, sidebar `#276aa5`, CTA `#31cd56`, rails **254px**; `body` uses page bg |
| 2026-12-10 | **P1.4** `next/font` Roboto; typography CSS vars + Tailwind `text-sb-*` / `font-sb-sans` mappings |
| 2026-12-10 | **P1.5** spacing scale, border/radius tokens, layout heights **146** / **248**; Tailwind `spacing-sb-*`, `radius-sb-*` |
| 2026-12-10 | **P1.6** responsive spec; `desktop-reference` / `mobile-reference` Playwright projects; mobile reference = icon rail + edge slip |
| 2026-12-10 | **P2.1** `BettingLayoutGrid`, page `bg-sb-page`, main `bg-sb-surface-panel`, 254px grid tracks @ `lg` |
| 2026-12-10 | **P2.2** 5-track grid (12px + 8px gutters), `SiteChrome` min-height 146px, max-width 1920 shell |
| 2026-12-10 | **P2.4** mobile 3-track shell (48+main+44), vertical edge reg/slip; tablet keeps sidebar + bottom bar |
| 2026-12-10 | **P2.5** reference crop compare harness; measured diff ~89% desktop / ~86% mobile viewport |
| 2026-12-10 | Removed `--breakpoint-sb-*` from `@theme` (broke Tailwind v4 production `@media` codegen) |
| 2026-12-10 | **Reference assets** permanent instruction added to AGENTS (`references/assets/`); roadmap unchanged; next task **P3.1** |
| 2026-12-10 | **P3.1** `LeftSidebarShell` + inset surface tokens; crop `desktop-left-sidebar-top`; icons **PLACEHOLDER** |
| 2026-12-10 | **P3.1 correction** — sports tree on blue; toolbar reserve (**P3.2**); crop for **P3.12** only |
| 2026-12-10 | **P3.1 verification** — container-only metrics; tablet **w-44** fix; removed full-sidebar diff as P3.1 gate |
| 2026-12-10 | **P3.1 ACCEPTED** (user) — next **P3.2** collapse control |
| 2026-12-10 | **P3.2** collapse toggle + **48px** collapsed track; icons from `references/assets/` chevron-double (runtime copy in `public/assets/ui/`) |
| 2026-12-10 | **P3.2 correction** — @ `lg+`, collapsed + hover shows **254px** flyout over main (grid stays **48px**); tablet/mobile unchanged |
| 2026-12-10 | **P3.2 correction** — hover peek restores full expanded chrome (« **Collapse block** + tree) in overlay panel |
| 2026-12-10 | **P3.2 ACCEPTED** (user) — **Pin block** on hover peek |
| 2026-12-10 | **P3.3** favorite matches deck row; star/angle icons from `references/assets/` |
| 2026-12-10 | **Sidebar tooltips** — `@radix-ui/react-tooltip`; `SbTooltip` on collapse rail + deck angle toggles (Maximize/Collapse) |
| 2026-12-10 | **P3.2 hover peek fix** — collapsed @ lg: full `.sb-left-sidebar__panel` 254px overlay (toolbar position stable; not flyout-only absolute) |
| 2026-12-10 | **P3.3 deck primitive** — `LeftSidebarDeckSection` (title, icon, toggle, `children`); favorites refactored; P3.4–P3.7 reuse pattern |
| 2026-12-10 | **P3.4** Recommended deck row; thumbs-up icon (`references/assets/imgi_347`); mock quick-game links body |
| 2026-12-10 | **P3.4 ACCEPTED** (gate) — structural row + collapsible + tooltips; expanded game-link body **mock** until reference expanded evidence / P3.12 |
| 2026-12-10 | **P3.3 ACCEPTED** (gate) — same structural bar as P3.4; favorites sublist mock |
| 2026-12-10 | **P3.5** top competitions deck row; trophy icon from `references/assets/imgi_348`; mock champ list |
| 2026-12-10 | **P3.5 ACCEPTED** (gate) — structural row + collapsible + mock championship list |
| 2026-12-10 | **P3.6** Top Games deck row; award icon `references/assets/imgi_350`; carousel stepper + featured match inset card |
| 2026-12-10 | **Deck mock data** aligned to reference screenshots — cricket recommended/top games, 10 top champs + flags, empty favorites hint |
| 2026-12-10 | **P3.6 ACCEPTED**; **P3.8** LIVE/SPORTS bottom tabs + live All/stream subheader (`sports-menu-live-meta.json`) |
| 2026-12-10 | **P3.8 ACCEPTED**; **P3.9/P3.10** sport row icons (`iconToken`), counts, inset rows, expand toggles |
| 2026-12-10 | **P3.9/P3.10 ACCEPTED**; **P3.11** mobile icon rail uses `SidebarSportIcon` + selection chrome |
| 2026-12-10 | **P3.11 ACCEPTED**; **P3.12** `left-sidebar-crop.spec` — measured diff **0.529** vs `desktop-left-sidebar-top` |
| 2026-12-10 | **P4.1** `sb-right-rail` @ **254px**; registration **By phone** + **One-click** (icons `imgi_540`/`imgi_541`); coupon **Bet slip** / **My bets** tabs |
| 2026-12-10 | **P4.1 ACCEPTED** @ structural gate (user delegate); **P4.2** right collapse + `data-sb-right-collapsed` grid; `right-rail-collapse.spec` |
| 2026-12-10 | **P4.2 correction** — collapsed vertical edge + **Collapse/Expand** toggle; strip click expands only; hover peek removed on right |
| 2026-12-10 | **P4.3** phone mega (+91 / `flag-in.svg`); SMS delivery select; one-click country/currency mocks |
| 2026-12-10 | **P4.3b/P4.4** user reference images — reg promo/REGISTER/bonus; coupon nav strip + settings + empty copy |
| 2026-12-10 | **P4.5** `right-rail-favorite-bet` carousel; `icon-coupon-champ.svg`; mock SA vs Bangladesh |
| 2026-12-10 | **P5.1** `sb-main-hero` **248px** band; overlay arrows/dots; Serie A reference copy + green CTA |
| 2026-12-10 | **P5.2** `sb-main-game-strip` compact row (no heading); game thumbs **PLACEHOLDER** |
| 2026-12-10 | **P5.1 asset** Serie A banner WEBP (user CDN URL) → `public/assets/promo/hero-serie-a-1440x248.webp` |
| 2026-12-10 | **P5.3** TOP-EVENTS moved to **main** below hero; UCL/EPL/La Liga+ chips; `--sb-layout-top-events-height` **86px** |
| 2026-12-11 | **P5.8** double-chance columns + `+5`; team crest webps `team-eng-16` / `team-ger-16` from `references/assets` |
| 2026-12-11 | **P5.7** match dashboard toolbar + champ band crop **~35%** match (`diffPixelRatio` **0.65**) |
| 2026-12-11 | **P5.6** `desktop-main-match-feed` crop harness; remeasured **~21%** post-toolbar (`diffPixelRatio` **0.789**) |
| 2026-12-11 | **P5.5** match row controls + 5-icon action bar (`imgi_515–524`); `liveMinute`; champ trophy icon |
| 2026-12-11 | **P5.4** match feed `sb-match-*` density (52px rows, 44×28 odds, stacked teams, W1/X/W2 head @ lg) |
| 2026-12-11 | **P4.7** `download-apps-widget` mock — Android/iOS tabs, phone+QR art (`imgi_553`/`554`), dismiss → `localStorage` |
| 2026-12-11 | **P6.1** `desktop-express-panels` crop harness; measured **~24.5%** match (`diffPixelRatio` **0.755**) @ obsolete **y=820** |
| 2026-12-11 | **P6.1 correction** — crop **y=5780** + reference express chrome (stepper, leg crests, bonus/overall, green CTA); **~37.6%** match (`diffPixelRatio` **0.624**) |
| 2026-12-11 | **P6** dual `sb-express-panel` Live/Sports; JSON `panels[]`; grid 2-col @ lg |
| 2026-12-11 | **P7** `npm run verify`; `p7-integration.spec.ts`; foundation/cross-browser hero assertions; `visual-home` snapshot refresh |
| 2026-12-11 | **Tailwind migration** — BEM `globals.css` → utilities in components; `cn()` + `betting-layout-classes.ts`; `globals.css` ~85 lines |
| 2026-12-11 | **P8.0** user-intake standing workflow; desktop-default screen-share → image-to-code micro-tasks |
| 2026-12-11 | **Reference palette** — full HSL export in `reference-palette.css`; `--sb-color-*` remapped in `tokens.css` |
| 2026-12-11 | **Inspected hex** — semantic colors in `tokens.css` overridden from reference DevTools (body, sidebar, odds, CTA) |
| 2026-12-11 | **P4.6** Save/Load coupon → `localStorage` key `sportbook:coupon:v1` |
| 2026-12-11 | **P8 Cursor rule** — [`.cursor/rules/visual-refinement.mdc`](.cursor/rules/visual-refinement.mdc) `alwaysApply: true`; AGENTS remains roadmap SoT |
| 2026-12-12 | **User corrections registry** — [`references/USER-CORRECTIONS.md`](references/USER-CORRECTIONS.md) + [`.cursor/rules/user-corrections.mdc`](.cursor/rules/user-corrections.mdc) `alwaysApply`; P8 sidebar/right-rail/token locks so user need not repeat manually |
| 2026-12-13 | **P8 anti-rework** — [`references/P8-CHAT-PROMPT.md`](references/P8-CHAT-PROMPT.md), `p8-chat-prompt.mdc`, `p8-typography-color.mdc`; Turn A font/color CDP diff; chat INSPECTED row 0; intake **P8.9** country dropdown |
| 2026-12-22 | **Architecture-first batch** — route identity + catch-all live URLs, REL/FDATA/FOUNDATION seams, DOC-001 traceability v2, CI-002 Node 22; `AGENTS.md` git/checkpoint sync (OD-07 hex still OPEN) |

---

## Known issues, limitations, and blockers

- UI resembles a **generic dashboard**, not the reference clone — active correction via P1–P8.
- Right rail **P4.1–P4.2** — structural chrome only; no right-rail crop harness yet; registration form density not reference-verified.
- Hero, game, and sidebar icons may remain **PLACEHOLDER** until each micro-task maps a verified file from [`references/assets/`](references/assets/).
- Registration and “Place bet” are **mock only** (no backend).
- `tokens.css` sidebar widths and colors are **ESTIMATED** vs **MEASURED** reference.
- Express-day UI may not match **two** side-by-side bottom panels.
- Mobile shell icon rail **P3.11** uses authorized sport glyphs; pixel gate **P3.12** / mobile crop not claimed.
- Mobile compare height **728×1576** crop is **PROPOSED** — use `mobile-reference` project, not `mobile-chrome`, for visual diff.
- Tablet layout **UNVERIFIED** vs reference.
- CDP main width (**~1373**) vs PNG gutter math (**~1255**) — reconcile in **P2.5** visual gate, not by guessing.
- No reference CSS export — many spacing/color values remain **UNVERIFIED**.
- Edge e2e uses local `msedge` channel; skipped in CI.
- **OD-07 OPEN** — `primary-emphasis` primitive (`#246094` in `primitives.css`) vs USER-CORRECTIONS / `hover:bg-primary-emphasis` (`#2c77ba`); see [`docs/remediation/decisions.md`](docs/remediation/decisions.md).
- **Feature pause:** deep sports URL trees (beyond live infra stubs), and broad polish until approved P8 micro-tasks or remediation gates clear.

---

## Next task

**Architecture-first queue (2026-12-22):** ROUTE-01.3/01.4, REL-001/002, FOUNDATION-01+, DOC-001, CI-002, FDATA-003 — **implemented** (see [`docs/remediation/implementation-progress.md`](docs/remediation/implementation-progress.md)). **Blocked / gated:** DOC-003 hex line (**OD-07**), ARC-001, CSS-001, THEME-002 batch D (**P8 ACCEPTED**).

**Visual clone default:** **P8** — user screen-share intake → Turn A diff → `go` → implement; full UI **NOT_ACCEPTED**.

**Structural reference gates still open:** express dual panels geometry, hero/game assets, match-feed pixel match — per roadmap tables above.

---

## Current project checkpoint

_Architecture remediation + live route infra — 2026-12-22._

| Field | Value |
|-------|--------|
| **Governing process** | UI-first mock clone + incremental P8 visual match |
| **Last completed (architecture)** | Live catch-all routes, optional shell feeds, coupon/markets storage, traceability v2, Node 22 pin |
| **Visual clone (full UI)** | **NOT_ACCEPTED** |
| **Latest technical validation** | `npm run typecheck` + `lint` @ 2026-12-22; run `npm run verify` locally before release claims |
| **Exact next** | **P8** band user approves, or close **OD-07** then finish DOC-003 hex documentation |

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->