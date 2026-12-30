# Step 01 — Project Discovery and Verified Technical Baseline

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Git commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main` (tracks `origin/main`)  
**Working tree at report write:** clean before this file was created  
**Audience:** external software architect without repository access  
**Stage:** discovery only — not a full technical audit

This consolidated report continues the Step 01 / Step 01B discovery. The first delivery covered Sections 1–2 of the original prompt. Step 01B added stack, structure, implementation, data, and standards inventory.

**Changes since the previous discovery snapshot**

| Item | Previous Step 01 snapshot | This report |
|------|---------------------------|-------------|
| HEAD | `54a1ae5` (`feat: add clear bet slip confirmation modal and update bet slip styling`) | Same commit |
| Working tree | Clean | Clean except this authorized report file |
| Application source | Unchanged | Unchanged |
| Prior report file | Chat-only; no `docs/audit/` file existed | This file is the first on-disk consolidated report |

No application source, `AGENTS.md`, project rules, dependencies, or Git history were modified. Build and Playwright were not run.

**Status vocabulary used below:** `VERIFIED` · `PARTIAL` · `NOT IMPLEMENTED` · `DEFERRED BY DESIGN` · `UNVERIFIED` · `NOT APPLICABLE`

---

## 1. Executive Summary

Sportbook is a Next.js App Router frontend that clones a 1xBet-style betting home layout. The UI, mock JSON data layer, design tokens, and P8 screenshot-matching workflow are in active use. Backend API integration, an HTTP client, and API library selection are absent from the repository and remain **DEFERRED BY DESIGN**.

Verified identity and Git:

- Package name `sportbook` `0.1.0`, private, npm + `package-lock.json`.
- Git root `D:/Work/office/sportbook`, remote `https://github.com/ydvmukesh/sportbook.git`.
- HEAD `54a1ae5c29f297732640e9c3afb5eefd082329d8` on `main`, up to date with `origin/main`.

Verified architecture:

- Routes: `/` and `/en/live/[matchId]`.
- Data path: page → `getHomePageData("en")` → JSON repositories → `SportbookShell`.
- Client state: React context providers; `localStorage` for coupon, markets drawer, and app-promo dismiss.
- Theme: `primitives.css` → `tokens.css` → `@theme inline` in `globals.css`.
- No `fetch`, Axios, OpenAPI, or API env files in `src/`.

The visual clone is **not accepted**. Manifest `nextId` is `P8.34`. P8.32 is `ACCEPTED`. P8.33 remains `IN_PROGRESS` in the manifest even though HEAD added the clear-slip modal. `AGENTS.md` still describes an older checkpoint (P8.1, untracked tree, empty `public/`).

---

## 2. Discovery Scope and Limitations

**In scope**

- Existing documentation and agent rules
- Owner claims vs repository evidence
- Git and development baseline
- Package manifest, lockfile, TypeScript/ESLint/Playwright/Next config
- Directory structure and implementation inventory
- Static/mock data architecture and API readiness
- Documented vs configured engineering standards

**Out of scope / not done**

- Application source changes, refactors, dependency installs
- `AGENTS.md` or rule cleanup
- `npm run build`, `npm run check`, `npm run verify`, Playwright
- Pixel comparison vs reference screenshots
- Full repository audit of every component line
- Architecture redesign or API library selection
- Step 02

**Limitations**

- Installed versions were read from `package-lock.json` and `node_modules/*/package.json`. No install was performed.
- Local Node observed: `v26.3.0`; npm `11.16.0`. This is the discovery machine, not a declared project engine.
- Test pass/fail, CI status, production hosting, and live reference URL behavior were not re-run.
- Visual match percentages in `AGENTS.md` are historical claims from 2026-12-10/11 and were not remeasured.
- Direct JSON imports and unused files were identified by path/import search, not by runtime coverage.

---

## 3. Project Identity and Git Baseline

| Field | Value | Status |
|-------|--------|--------|
| Name | `sportbook` | VERIFIED (`package.json` lines 2–4) |
| Version | `0.1.0`, private | VERIFIED |
| Purpose | Maintainable visual clone of a betting home layout; mock interactions | VERIFIED (`AGENTS.md` lines 7–12) |
| Root | `D:\Work\office\sportbook` | VERIFIED |
| Package manager | npm, lockfileVersion 3 | VERIFIED (`package-lock.json` lines 1–4) |
| Branch | `main` | VERIFIED |
| Tracking | `origin/main`, up to date | VERIFIED (`git status -sb`) |
| Commit | `54a1ae5c29f297732640e9c3afb5eefd082329d8` | VERIFIED |
| Commit subject | `feat: add clear bet slip confirmation modal and update bet slip styling` | VERIFIED |
| Commit time | 2026-12-20 16:17:08 +0530 | VERIFIED |
| Remote | `https://github.com/ydvmukesh/sportbook.git` | VERIFIED |
| Working tree before this report | Clean | VERIFIED |
| Env files | None (`.env*` glob empty; `.gitignore` ignores `.env*`) | VERIFIED |
| Deploy host config | No Vercel / Docker / Netlify project files | VERIFIED |

Recent commits:

1. `54a1ae5` — clear bet slip confirmation modal and bet slip styling
2. `bc2b98b` — `middle`
3. `9f581c9` — initial dashboard and layout
4. `43c4a58` — core layout, dashboard, styling
5. `abcee17` — championship group and localization keys

`AGENTS.md` Git boundaries (lines 605–614) still say `sportbook/.git` is absent and the tree is untracked under `D:/Work`. That claim is **false** against the current repository.

---

## 4. Verified Requirements

### Owner claims

| Claim | Verdict | Evidence |
|-------|---------|----------|
| Frontend development underway | VERIFIED | App Router UI, mock data, P8 workflow |
| Backend API integration and API client not implemented | VERIFIED | No `fetch` / Axios / OpenAPI / API env in `src/`; repositories import local JSON |
| API library selection deferred | DEFERRED BY DESIGN | No client chosen; owner-stated intent matches repo |
| Future scalability, multi-website, iframe | Goals only; NOT IMPLEMENTED | `data-theme="default"` on `<html>` (`src/app/layout.tsx` line 19). No `src/config/branding.ts`. No iframe / `postMessage` / `frame-ancestors` matches |

### Documented product requirements (`AGENTS.md`)

| Requirement | Status |
|-------------|--------|
| Visual clone of 1xBet-style betting home, desktop + mobile | PARTIAL — structure exists; visual clone NOT ACCEPTED |
| Next.js + TypeScript + Tailwind v4 | VERIFIED |
| Screenshots beat live site | Documented; live site not rechecked this pass |
| Non-goals: real backend, payments, registration, wagering, third-party scripts, redesign | VERIFIED as current non-goals in `AGENTS.md` lines 12 |
| One approved micro-task at a time; green build is not visual acceptance | Documented |
| Registration and place-bet are mock UI | VERIFIED (`RegistrationWidget` local submit state; bet slip in memory) |

### User UI locks (`references/USER-CORRECTIONS.md` and Cursor rules)

These are documented locks for later UI work. Enforcement was not re-measured in the browser this pass.

- Tailwind utilities + semantic tokens; no raw hex in TSX; no `--sb-` prefix
- Typography lock 16 / 14 / 12 / 10 px
- Control height 32px
- Registration default **One-click**
- Right rail: no outer `bg-registration-panel` wrapper
- Cursor 2026-12-20: ask before build; CDP first; ask before Playwright if CDP fails

---

## 5. Existing Documentation and Project Rules

### Available documentation

| Path | Role |
|------|------|
| `AGENTS.md` | Claimed single source of truth; several sections stale |
| `.agents/AGENTS.md` | Antigravity pointer to root `AGENTS.md` |
| `.cursor/rules/visual-refinement.mdc` | Cursor P8 workflow, `alwaysApply` |
| `.cursor/rules/p8-chat-prompt.mdc` | Cursor P8 turn keywords |
| `.cursor/rules/p8-typography-color.mdc` | Cursor P8 font/color gate |
| `.cursor/rules/user-corrections.mdc` | Cursor UI locks |
| `.agents/rules/visual-refinement.md` | Antigravity P8 workflow, `always_on` |
| `.agents/rules/p8-chat-prompt.md` | Antigravity P8 prompts |
| `.agents/rules/p8-typography-color.md` | Antigravity font/color gate |
| `.agents/rules/user-corrections.md` | Antigravity UI locks |
| `.agents/rules/p8-workflow.md` | Antigravity P8 workflow |
| `.agents/skills/p8-visual-refinement/SKILL.md` | P8 skill |
| `.agents/workflows/p8-turn-a.md`, `p8-implement-go.md`, `p8-inspected-go.md` | Antigravity P8 workflows |
| `README.md` | create-next-app boilerplate plus a pointer to `AGENTS.md` |
| `references/USER-CORRECTIONS.md` | User UI locks |
| `references/P8-CHAT-PROMPT.md` | Copy-paste P8 prompts |
| `references/IDE-AGENT-SETUP.md` | Dual-IDE setup |
| `references/AGENT-GLOBAL-RULES.md` | Cross-project agent habits |
| `references/user-intake/manifest.json` | P8 intake registry |
| `references/user-intake/README.md` | Intake folder notes |
| `references/desktop.png`, `references/mobile.webp` | Reference screenshots |
| `references/crops/manifest.json` | Crop compare targets |
| `references/reference-html.md` | HTML fragment |
| `references/assets/` | Read-only authorized asset library |
| `references/reference-palette.css` | Reference HSL archive |

No separate architecture RFC, API contract, or prior external audit report was found. `docs/` did not exist before this report.

### Current development stage

- Active stage: **P8 user screen-share visual match**
- Manifest `nextId`: **P8.34** (`references/user-intake/manifest.json` line 8)
- P8.32: **ACCEPTED**
- P8.33: **IN_PROGRESS** in the manifest; implementation present at HEAD
- Full visual clone: **NOT ACCEPTED**
- `AGENTS.md` checkpoint still says next task **P8.1** (lines 720–733)

### P8 manifest status counts (34 entries, P8.0–P8.33)

| Status | Count | IDs |
|--------|------:|-----|
| IMPLEMENTED | 1 | P8.0 |
| PARTIAL | 1 | P8.1 |
| SUPERSEDED | 2 | P8.2, P8.5 |
| ACCEPTED | 1 | P8.32 |
| IN_PROGRESS | 29 | remaining P8.n entries, including P8.33 |

---

## 6. Technology Stack and Dependencies

### Core declared vs resolved versions

| Package | Declared (`package.json`) | Lockfile resolved | Installed `node_modules` | Status |
|---------|---------------------------|-------------------|--------------------------|--------|
| next | `16.5.1` | `16.5.1` (`package-lock.json` line 5844) | `16.5.1` | VERIFIED |
| react | `19.3.1` | `19.3.1` (line 6305) | `19.3.1` | VERIFIED |
| react-dom | `19.3.1` | `19.3.1` (line 6340) | `19.3.1` | VERIFIED |
| typescript | `^5` | `5.9.3` (line 7172) | `5.9.3` | VERIFIED |
| tailwindcss | `4.3.3` | `4.3.3` (line 6954) | `4.3.3` | VERIFIED |
| @tailwindcss/turbopack | `4.3.3` | `4.3.3` (line 2374) | `4.3.3` | VERIFIED |

### Node.js requirements

| Source | Value | Status |
|--------|--------|--------|
| Project `package.json` `engines` | Absent | VERIFIED |
| `.nvmrc` / `.node-version` | Absent | VERIFIED |
| Next.js package engines | `>=20.9.0` (`node_modules/next/package.json` lines 144–145; lockfile lines 5860–5861) | VERIFIED |
| ESLint package engines | `^20.19.0 \|\| ^22.13.0 \|\| >=24` | VERIFIED |
| Playwright engines | `>=20` | VERIFIED |
| CI Node | `lts/*` (`.github/workflows/playwright.yml` line 12) | VERIFIED |
| Discovery machine | Node `v26.3.0`, npm `11.16.0` | VERIFIED observation; not a project pin |

### Production dependencies

| Package | Declared | Resolved | Usage | Status |
|---------|----------|----------|-------|--------|
| `next` | 16.5.1 | 16.5.1 | App Router, `next/font`, `next/image`, `next/link`, `next/navigation` | VERIFIED used |
| `react` / `react-dom` | 19.3.1 | 19.3.1 | Components, portals (`createPortal` in scroll-select and clear-slip dialog) | VERIFIED used |
| `@radix-ui/react-scroll-area` | ^1.4.3 | 1.4.3 | `src/components/ui/sb-scroll-area.tsx` line 3 | VERIFIED used |
| `@radix-ui/react-tooltip` | ^1.4.4 | 1.4.4 | `src/components/a11y/sb-tooltip.tsx` line 3 | VERIFIED used |
| `@tabler/icons-react` | ^3.58.0 | 3.58.0 | Many layout/dashboard/registration/bet-slip files | VERIFIED used |
| `clsx` | ^2.1.1 | 2.1.1 | `src/lib/cn.ts` line 1 | VERIFIED used |
| `tailwind-merge` | ^3.7.3 | 3.7.3 | `src/lib/cn.ts` line 2 | VERIFIED used |
| `react-day-picker` | ^10.0.3 | 10.0.3 | `src/components/ui/sb-calendar.tsx` line 4; calendar mounted from `sports-menu-header.tsx` line 460 | VERIFIED used |

### Development dependencies

| Package | Declared | Resolved | Usage | Status |
|---------|----------|----------|-------|--------|
| `@playwright/test` | ^1.65.2 | 1.65.2 | `tests/*.spec.ts`, `playwright.config.ts` | VERIFIED declared and imported by tests; tests not executed this pass |
| `@tailwindcss/turbopack` | 4.3.3 | 4.3.3 | `next.config.ts` lines 7–13 | VERIFIED configured |
| `tailwindcss` | 4.3.3 | 4.3.3 | `@import "tailwindcss"` in `src/app/globals.css` line 1 | VERIFIED used |
| `eslint` | ^10 | 10.16.0 | `npm run lint` → `eslint .` | VERIFIED configured; lint not run this pass |
| `eslint-config-next` | 16.5.1 | 16.5.1 | `eslint.config.mjs` lines 2–3 | VERIFIED configured |
| `@types/node` | ^20 | 20.19.43 | TypeScript tooling | PARTIAL — compile-time only; no runtime import expected |
| `@types/react` | ^19 | 19.3.3 | TypeScript tooling | PARTIAL — compile-time only |
| `@types/react-dom` | ^19 | 19.3.0 | TypeScript tooling | PARTIAL — compile-time only |
| `typescript` | ^5 | 5.9.3 | `tsc --noEmit` | VERIFIED configured |

### Usage remaining unverified or unused

| Item | Finding | Status |
|------|---------|--------|
| `date-fns` | Transitive dependency of `react-day-picker`; no direct `src/` import | UNVERIFIED as a direct app dependency |
| HTTP clients (`axios`, `ky`, etc.) | Not declared | NOT IMPLEMENTED |
| `src/components/layout/mobile/mobile-sports-bar.tsx` | File exists; no import of `MobileSportsBar` found | VERIFIED present; usage UNVERIFIED / appears unused |
| `src/components/home/top-events-strip.tsx` | Listed in `AGENTS.md` inventory; file not present | NOT IMPLEMENTED as a current file |
| `src/components/layout/top-games-section.tsx` | Named in P8.3 manifest `componentTargets`; file not present | UNVERIFIED / stale target path |

No package changes are recommended in this discovery step.

### TypeScript configuration

`tsconfig.json`:

- `"strict": true` (line 7)
- `"target": "ES2017"`
- `"module": "esnext"`, `"moduleResolution": "bundler"`
- `"jsx": "react-jsx"`
- `"resolveJsonModule": true`
- `"noEmit": true`
- path alias `@/*` → `./src/*`
- include covers `**/*.ts`, `**/*.tsx`, Next generated types

Status: **VERIFIED** configured. `npm run typecheck` was not executed this pass.

### Next / Playwright / CI configuration

`next.config.ts` lines 3–16:

- `allowedDevOrigins: ["127.0.0.1"]`
- `cacheComponents: true`
- `partialPrefetching: true`
- Turbopack CSS rule for `@tailwindcss/turbopack`
- No API rewrites, no iframe headers

`playwright.config.ts`:

- `baseURL` `http://127.0.0.1:3000` (lines 3–4)
- Projects: chromium, desktop-reference 1920×1080, mobile-chrome, mobile-reference 390×844 DPR 2, tablet-chrome 768×1024, firefox, webkit, edge
- `webServer`: CI `npm run start`, else `npm run dev` (lines 69–73)

CI: `.github/workflows/playwright.yml` — `npm ci`, `npm run build`, Playwright browsers, `npm run test:e2e`. Current GitHub pass/fail: **UNVERIFIED**.

Local `npm run dev` has previously been observed on port **3001** while Playwright expects **3000**. That port mismatch is a known operational risk; it was not re-observed in this pass.

---

## 7. Available Package Scripts

From `package.json` lines 5–19:

| Script | Command | Notes |
|--------|---------|-------|
| `dev` | `next dev` | Development server |
| `build` | `next build` | Production build; Cursor rules require asking first |
| `start` | `next start` | Production server |
| `lint` | `eslint .` | |
| `typecheck` | `tsc --noEmit` | |
| `test:e2e` | `playwright test` | |
| `test:integration` | P7 spec on desktop/mobile/tablet reference projects | |
| `test:layout` | layout + P7 specs | |
| `test:reference-compare` | crop compare specs | |
| `test:p8-intake` | user-intake crop spec | |
| `verify` | `check` + integration + reference-compare | |
| `check:css-vars` | `node scripts/check-css-vars.mjs` | Token/CSS guard |
| `test:token-baseline` | `node scripts/token-computed-baseline.mjs` | Optional computed token baseline |
| `check` | `check:css-vars` + `lint` + `typecheck` + `build` | `AGENTS.md` line 579 still describes `check` as lint + typecheck + build and omits `check:css-vars` |

None of these scripts were executed in Step 01 / 01B.

---

## 8. Project Directory Structure

Generated output (`.next/`, `node_modules/`, `test-results/`, Playwright reports) is omitted. Binary reference assets are summarized, not listed file-by-file.

```
sportbook/
  AGENTS.md
  README.md
  package.json
  package-lock.json
  tsconfig.json
  next.config.ts
  playwright.config.ts
  eslint.config.mjs
  .gitignore
  .github/workflows/playwright.yml
  .cursor/rules/                  # Cursor always-on P8 / UI locks
  .agents/
    AGENTS.md
    rules/
    skills/p8-visual-refinement/
    workflows/
  docs/audit/                     # created by this report
    01-project-discovery.md
  public/assets/                  # 48 runtime copies (ui, teams, sidebar, promo)
  scripts/
    check-css-vars.mjs
    token-computed-baseline.mjs
    fix-css-var-syntax.mjs
    remove-sb-prefix.mjs
  src/
    app/
      layout.tsx
      page.tsx
      globals.css
      favicon.ico
      en/live/[matchId]/page.tsx
    components/
      a11y/
      bet-slip/
      dashboard/
      layout/
      promo/
      registration/
      sports/
      ui/
    data/en/                      # 13 JSON mock feeds
    hooks/use-lg-auto-collapse.ts
    lib/
    messages/en.json
    repositories/                 # 10 JSON repositories
    services/home-page.service.ts
    styles/
      primitives.css
      tokens.css
      reference-palette.css
    types/sportbook.ts
  tests/                          # 48 spec/helper files + visual-home snapshots
  references/
    desktop.png, mobile.webp
    reference-html.md
    USER-CORRECTIONS.md
    P8-CHAT-PROMPT.md
    IDE-AGENT-SETUP.md
    AGENT-GLOBAL-RULES.md
    crops/
    user-intake/
    assets/                       # read-only source library
```

### Directory responsibilities

| Directory | Observed responsibility |
|-----------|-------------------------|
| `src/app/` | Root layout, home route, live-match route, global CSS entry |
| `src/components/layout/` | Shell, header chrome, left sidebar, right rail, mobile rails/sheets, skeletons |
| `src/components/dashboard/` | Match listing, odds, markets drawer, live match detail, express panels |
| `src/components/home/` | Hero carousel, banner, game cards strip |
| `src/components/bet-slip/` | In-memory coupon, panel, save/load, clear confirm dialog |
| `src/components/registration/` | Mock registration widget and fields |
| `src/components/sports/` | Sports nav client state |
| `src/components/ui/` | Shared controls: button, tabs, scroll area/select, calendar, collapse, loading dots, carousel stepper |
| `src/components/a11y/` | Skip link and tooltip provider/control |
| `src/hooks/` | `useLgAutoCollapse` for 1024–1279px rail collapse |
| `src/lib/` | `cn()`, i18n helper, dashboard filter, layout class helpers, viewport bounds, localStorage helpers |
| `src/types/` | Shared TypeScript data models |
| `src/data/en/` | Locale mock JSON |
| `src/messages/` | English UI catalog |
| `src/repositories/` | Async JSON readers with locale guard |
| `src/services/` | Home page data orchestration |
| `src/styles/` | Primitive colors, semantic tokens, unused runtime reference palette archive |
| `public/assets/` | Runtime images/SVGs copied from authorized references |
| `tests/` | Playwright functional, layout, chrome, and crop-compare specs |
| `scripts/` | CSS variable checks and token baseline helpers |
| `references/` | Visual evidence, user corrections, intake archive |
| `.cursor/rules/`, `.agents/` | IDE agent workflow rules |
| `docs/audit/` | This discovery report only |

`AGENTS.md` folder layout (lines 267–288) is **stale**: it lists `top-events` data and a promo “top events” module that are not present as current files, and it omits `hooks/`, `ui/`, `public/assets/`, and several current JSON feeds.

---

## 9. Current Implementation Inventory

Inspection coverage for this inventory: route files, shell, layout primitives, shared UI, data/service/repository entry points, token/CSS entry, and targeted searches. Individual visual fidelity vs screenshots was **not** remeasured.

### 9.1 Application routing

| | |
|--|--|
| Status | PARTIAL |
| Files | `src/app/layout.tsx` lines 1–22; `src/app/page.tsx` lines 1–7; `src/app/en/live/[matchId]/page.tsx` lines 1–64 |
| Explanation | Home loads English mock data into `SportbookShell`. Live route reuses the shell and replaces main content with `LiveMatchDetailView`. |
| Limitations | `AGENTS.md` still says deep links / sports-tree routing **NOT_STARTED**. Live route exists; completeness vs reference is UNVERIFIED. No `loading.tsx`, `error.tsx`, or `not-found.tsx` under `src/app/`. Live page `Suspense` fallback is `null` (line 60). |
| Coverage | Route files read |

### 9.2 Application shell

| | |
|--|--|
| Status | VERIFIED implemented |
| Files | `src/components/layout/shell/sportbook-shell.tsx` lines 34–115; `src/components/layout/shell/betting-layout-grid.tsx` lines 12–17; `src/lib/betting-layout-classes.ts` lines 4–22 |
| Explanation | Providers wrap skip link, header, three-column/mobile grid, main, right rail, mobile bottom bar, support button. |
| Limitations | Default `sidebarState` is `"loaded"` (line 37). Home page never passes loading/empty/error. |
| Coverage | Shell and grid class helper read |

### 9.3 Header

| | |
|--|--|
| Status | PARTIAL |
| Files | `src/components/layout/shell/site-chrome.tsx` lines 9–42; inline header in `sportbook-shell.tsx` lines 61–67 |
| Explanation | `SiteChrome` is a sticky height observer. Visible header is a compact brand bar plus mobile actions, not a full reference site header. Comment in `SiteChrome` still mentions ~146px. |
| Limitations | Token `--layout-site-header-height` is `5.625rem` (90px) at `tokens.css` line 139. `AGENTS.md` still cites 146px. Visual match UNVERIFIED this pass. |
| Coverage | Chrome + shell header read |

### 9.4 Left sidebar

| | |
|--|--|
| Status | PARTIAL |
| Files | `sports-sidebar.tsx`; `nav-sidebar-shell.tsx`; deck/tree/tabs/collapse files under `src/components/layout/` |
| Explanation | Expanded sidebar includes collapse control, deck sections, LIVE/SPORTS tabs, sports tree, bottom actions. Collapsed rail exists. Hover-peek classes exist on the shell. |
| Limitations | Visual clone not accepted. Token collapsed rail width is `2rem` (32px) at `tokens.css` line 136; `AGENTS.md` P3.2 text still says 48px. |
| Coverage | Sidebar entry components and load-state branching read |

### 9.5 Right sidebar

| | |
|--|--|
| Status | PARTIAL |
| Files | `src/components/layout/betting-panel/betting-panel.tsx` lines 39–172; registration, bet slip, favorite bets, stream, mobile app widgets |
| Explanation | Expanded rail: collapse toolbar, optional streams, registration when slip empty, bet slip band, mobile app promo. Collapsed edge exists. |
| Limitations | Mock registration/wagering only. Visual acceptance incomplete. |
| Coverage | Right rail composition read |

### 9.6 Main content

| | |
|--|--|
| Status | PARTIAL |
| Files | `sportbook-shell.tsx` lines 91–97; `home-hero-block.tsx` lines 10–23; `filtered-betting-dashboard.tsx`; `express-day-section.tsx` lines 9–20; `live-match-detail-view.tsx` |
| Explanation | Home main column: hero + game strip, filtered match dashboard, dual express panels. Live route swaps in match detail. |
| Limitations | No current `TopEventsStrip` component. `tokens.css` still defines `--layout-top-events-height` (line 141). Game-card tiles use inline hex gradients. |
| Coverage | Main composition and hero/express entry files read |

### 9.7 Shared UI components

| | |
|--|--|
| Status | VERIFIED present |
| Files | `src/components/ui/sb-button.tsx`, `sb-segmented-tabs.tsx`, `sb-scroll-area.tsx`, `sb-scroll-select.tsx`, `sb-calendar.tsx`, `smooth-collapse.tsx`, `sb-carousel-stepper.tsx`, `sb-loading-dots.tsx` |
| Explanation | Shared controls used by registration, bet slip, sidebar, and dashboard. |
| Limitations | `sb-calendar.tsx` comment says `react-day-picker` v9 (line 16); installed package is 10.0.3. `SbButton` size `sm` is `h-7` (28px) at line 18, while user lock targets 32px for buttons/tabs/inputs. |
| Coverage | UI folder listed; key files opened |

### 9.8 Responsive layouts

| | |
|--|--|
| Status | PARTIAL |
| Files | `betting-layout-classes.ts` lines 6–14; `mobile-icon-rail.tsx`; `mobile-edge-rail.tsx`; `mobile-chrome.tsx`; `use-lg-auto-collapse.ts` lines 5–21 |
| Explanation | `< md`: icon rail + main + edge rail. `md–lg`: flex sidebar. `≥ lg`: 5-track grid with collapse attrs. Rails auto-collapse in 1024–1279px band. |
| Limitations | `AGENTS.md` shell table (lines 200–207) still describes older chip/bottom-bar behavior. Tablet reference remains undocumented as a dedicated screenshot. |
| Coverage | Layout class helper, mobile entry files, auto-collapse hook read |

### 9.9 Expanded and collapsed states

| | |
|--|--|
| Status | VERIFIED implemented |
| Files | `nav-sidebar-provider.tsx` lines 20–25; `betting-panel-provider.tsx`; `nav-sidebar-grid-sync.tsx` lines 7–16; `betting-panel-grid-sync.tsx`; collapse buttons and collapsed rails |
| Explanation | Context booleans drive collapse. Grid sync writes `data-left-collapsed` / `data-right-collapsed` on `[data-layout=betting-grid]`. |
| Limitations | Pixel match of collapsed chrome UNVERIFIED this pass. |
| Coverage | Providers and grid sync read |

### 9.10 ScrollArea implementation

| | |
|--|--|
| Status | VERIFIED |
| Files | `src/components/ui/sb-scroll-area.tsx` lines 1–103 |
| Explanation | Radix ScrollArea wrapper; vertical/horizontal/both; hides native scrollbars. |
| Usage | Left sidebar shell, right rail, bet slip, scroll-select, markets drawer, game cards strip |
| Limitations | Visual scrollbar match UNVERIFIED this pass. |
| Coverage | Component and import sites searched |

### 9.11 Skeleton and loading states

| | |
|--|--|
| Status | PARTIAL |
| Files | `sports-nav-skeleton.tsx` lines 13–150; `betting-panel-skeleton.tsx`; `sb-loading-dots.tsx` lines 14–32; `sb-button.tsx` loading branch |
| Explanation | Sidebar/rail skeletons and button loading dots exist, with `role="status"` / `aria-busy`. |
| Limitations | No App Router `loading.tsx`. Home route always passes loaded data. Live route suspense fallback is `null`. |
| Coverage | Skeleton files and shell default state read |

### 9.12 Empty and error states

| | |
|--|--|
| Status | PARTIAL |
| Files | `NavSidebarStatusCard` (`sports-nav-skeleton.tsx` lines 153–189); betting-panel status card; `filtered-betting-dashboard.tsx` lines 25–33; `match-odds-empty.tsx`; bet slip empty copy |
| Explanation | Empty/error cards exist for sidebars. Filtered dashboard shows a no-events message. Missing odds render `MatchOddsEmpty`. |
| Limitations | No route-level error boundary. Home data load has no UI error path because JSON import is local and synchronous after module load. `t()` returns the key if a string is missing (`i18n.ts` line 40). |
| Coverage | Empty/error components and dashboard empty branch read |

### 9.13 Design tokens

| | |
|--|--|
| Status | VERIFIED present; some values conflict with older docs |
| Files | `src/styles/primitives.css` lines 1–25; `src/styles/tokens.css`; `src/styles/reference-palette.css` |
| Explanation | Primitives hold raw hex. Tokens alias semantic colors, type, layout, space. Reference palette is commented out of runtime import (`globals.css` line 2). |
| Limitations | `--layout-column-gap-secondary` is referenced in `globals.css` line 90 and not defined in `tokens.css`. `--font-size-xs` (11px) and `--font-size-clear-modal-title` (20px) exist beside the 16/14/12/10 lock. Primary emphasis hex differs across docs (see §13). |
| Coverage | Token entry files and `@theme` mapping read |

### 9.14 Tailwind theme integration

| | |
|--|--|
| Status | VERIFIED |
| Files | `src/app/globals.css` lines 1–126 and 246–292 |
| Explanation | Tailwind v4 import, primitives/tokens import, `@theme inline` utility mapping, body styles, loading-dot keyframes, reduced-motion override. |
| Limitations | `globals.css` also contains tooltip chrome and slip animation CSS (lines 128–244), which is broader than the `AGENTS.md` claim that globals retain only import/theme/body/reduced-motion. Raw hex remains in some TSX (see §11). |
| Coverage | `globals.css` read |

### 9.15 Static and mock data

| | |
|--|--|
| Status | VERIFIED |
| Files | `src/data/en/*.json` (13 files); `src/messages/en.json` |
| Explanation | All current product data is local JSON. |
| Limitations | English only. Some JSON is imported directly by client components. |
| Coverage | Data directory listed; representative files opened |

### 9.16 Repository layer

| | |
|--|--|
| Status | VERIFIED for home feeds; PARTIAL overall |
| Files | 10 repositories under `src/repositories/`; example `dashboard.repository.ts` lines 1–18 |
| Explanation | Each repository returns a typed Promise and rejects non-`en` locales. |
| Limitations | Registration country/currency JSON and live-meta JSON have no repositories. |
| Coverage | Repository directory listed; two repositories read |

### 9.17 TypeScript data models

| | |
|--|--|
| Status | VERIFIED |
| Files | `src/types/sportbook.ts` lines 1–307 |
| Explanation | `Locale = "en"`, feed types, menu/event/odds models, `HomePageData`, `BetSelection`, `SidebarLoadState`. |
| Limitations | Models describe mock UI data, not an external API contract. |
| Coverage | Types file read |

### 9.18 Client state management

| | |
|--|--|
| Status | VERIFIED |
| Files | `bet-slip-provider.tsx`; `sports-nav-provider.tsx`; `nav-sidebar-provider.tsx`; `betting-panel-provider.tsx` |
| Explanation | React context only. No Redux / Zustand / Query client. |
| Limitations | Bet slip selections are in-memory and clear on refresh unless saved to `localStorage`. |
| Coverage | Provider files opened |

### 9.19 Internationalization

| | |
|--|--|
| Status | PARTIAL |
| Files | `src/lib/i18n.ts` lines 1–40; `src/messages/en.json`; `Locale = "en"` |
| Explanation | Nested English catalog flattened; `t(locale, key)` returns the key on miss. |
| Limitations | No second locale catalog. Some UI strings remain hardcoded; full hardcoded-copy audit was not performed. `SbLoadingDots` default label is `"Loading"` (line 16). |
| Coverage | i18n helper and catalog header read |

### 9.20 Accessibility implementations

| | |
|--|--|
| Status | PARTIAL |
| Files | `skip-link.tsx` lines 8–16; `sb-tooltip.tsx`; widespread `aria-*` / `role` usage; `prefers-reduced-motion` in `globals.css` lines 283–292 and hero carousel |
| Explanation | Skip link targets `#main-content`. Skeletons expose status/busy. Dialogs and controls use ARIA in several places. |
| Limitations | No WCAG audit was run. Completeness UNVERIFIED. |
| Coverage | A11y components and reduced-motion CSS read; full control audit not done |

### 9.21 Testing infrastructure

| | |
|--|--|
| Status | VERIFIED present; results UNVERIFIED this pass |
| Files | `playwright.config.ts`; 48 files under `tests/`; `tests/__snapshots__/visual-home.spec.ts/` |
| Explanation | Functional, layout, chrome, integration, and crop-compare specs exist. Self-snapshots are regression only per `AGENTS.md`. |
| Limitations | Tests not executed. Historical `AGENTS.md` validation table is dated 2026-12-11. |
| Coverage | Config and file list; no test run |

### 9.22 Deployment configuration

| | |
|--|--|
| Status | PARTIAL / NOT IMPLEMENTED for a named host |
| Files | `.github/workflows/playwright.yml`; `README.md` Vercel boilerplate |
| Explanation | CI builds and runs Playwright. No project deploy manifest found. |
| Limitations | Production hosting UNVERIFIED. CI current status UNVERIFIED. |
| Coverage | Workflow and README read |

---

## 10. Current Data and API Status

**API integration:** NOT IMPLEMENTED  
**API library selection:** DEFERRED BY DESIGN  
**Network integrations in `src/`:** none found (`fetch` / Axios / `XMLHttpRequest` search returned no matches)

### Static and mock data sources

| File | Consumer path |
|------|----------------|
| `src/data/en/dashboard-feed.json` | `dashboard.repository.ts` |
| `src/data/en/sports-menu.json` | `sports-menu.repository.ts` |
| `src/data/en/favorite-matches.json` | `favorite-matches.repository.ts` |
| `src/data/en/recommended.json` | `recommended.repository.ts` |
| `src/data/en/top-competitions.json` | `top-competitions.repository.ts` |
| `src/data/en/top-games.json` | `top-games.repository.ts` |
| `src/data/en/express-day.json` | `express-day.repository.ts` |
| `src/data/en/home-hero.json` | `home-hero.repository.ts` |
| `src/data/en/betting-panel-favorite-bets.json` | `betting-panel-favorite-bets.repository.ts` |
| `src/data/en/betting-panel-mobile-app.json` | `betting-panel-mobile-app.repository.ts` |
| `src/data/en/sports-menu-live-meta.json` | Direct import in live menu header and collapsed rail |
| `src/data/en/registration-countries.json` | Direct import in one-click fields |
| `src/data/en/registration-currencies.json` | Direct import in one-click and phone fields |
| `src/messages/en.json` | `src/lib/i18n.ts` |

### Repository modules

| Module | Responsibility |
|--------|----------------|
| `dashboard.repository.ts` | Dashboard championship/event feed |
| `sports-menu.repository.ts` | Left sports menu feed |
| `favorite-matches.repository.ts` | Favorite matches deck |
| `recommended.repository.ts` | Recommended deck cards |
| `top-competitions.repository.ts` | Top competitions list |
| `top-games.repository.ts` | Top games slides |
| `express-day.repository.ts` | Express / accumulator panels |
| `home-hero.repository.ts` | Hero banners + game cards |
| `betting-panel-favorite-bets.repository.ts` | Favorite-bet carousel |
| `betting-panel-mobile-app.repository.ts` | Mobile app promo feed |

All inspected repositories follow the same pattern: import `en` JSON, throw if `locale !== "en"`, return the JSON as the feed type.

### TypeScript interfaces

Defined in `src/types/sportbook.ts`, including `HomePageData` (lines 296–307), dashboard/event/odds types, sidebar feeds, hero/game cards, express panels, and `BetSelection`.

### Direct JSON imports that bypass repositories

| File | Line | Import |
|------|------|--------|
| `src/components/layout/sports-nav/live-menu-header.tsx` | 9 | `@/data/en/sports-menu-live-meta.json` |
| `src/components/layout/shell/nav-sidebar-collapsed-rail.tsx` | 16 | `@/data/en/sports-menu-live-meta.json` |
| `src/components/registration/registration-one-click-fields.tsx` | 8–9 | countries + currencies JSON |
| `src/components/registration/registration-phone-mega-field.tsx` | 11 | currencies JSON |

`AGENTS.md` line 261 says UI must not import JSON directly in client modules. These four files are verified exceptions.

### Client state and persistence

| Mechanism | Location | Key / behavior |
|-----------|----------|----------------|
| Bet slip React state | `bet-slip-provider.tsx` | In-memory selections |
| Saved coupon | `src/lib/bet-slip-storage.ts` lines 3–34 | `localStorage` `sportbook:coupon:v1` |
| Markets drawer | `event-markets-drawer.tsx` lines 308, 327, 383 | `localStorage` `sb_markets_drawer_state_v1` |
| App promo dismiss | `src/lib/betting-panel-app-promo-storage.ts` lines 1–16 | `localStorage` `sportbook:betting-panel-app-promo:dismissed` |
| Sports filter / LIVE-SPORTS / expand | `sports-nav-provider.tsx` | In-memory |
| Rail collapse | left/right providers + `useLgAutoCollapse` | In-memory |

### Representative data flow (actual code)

```mermaid
flowchart TD
  page["src/app/page.tsx getHomePageData('en')"]
  live["src/app/en/live/[matchId]/page.tsx getHomePageData('en')"]
  svc["src/services/home-page.service.ts Promise.all repositories"]
  repo["src/repositories/*.repository.ts"]
  json["src/data/en/*.json"]
  types["src/types/sportbook.ts HomePageData"]
  shell["SportbookShell"]
  ui["Sidebar / Hero / Dashboard / Express / Right rail"]
  i18n["src/lib/i18n.ts + src/messages/en.json"]
  bypass["Direct JSON imports in registration + live-meta UI"]
  slip["BetSlipProvider in-memory + localStorage coupon"]

  page --> svc
  live --> svc
  svc --> repo
  repo --> json
  repo --> types
  svc --> types
  types --> shell
  shell --> ui
  ui --> i18n
  bypass --> ui
  ui --> slip
```

Home page excerpt:

```1:7:src/app/page.tsx
import { SportbookShell } from "@/components/layout/sportbook-shell";
import { getHomePageData } from "@/services/home-page.service";

export default async function Home() {
  const data = await getHomePageData("en");
  return <SportbookShell data={data} />;
}
```

No future API contract is invented here. RTK Query, TanStack Query, Axios, Redux Toolkit, and other API libraries were not selected or implemented.

---

## 11. Existing Engineering Standards

| Area | Documented standard | Configured / verified enforcement | Gap |
|------|---------------------|-----------------------------------|-----|
| TypeScript | Strict mode (`AGENTS.md`, `tsconfig.json`) | `"strict": true` VERIFIED | `typecheck` not run this pass |
| ESLint | `eslint-config-next` core-web-vitals + typescript | `eslint.config.mjs` VERIFIED | `lint` not run this pass |
| Formatting | No Prettier config found | NOT IMPLEMENTED as a project formatter | UNVERIFIED editor defaults |
| Component development | App Router, server components by default, client islands | `"use client"` present on interactive components | Inventory only |
| Design tokens | primitives → tokens → `@theme`; no `--sb-`; no raw hex in TSX | `check:css-vars` script exists | Raw hex found in `game-cards-strip.tsx` lines 10–20 and `hero-banner.tsx` lines 9–10. Script not run this pass |
| CSS / Tailwind | Utilities in TSX via `cn()`; no new BEM in globals | Tailwind v4 + token mapping VERIFIED | `globals.css` contains tooltip/animation rules beyond the documented minimum |
| Responsive behavior | `md` 768 / `lg` 1024; desktop compare 1920×1080 | Tokens and Playwright projects VERIFIED | `AGENTS.md` shell table stale |
| Accessibility | Skip link, ARIA, reduced motion documented only lightly | Implementations exist | No audit run |
| Testing | Playwright; visual snapshots are regression only | Config and specs present | Not executed |
| Naming | `data-ui` / `data-region` / layout attrs; `common.normal.*` i18n keys | Present in code and user locks | Not fully inventoried |
| File organization | Feature folders under `src/components/` | Matches current tree more closely than `AGENTS.md` folder block | Docs stale |
| AI agent workflow | P8 Turn A/B/C/D; one region; user `go` | Cursor + Antigravity rules present | Dual-IDE drift on build/Playwright permission locks |
| Context / token efficiency | Agent rules ask for smallest diffs and reading SoT files first | Documented in `AGENTS.md` and agent rules | No automated token budget tooling |

Typography lock vs tokens:

- User lock: 16 / 14 / 12 / 10 px (`references/USER-CORRECTIONS.md` lines 40–51)
- Tokens also define 11px (`--font-size-xs`) and 20px clear-modal title (`tokens.css` lines 125, 129)
- `@theme` maps `--text-base` but does not remap `--text-lg` (`globals.css` lines 103–108). Whether `text-lg` currently computes to 16px is UNVERIFIED without a computed-style measurement.

---

## 12. Completed and Pending Work

### Completed or implemented (repo evidence)

- Next/React/TS/Tailwind foundation
- JSON data layer, repositories, `getHomePageData`
- Desktop/mobile shell, collapse, left/right rails
- Hero, game strip, match listing, express panels
- Mock registration and bet slip, including clear confirm dialog at HEAD
- Token pipeline and Playwright harness files
- P8 intake workflow
- P8.32 ACCEPTED

### Partial

- Visual clone vs reference screenshots
- Header fidelity
- Live-match routing completeness
- i18n beyond English
- Loading/empty/error wiring on the home route
- Direct JSON imports vs documented repository rule
- `AGENTS.md` accuracy

### Pending / not present

- Real backend / API client
- `src/config/branding.ts`
- Additional locales
- Iframe embedding
- Named production deploy config
- Full visual acceptance
- P8.33 ACCEPTED in the manifest

`AGENTS.md` historical crop percentages are **not** restated as current measurements.

---

## 13. Conflicting Evidence

These conflicts are recorded only. They were not fixed.

| Source | Claim | Current evidence |
|--------|-------|------------------|
| `AGENTS.md` Git boundaries | Project is not its own repo; tree untracked under `D:/Work` | Repo root is `D:/Work/office/sportbook`; `main` tracks `origin` |
| `AGENTS.md` checkpoint | Next task P8.1; last validation 2026-12-11 | Manifest work through P8.33; HEAD is clear-slip modal |
| `AGENTS.md` assets | `public/` has no runtime assets yet | `public/assets/` has 48 files |
| `AGENTS.md` | Planned `src/config/branding.ts` | Absent |
| `AGENTS.md` P4.1 | Registration default By phone | Code default `oneClick` (`registration-widget.tsx` line 26); user lock agrees |
| `AGENTS.md` routing | Deep links NOT_STARTED | `/en/live/[matchId]` exists |
| `AGENTS.md` inventory | `top-events-strip.tsx`, `top-events` data | Those files are absent; `--layout-top-events-height` remains |
| `AGENTS.md` folder layout | Omits hooks/ui/public assets | Those directories exist |
| `AGENTS.md` `check` | lint + typecheck + build | `package.json` also runs `check:css-vars` first |
| `AGENTS.md` header height | 146px | Token `--layout-site-header-height: 5.625rem` (90px) |
| `AGENTS.md` collapsed rail | 48px in P3.2 notes | Token `--layout-collapsed-rail-width: 2rem` (32px) |
| `AGENTS.md` column gaps | ~12px / ~8px | Token `--layout-column-gap: 0.5rem` (8px) for the shared gap |
| `README.md` | Geist, `app/page.tsx`, localhost:3000 | Roboto, `src/app`; Playwright expects 3000 |
| USER-CORRECTIONS / Cursor lock | Primary emphasis `#2c77ba` | `primitives.css` line 12: `--palette-primary-emphasis: #246094` |
| Cursor vs Antigravity | Same P8 path | Cursor has 2026-12-20 ask-before-build / ask-before-Playwright locks; Antigravity `visual-refinement.md` has no matching “ask before” text |
| `AGENTS.md` P8 validate | `npm run check` every P8.n | Cursor rules require asking before the build step |
| `globals.css` line 90 | Maps `--layout-column-gap-secondary` | Token definition not found in `tokens.css` |
| P8.3 manifest targets | `top-games-section.tsx` | File not present |
| `sb-calendar.tsx` comment | react-day-picker v9 | Installed version 10.0.3 |
| User typography lock | 16/14/12/10 only | Tokens also include 11px and 20px |
| User “no raw hex in TSX” | Documented lock | Hex gradients in `game-cards-strip.tsx` and `hero-banner.tsx` |

---

## 14. Deferred Technical Decisions

| Decision | Status | Evidence |
|----------|--------|----------|
| Backend API integration | DEFERRED BY DESIGN | Owner claim + no client in repo |
| API library selection | DEFERRED BY DESIGN | Owner instruction; no library installed |
| Multi-website / branding config | DEFERRED / NOT IMPLEMENTED | No `src/config/branding.ts` |
| Iframe compatibility | Goal only; NOT IMPLEMENTED | No iframe headers or embed helpers found |
| Additional locales | Structure only | `Locale = "en"` |
| Production hosting | UNVERIFIED / not configured in repo | No deploy manifest |
| Visual acceptance of the clone | Pending user ACCEPTED gates | Manifest and AGENTS |

---

## 15. Unknowns and Questions Requiring Owner Confirmation

1. Should Step 02 proceed from this report, and is the truncated original Step 01 prompt now fully replaced by Step 01B?
2. Which Node version should the project declare, given Next `>=20.9.0`, ESLint’s narrower engine range, CI `lts/*`, and local `v26.3.0`?
3. Is `/en/live/[matchId]` in current visual/functional scope, or still a partial mock?
4. Should P8.33 be marked ACCEPTED, remain IN_PROGRESS, or be remeasured?
5. Which header height is authoritative now: token 90px, older 146px measurement, or a new screenshot?
6. Which collapsed-rail width is authoritative: token 32px or older 48px notes?
7. Which primary-emphasis hex is authoritative: documented `#2c77ba` or primitive `#246094`?
8. Are unused/missing files (`mobile-sports-bar.tsx`, missing top-events strip, missing `top-games-section.tsx`) intentional?
9. Is production hosting intended, and where?
10. When API contracts exist, should repositories remain the UI boundary, including the current direct JSON exceptions?
11. Should Cursor permission locks be mirrored into Antigravity rules, or remain Cursor-only?
12. GitHub CI current status is unknown until a run is inspected.

---

## 16. Evidence Index

### Commands / environment

- `git rev-parse HEAD` → `54a1ae5c29f297732640e9c3afb5eefd082329d8`
- `git status -sb` → `## main...origin/main`
- `git log -1` → clear-slip modal commit, 2026-12-20 16:17:08 +0530
- `node -v` → `v26.3.0`
- `npm -v` → `11.16.0`

### Manifests and config

- `package.json`, `package-lock.json`
- `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`, `playwright.config.ts`
- `.github/workflows/playwright.yml`
- `references/user-intake/manifest.json`

### Application entry and data

- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/en/live/[matchId]/page.tsx`, `src/app/globals.css`
- `src/services/home-page.service.ts`
- `src/repositories/*.repository.ts`
- `src/types/sportbook.ts`
- `src/lib/i18n.ts`, `src/lib/cn.ts`, `src/lib/bet-slip-storage.ts`, `src/lib/betting-layout-classes.ts`
- `src/styles/primitives.css`, `src/styles/tokens.css`

### UI inventory anchors

- `src/components/layout/shell/sportbook-shell.tsx`
- `src/components/layout/shell/site-chrome.tsx`
- `src/components/layout/sports-nav/sports-sidebar.tsx`
- `src/components/layout/betting-panel/betting-panel.tsx`
- `src/components/ui/sb-scroll-area.tsx`
- `src/components/layout/sports-nav/sports-nav-skeleton.tsx`
- `src/components/registration/registration-widget.tsx`
- `src/components/bet-slip/clear-bet-slip-dialog.tsx`

### Documentation

- `AGENTS.md`, `README.md`
- `references/USER-CORRECTIONS.md`
- `.cursor/rules/*.mdc`, `.agents/rules/*.md`

---

## Completion statement

Step 01 discovery is complete for the received Sections 1–2 plus Step 01B Sections 1–8.  
Report path: `docs/audit/01-project-discovery.md`  
Stop. Do not proceed to Step 02.
