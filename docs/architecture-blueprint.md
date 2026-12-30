# Sportbook — architecture blueprint

Single entry point for **how this codebase is organized** and **which rules scale it**. This file summarizes and points to evidence; it does not replace deep audits or [`AGENTS.md`](../AGENTS.md).

**Last aligned with source:** 2026-12-22 (routes, `src/actions`, server-action favorites retry).

---

## 1. What this project is

- **Next.js 16 App Router** + **React 19** + **TypeScript (strict)** + **Tailwind v4** (utilities in TSX, tokens in CSS).
- **UI-first, mock-data phase:** reference-driven visual clone; real API/auth/payments are **out of scope** until contracts exist.
- **Non-goals:** speculative backend libraries, full FSD/Bulletproof folder renames, generic dashboard redesign.

---

## 2. Authority stack (conflicts)

| Priority | Source | Role |
|----------|--------|------|
| 1 | [`references/USER-CORRECTIONS.md`](../references/USER-CORRECTIONS.md), P8 intake | Visual and token locks |
| 2 | [`AGENTS.md`](../AGENTS.md) | Roadmap, stack, npm gates, registry |
| 3 | [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](../references/PROJECT-DEVELOPMENT-DIRECTION.md) | UI-first policy, deferred API work |
| 4 | This blueprint | Orientation only |
| 5 | [`docs/audit/02-frontend-architecture.md`](audit/02-frontend-architecture.md), [`03-design-system.md`](audit/03-design-system.md), [`05-data-api-readiness.md`](audit/05-data-api-readiness.md) | Historical evidence; verify against live code before acting |
| 6 | External guides | [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure), [Bulletproof React — structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) (principles, not copy-paste stack) |

Regression: [`SPORTBOOK-REGRESSION-PROTECTION.md`](../SPORTBOOK-REGRESSION-PROTECTION.md) → FIX registry under `docs/reference-discovery/`.

---

## 3. External principles we adopt (not whole repos)

### Next.js (framework truth)

- Routes live under `src/app/`; optional `src/` separates app code from config.
- **Route groups** `(betting)` organize URLs without extra segments.
- **Server Components by default**; `"use client"` only for interaction, browser APIs, or client state.
- `layout` / `page` / `error` / `not-found` / `global-error` are the routing contract.

### Bulletproof React (boundary truth)

- **Unidirectional flow:** shared (`components/ui`, `lib`, `types`) → feature folders (`layout`, `dashboard`, `bet-slip`, …) → `app` composes routes and shell.
- **No cross-feature imports** where possible; compose at shell/layout when features must meet (bet slip + right rail).
- **Not adopted:** TanStack Query, Zustand, mock HTTP servers from `bulletproof-react` samples — blocked until API contracts ([§8](#8-deferred-by-design-api_contract_required)).

### Feature-Sliced Design

- Useful **layer idea** (shared below features below app). **Full FSD migration** (`_pages`, widgets/entities slices) is **not** a current goal — high churn vs P8 locks.

### Design tokens (interchange)

- Runtime styling: **primitives → semantic tokens → `@theme`** in this repo.
- [W3C DTCG format](https://www.designtokens.org/tr/2025.10/format/) is optional for export/import later; it is not the app architecture.

---

## 4. Runtime architecture

```mermaid
flowchart TD
  rootLayout["app/layout.tsx\nhtml, font, theme"]
  bettingLayout["app/(betting)/layout.tsx\ngetBettingShellData + SportbookShell"]
  homePage["app/(betting)/page.tsx\nmain column sections"]
  livePage["app/(betting)/[locale]/live/[[...segments]]/page.tsx"]
  service["services/home-page.service\ngetBettingShellData / getHomePageData"]
  repos["repositories/*"]
  json["data/en/*.json"]
  actions["actions/*\nserver actions"]
  shell["SportbookShell\nproviders + grid"]
  ui["components/*\nprops in, events out"]

  rootLayout --> bettingLayout
  bettingLayout --> service
  bettingLayout --> shell
  homePage --> ui
  livePage --> service
  livePage --> ui
  service --> repos
  repos --> json
  shell --> ui
  ui --> actions
  actions --> service
```

### Request / navigation flow

1. **Root layout** — `Roboto`, `data-theme="default"`, global CSS.
2. **Betting layout** — `[locale]/(betting)/layout.tsx` loads `BettingShellData` via `getBettingShellData(locale)`, wraps routes in `SportbookShell` with required `mainContent` (`children`).
3. **Home route** — `[locale]/(betting)/(home)/page.tsx` composes `BettingSections` (hero, dashboard, express); `/` (`src/app/page.tsx`) redirects to `/en`.

### Shared shell & parallel slot scaling (`@sidebar` + future `@aside`)

- **Keep `(betting)/layout.tsx` shared** across Home, Live, and Results so the 3-column grid geometry, scroll/sticky behavior (`FIX-001`–`FIX-008`), and shared client providers (`BetSlipProvider`, `BettingPanelProvider`, `NavSidebarProvider`) survive navigation without duplication.
- **Left navigation** already uses the `@sidebar` parallel route slot (`@sidebar/(home)`, `@sidebar/live/...`, `@sidebar/results`, plus `default.tsx`).
- **Contextual right column (`@aside` rule):** While only two variants exist (Home/Live `BettingPanel` vs Results stream-only view), `BettingPanel` + grid sync handle the Results difference. **When a 3rd distinct right-column variant is introduced**, replace `isResultsRoute` checks with a `@aside` parallel route slot (matching `@sidebar`) and pass `aside: ReactNode` into `SportbookShell` (e.g., `BettingPanel` for Home/Live, `ResultsStreamPanel` for Results) — never create a duplicate `(results)` shell layout. Route-specific data must be loaded in that route's `page.tsx` or slot, not added to `getBettingShellData`.
4. **Live route** — catch-all `[[...segments]]`: legacy `/{locale}/live/{matchId}` → detail view; nested sport/champ/event paths → infrastructure stubs until listing UI ships.
5. **Statistic route** — `[locale]/(statistic)/statistic/layout.tsx` renders `StatisticShell`; `[[...segments]]/page.tsx` handles overview, date, sport-date, tournament, and rating URL routes.
6. **Locale segment** — `src/app/[locale]/layout.tsx` validates supported locales once for both `(betting)` and `(statistic)`.

### Proxy

- [`src/proxy.ts`](../src/proxy.ts) validates live match ids against menu JSON (edge/request layer). Keep menu access consistent with repositories when changing ids.

---

## 5. Folder map (actual responsibilities)

| Path | Responsibility |
|------|----------------|
| `src/app/` | Routing, root/betting layouts, route-level errors |
| `src/actions/` | `"use server"` entry points callable from client (data retry, future mutations) |
| `src/services/` | Orchestrate repositories; assemble page-level DTOs (`HomePageData`) |
| `src/repositories/` | Locale-guarded reads from JSON (future: HTTP behind same functions) |
| `src/data/{locale}/` | Mock feeds (not imported from client components) |
| `src/types/sportbook.ts` | Shared domain/UI types |
| `src/messages/`, `src/lib/i18n.ts` | User-facing strings |
| `src/lib/` | Pure helpers (`cn`, filters, layout classes, `ui-state`, storage wrappers) |
| `src/components/layout/` | Domain subfolders: `shell/`, `sports-nav/`, `betting-panel/`, `mobile/` |
| `src/components/statistic/`, `results/` | Dedicated feature views (`StatisticShell`, `ResultsPageView`) |
| `src/components/dashboard/` | Match feed, toolbar, express, live detail; ARCH-006 bridge `betting-dashboard-with-rail` |
| `src/proxy.ts` | Edge guard for live match ids — **only** non-repository `@/data` import (documented exception) |
| `src/components/bet-slip/` | Slip state and panel |
| `src/components/registration/` | Mock registration UI |
| `src/components/promo/` | Hero, games, events |
| `src/components/ui/`, `src/components/a11y/` | Shared controls, tooltip, status |
| `src/styles/` | `primitives.css`, `tokens.css`; mapped in `app/globals.css` |
| `references/` | Screenshots, intake, USER-CORRECTIONS (read-only assets tree) |
| `tests/` | Playwright; reference crops are regression, not visual acceptance |

---

## 5.1 Layer audit (Phase 1 — Bulletproof structure)

| Folder | Owner | Allowed imports | Violations (rg / script) |
|--------|--------|-----------------|---------------------------|
| `src/app/` | Routes | `services`, `components`, `types`, `lib` | None |
| `src/services/` | Data orchestration | `repositories`, `types`, `lib`, `actions` callers | None |
| `src/repositories/` | Mock IO | `data`, `types` | None |
| `src/data/` | Fixtures | — (leaf) | None |
| `src/lib/` | Pure helpers | `types` | None |
| `src/components/ui`, `a11y` | Shared UI | `types`, `lib`, other `ui`/`a11y` | None |
| `src/components/bet-slip` | Slip feature | `ui`, `a11y`, `lib`, `types`, slots from shell | None (post P1 bridge) |
| `src/components/dashboard` | Main column | `ui`, `sports` providers, `lib`, `types`; **one** `layout/shell/betting-panel-provider` via `betting-dashboard-with-rail.tsx` only | **Fixed:** `match-dashboard-shell` no longer imports `layout/` |
| `src/components/layout` | Shell | May compose all features (S1) | `favorite-bet-widget` → `useBetSlip` (S2, accepted) |
| `src/proxy.ts` | Edge | `data` JSON for menu ids | Exception — not a UI layer |

Enforced in CI: `npm run check:import-boundaries`.

**Phase 2 (project standards):** coding conventions, UI-state rules, and ESLint/tsconfig gap list → [`engineering-standards.md`](engineering-standards.md).

**Phase 3 (components & styling):** shared `ui/` inventory, toolbar head split, token bypass list → engineering-standards §12–§13.

**Phase 4 (API layer — mock seam):** services, repositories, feed contracts, swap point → [`api-layer.md`](api-layer.md).

**Phase 5 (state management):** provider ownership, persistence, ARCH-012 / OD-13 → [`state-management.md`](state-management.md).

**Phase 6 (error handling):** failure matrix, boundaries, Playwright smokes → [`error-handling.md`](error-handling.md).

**Phase 7 (testing):** pyramid, script order, CI gates → [`testing-strategy.md`](testing-strategy.md).

**Phase 8sec (frontend security read-only):** checklist → [`security-frontend.md`](security-frontend.md) — distinct from roadmap **P8** visual intake in AGENTS.

---

## 6. Layer rules (enforce on every change)

### Data access

| Layer | May import | Must not |
|-------|------------|----------|
| `app` (RSC) | `services`, `components`, `types` | Invent HTTP clients |
| `services` | `repositories`, `types`, `lib` | Render UI |
| `repositories` | `data` JSON, `types` | Import `components` |
| Client components | `types`, `lib`, `components`, **`actions` only** for server-backed retry/submit | `@/services`, `@/repositories`, `@/data` |
| `lib` | `types` (not client feature modules) | Depend on `bet-slip` / `layout` providers |

**Pattern:** section retry → `src/actions/*.ts` → `services` → `repositories`. Example: [`favorite-matches.actions.ts`](../src/actions/favorite-matches.actions.ts).

### UI and styling

- Tailwind utilities in TSX via `cn()`; semantic colors from tokens — **no raw hex in TSX** (see USER-CORRECTIONS).
- Typography scale: **16 / 14 / 12 / 10 px** (`text-base`/`text-lg`, `text-md`, `text-sm`, `text-2xs`).
- Control height target: **32px** (`h-control` / `min-h-8`).
- Preserve `data-ui`, `data-layout-column`, `data-region`, collapse attrs for layout tests.

### i18n

- User-visible copy in `src/messages/en.json`; use `t(locale, key)` from components.

---

## 7. State ownership

| State | Owner | Notes |
|-------|--------|------|
| Page feeds | Server: `getHomePageData` | Typed props into shell |
| Bet slip selections | `BetSlipProvider` | In-memory; refresh clears |
| Sports filter / LIVE vs SPORTS | `SportsNavProvider` | Client |
| Sidebar / betting panel collapse | `NavSidebarProvider`, `BettingPanelProvider` + grid sync | Client; DOM attrs for grid |
| Section resource (loading/empty/error) | Section component + `ResourceState` | See [`references/ERROR-AND-UI-STATE-HANDLING.md`](../references/ERROR-AND-UI-STATE-HANDLING.md) |
| Route render errors | `error.tsx`, `global-error.tsx` | Not for fetch/click failures |
| localStorage (coupon, dismiss promo, etc.) | Feature modules with hydration-safe patterns | See audit ARCH-009/010 |

Prefer **local state**; shared providers only where multiple regions must stay in sync.

---

## 8. Deferred by design (`API_CONTRACT_REQUIRED`)

Do not install or finalize until backend contracts exist:

- HTTP client (fetch vs Axios)
- TanStack Query / SWR / RTK Query
- Zustand / Redux
- Auth, tokens, interceptors, WebSockets, polling, server-cache policy

When APIs arrive: **swap repository implementations** and optionally add a client library at the service/action boundary — not inside presentational components.

---

## 9. Decision labels (new work)

From PROJECT-DEVELOPMENT-DIRECTION — tag significant choices:

- `REQUIRED_NOW` — blocks current approved task
- `PRESERVE_EXISTING` — keep working patterns
- `SAFE_TO_DEFER` — document and postpone
- `API_CONTRACT_REQUIRED` — wait for backend spec
- `OWNER_DECISION_REQUIRED` — ask when evidence cannot resolve

---

## 10. Design system (three CSS layers)

Documented in [`docs/audit/03-design-system.md`](audit/03-design-system.md):

1. **`primitives.css`** — `--palette-*` (theme override surface for future brands)
2. **`tokens.css`** — `--color-*`, layout, space
3. **`globals.css`** — `@theme inline` → utilities (`bg-page`, `text-nav-mid`, …)

Visual truth for clone work: reference screenshots + USER-CORRECTIONS, not shadcn/MUI templates.

**Scalability gaps (theme):** `bg-white` / `text-white` in some dashboard chrome; `:root` + `data-theme` isolation — track in audit 03 / remediation, not in this file.

---

## 11. Cross-feature coupling

Full inventory, tiers (S0–S5), patterns (compose / callback / extract), decision tree, and remediation order:

**[`cross-feature-coupling-playbook.md`](cross-feature-coupling-playbook.md)**

Highlights:

- **OK:** shell composes `bet-slip`, `registration`, `dashboard`, `promo` (`BettingPanel`, mobile sheets).
- **Trim first:** `bet-slip-panel` → betting-panel footer widgets (ARCH-005); `event-row` → `useBettingPanel` (ARCH-006).
- **Data / route:** `(betting)/layout` uses `getBettingShellData`; home page adds main feeds via `getHomePageData` (ARCH-003). Provider remount on route change — product decision.

---

## 12. Validation

| Command | Use |
|---------|-----|
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:css-vars` | Token hygiene |
| `npm run check:import-boundaries` | Layer + feature import rules (see engineering-standards §7) |
| `npm run test:integration` | Cross-shell smoke |
| `npm run test:reference-compare` | Crop regression ceilings |
| `npm run verify` | check + integration + reference-compare |
| `npm run check:traceability-v2` | Step 08 v2 JSON gate (DOC-001) |
| Testing layers / CI order | [`testing-strategy.md`](testing-strategy.md) |
| Frontend security checklist | [`security-frontend.md`](security-frontend.md) |

Ask owner before `npm run build` or full `npm run check` when Cursor/P8 permission locks apply.

---

## 13. Where to go next

| Need | Open |
|------|------|
| Coding conventions + **component naming** | [`engineering-standards.md`](engineering-standards.md) (§8 file rules, **§15** naming) |
| Client state & persistence | [`state-management.md`](state-management.md) |
| Cross-feature imports | [`cross-feature-coupling-playbook.md`](cross-feature-coupling-playbook.md) |
| Full architecture audit findings | [`docs/audit/02-frontend-architecture.md`](audit/02-frontend-architecture.md) (ARCH-001–022) |
| Theme / multi-brand | [`docs/audit/03-design-system.md`](audit/03-design-system.md), remediation OD-10 |
| API readiness | [`api-layer.md`](api-layer.md), [`docs/audit/05-data-api-readiness.md`](audit/05-data-api-readiness.md) |
| Task backlog | [`docs/remediation/master-task-register.md`](remediation/master-task-register.md) |
| Visual micro-tasks | P8 workflow in AGENTS.md |
| UI state conventions | [`references/ERROR-AND-UI-STATE-HANDLING.md`](../references/ERROR-AND-UI-STATE-HANDLING.md), [`error-handling.md`](error-handling.md) |

---

## 14. arc42 section map (orientation)

Maps this repo’s docs to [arc42](https://arc42.org/) sections — summaries only; detail lives in linked files.

| arc42 | Sportbook doc / artifact |
|-------|---------------------------|
| 1 Introduction & goals | This §1, [`AGENTS.md`](../AGENTS.md) objective |
| 2 Constraints | USER-CORRECTIONS, Cursor rules, [`engineering-standards.md`](engineering-standards.md) |
| 3 Context & scope | [`PROJECT-DEVELOPMENT-DIRECTION.md`](../references/PROJECT-DEVELOPMENT-DIRECTION.md) |
| 4 Solution strategy | §3 principles, UI-first + mock JSON |
| 5 Building blocks | §4–§5 runtime + folder map |
| 6 Runtime | §4 mermaid, [`state-management.md`](state-management.md) |
| 7 Deployment | [`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml), Node 22 pin |
| 8 Cross-cutting | Tokens, i18n, [`error-handling.md`](error-handling.md), FIX registry |
| 9 Decisions | [`docs/remediation/decisions.md`](remediation/decisions.md) |
| 10 Quality | [`testing-strategy.md`](testing-strategy.md), reference-compare harness |
| 11 Risks | [`master-task-register.md`](remediation/master-task-register.md), audit traceability |
| 12 Glossary | [`AGENTS.md`](../AGENTS.md) registry IDs (P0–P8), remediation task IDs |

---

## 15. Anti-patterns (project-wide)

- New global state library “for later”
- Client components importing JSON or repositories
- Duplicating architecture docs or full-project re-audits without a task
- Replacing token utilities with raw hex or `--sb-*` / BEM in `globals.css`
- Copying `bulletproof-react` or FSD folder trees without an approved migration task
- Treating green `verify` as visual acceptance of the reference clone