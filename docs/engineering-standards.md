# Sportbook — engineering standards

Coding conventions for this repo, aligned with [Bulletproof React — project standards](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-standards.md) and existing Sportbook policy. **Orientation:** [`architecture-blueprint.md`](architecture-blueprint.md). **Visual locks:** [`references/USER-CORRECTIONS.md`](../references/USER-CORRECTIONS.md) / P8.

**Last aligned:** 2026-12-30 (Locked Standards).

---

## Locked Project Standards

- **Data:** `Server Component -> Service -> Repository -> props`. Use Server Actions (`src/actions/*`) for client-triggered actions; client components must not import repositories, services, or `src/data/*`.
- **State:** URL for shareable filters and navigation; Context only for shared cross-component state; `useState` for local UI.
- **Components:** Server Components by default; `"use client"` only in small leaf components.
- **Loading:** `loading.tsx` and `<Suspense>` following [`.agents/rules/skeleton-loading-standard.md`](../.agents/rules/skeleton-loading-standard.md).
- **Styling:** Tailwind v4 `@theme` tokens and `cn()`; inline `style={{ ... }}` only for runtime-computed values.
- **Naming:** Domain-based folders (`sports-nav`, `betting-panel`, `statistic`, `results`, etc.).
- **Reuse & Approvals:** Reuse existing primitives (`src/components/ui/`, `src/components/a11y/`). Ask the owner before adding a dependency or introducing a new pattern.

---

## 1. Scope and workflow

- One **approved micro-task** at a time (P8 intake, remediation ARCH-*, or blueprint phase). No unrelated refactors.
- Tag significant decisions: `REQUIRED_NOW` | `PRESERVE_EXISTING` | `SAFE_TO_DEFER` | `API_CONTRACT_REQUIRED` | `OWNER_DECISION_REQUIRED` (see blueprint §9).
- Ask before `npm run build` or the build step of `npm run check` when permission locks apply.

---

## 2. TypeScript

| Rule | Project setting |
|------|-----------------|
| Strict mode | `"strict": true` in `tsconfig.json` |
| Path alias | `@/*` → `src/*` |
| JSON modules | `resolveJsonModule` — repositories only for fixtures |
| Client boundaries | `"use client"` only when needed (state, events, browser APIs) |

Prefer explicit types on public props and service DTOs (`src/types/sportbook.ts`). Avoid `any`; use narrow unions for UI state (`src/lib/ui-state.ts`).

---

## 3. React and Next.js

- **Server Components by default** in `app/` and static section trees; place `"use client"` only in small leaf components for new and refactored code.
- **Known Tech Debt (Grandfathered):** Existing oversized client components (`>= 250` lines, e.g. `bet-slip-panel.tsx` 997L, `match-dashboard-toolbar.tsx` 858L, `event-markets-drawer.tsx` 819L, `live-match-detail-view.tsx` 710L, `left-sidebar-sports-menu-header.tsx` 562L, `championship-group.tsx` 533L) are grandfathered; do not refactor them solely to meet the leaf rule unless a task requires touching them.
- **Data on the server:** `app` → `services` → `repositories` → `data/en/*.json`. No HTTP client in the mock phase.
- **Client data retry / submit:** `src/actions/*` (`"use server"`) → `services` — not `@/services` from client components.
- **Compose features at the shell** (`SportbookShell`, `RightRailBetSlipBand`, route `page.tsx`). See [`cross-feature-coupling-playbook.md`](cross-feature-coupling-playbook.md).
- Preserve layout/test hooks: `data-ui`, `data-sb`, `data-layout-column`, `data-region`, collapse grid attrs.

---

## 4. Styling

- Tailwind **v4 utilities** in TSX via `cn()` ([`src/lib/cn.ts`](../src/lib/cn.ts)).
- Colors/spacing: semantic tokens in `src/styles/tokens.css` + `@theme inline` in `globals.css` — **no raw hex in TSX**, no `--sb-*` / new BEM blocks in `globals.css`.
- Typography scale (user lock): **16 / 14 / 12 / 10 px** — `text-base`/`text-lg`, `text-md`, `text-sm`, `text-2xs`.
- Control height: **32px** border-box (`h-control`, `min-h-8`).
- Run `npm run check:css-vars` when touching tokens or component color classes.

---

## 5. i18n and copy

- User-visible strings in `src/messages/en.json`; use `t(locale, key)` from components.
- Shared generic labels (e.g. Previous / Next): `common.normal.*` — do not duplicate per section.

---

## 6. UI state and errors

Follow [`references/ERROR-AND-UI-STATE-HANDLING.md`](../references/ERROR-AND-UI-STATE-HANDLING.md):

- **Resource state** (section fetch) vs **action state** (clicks/submits) — do not merge.
- Route errors: `error.tsx` / `global-error.tsx`. Section failures: `SectionStatus`, skeletons, manual retry.
- No new global loader or state library for errors.

---

## 7. Import boundaries

Enforced by `npm run check:import-boundaries` ([`scripts/check-import-boundaries.mjs`](../scripts/check-import-boundaries.mjs)) — *note: script update to distinguish Server vs Client components in `components/` is scheduled for Phase 2*:

| Area | Rule |
|------|------|
| Client Components (`"use client"`) | Must **never** import `@/services`, `@/repositories`, or `@/data` |
| `components/sections/` (Server Components) | May call `@/services` and pass serializable props down to Client Components |
| `bet-slip/` | No `@/components/layout` |
| `ui/` | No `@/components/dashboard` |
| `lib/` | No `@/components` |
| `dashboard/` | No `layout/` except bridge `betting-dashboard-with-rail.tsx` → `layout/shell/right-rail-provider` only |
| `registration/`, `promo/` | No `layout/`, `bet-slip/`, or `dashboard/` |
| `services/`, `repositories/` | No `@/components` |

Documented exceptions: `src/proxy.ts` → menu JSON; shell S1/S2 coupling in coupling playbook.

ESLint does **not** duplicate these rules yet (see §9).

---

## 8. File and component conventions

- **Feature folders** under `src/components/{layout,dashboard,bet-slip,registration,promo,sports}`.
- **Shared presentational** pieces in `src/components/ui/` and `a11y/` (e.g. `SidebarSportIcon`, `TeamFlagIcon`, `SbButton`).
- **One component per file** when practical; colocate small private helpers in the same file.
- **Naming:** PascalCase components; `*-provider.tsx` for React context; `*.repository.ts` / `*.service.ts` for data layer.
- **Assets:** copy from `references/assets/` to `public/assets/` when task-verified; do not edit `references/assets/`.

---

## 9. Tooling gaps (Phase 2 — not blocking)

| Tool | Gap | Action |
|------|-----|--------|
| ESLint | Only `eslint-config-next` (core-web-vitals + TS). No `import/no-restricted-paths`. | **PRESERVE_EXISTING** — boundary script is source of truth |
| ESLint | Occasional `@next/next/no-img-element` on sport SVG `<img>` in `ui/sidebar-sport-icon.tsx` | **SAFE_TO_DEFER** unless P8/icon task touches file |
| ESLint | Unused import warnings (e.g. `event-row.tsx`) | Fix when editing that file |
| TypeScript | No `noUnusedLocals` / `noUnusedParameters` beyond strict defaults | **SAFE_TO_DEFER** — lint catches many cases |
| TypeScript | `allowJs: true` | **PRESERVE_EXISTING** — Next default |
| Tests | Playwright browsers may be missing locally | `npx playwright install` before e2e |
| CI | `check` includes build; owner approval per Cursor/P8 lock locally | Run `lint` + `typecheck` + `check:import-boundaries` without build |

Optional later: ESLint `no-restricted-imports` mirroring the script — only after rule parity is agreed (avoid duplicate drift).

---

## 10. Validation (default before handoff)

```text
npm run check:import-boundaries
npm run lint
npm run typecheck
```

Add `npm run check:css-vars` when changing styles/tokens. Add `npm run test:integration` when shell/layout/data wiring changes. Full `npm run verify` only when owner approves build on that turn.

**Testing pyramid and CI order:** [`testing-strategy.md`](testing-strategy.md) (Phase 7).

---

## 11. Deferred stacks

Do **not** add without API contracts and owner approval: Axios/fetch wrappers, TanStack Query/SWR, Zustand/Redux, auth SDKs, websocket clients. See blueprint §8.

---

## 12. Shared UI inventory (Phase 3)

**Stay in `src/components/ui/`** — presentational, reusable, no feature-folder imports:

| Component | Role |
|-----------|------|
| `SidebarSportIcon` | Sport / 1xPlay glyph by token |
| `TeamFlagIcon` | Crest with accessible wrapper |
| `CompactMatchCard` | Toolbar / deck compact match row (props + optional `onToggleStar`) |
| `MatchDashboardToolbarHead` | Primary toolbar band (breadcrumbs, route tabs, mock search) |
| `ToolbarDropdown` | Anchored dropdown shell for toolbar flyouts |
| `SbButton`, `SbSegmentedTabs`, `SbCheckbox`, `SbScrollArea`, `SbScrollSelect` | Controls |
| `SbLoadingDots`, `SectionStatus`, `SectionErrorBoundary`, `SmoothCollapse` | Feedback / boundaries |
| `SbCarouselStepper`, `SbCalendar`, `SbPopoverCard` | Promo / picker chrome |

**Stay in `src/components/a11y/`:** `SbTooltip`.

**Feature containers (hooks, providers, data mapping):** `dashboard/match-dashboard-toolbar.tsx` (sport stream band + flyouts), `layout/right-rail-bet-slip-band.tsx` (composes bet-slip + rail widgets), route `page.tsx` / shell composers.

### Container vs presentational (implemented band)

| Layer | File | Owns |
|-------|------|------|
| Container | `dashboard/match-dashboard-toolbar.tsx` | `useSportsNav`, pathname, championships, dropdown layout, flyout state |
| Presentational | `ui/match-dashboard-toolbar-head.tsx` | Markup for top `bg-primary` band only; props in |

**Pattern:** map feeds and routing in the container; pass serializable tab descriptors (`label`, `href`, `isActive`) into `ui/`. Next candidates (not started): stream toggle row, `toolbar-nested-flyout` props-only surface.

**Right rail:** `RightRailBetSlipBand` + `BetSlipPanel` slot props — already container/presentational split per ARCH-005; no further Phase 3 change.

---

## 13. Token bypass inventory (Phase 3 — fix on approved P8 rows only)

Raw hex in TSX: **none** (comments only in `sb-checkbox.tsx`, `sb-calendar.tsx`).

| Utility / pattern | Files | Suggested semantic token (when approved) |
|-------------------|-------|----------------------------------------|
| `bg-white` | `ui/toolbar-dropdown.tsx`, `dashboard/toolbar-nested-flyout.tsx`, `match-dashboard-toolbar.tsx` (dropdown rows / flyouts) | e.g. `bg-surface-main` or dedicated `bg-toolbar-flyout` |
| `bg-white/30` | `match-dashboard-toolbar.tsx` (stream toggle track off) | `bg-nav-toggle-track` or opacity variant on semantic surface |
| `border-white/15` | `match-dashboard-toolbar-head.tsx`, toolbar bands | `border-nav-on-primary` |
| `text-white` | `mobile-edge-rail.tsx`, `mobile-header-actions.tsx`, `mobile-bottom-bar.tsx` | `text-text-on-nav` where on CTA/live badge |
| `hover:bg-white` | `match-dashboard-toolbar.tsx` (All sports / Esports triggers) | `hover:bg-surface-main` |

**Policy:** inventory only until a P8 diff row + `go` names the utility. Do not change global `--color-page-bg` / nav tokens without blast-radius note.

---

## 14. Data layer pointer (Phase 4)

Mock-phase API seam (no HTTP): [`api-layer.md`](api-layer.md) — `getBettingShellData` / `getHomePageData`, per-feed types, repository swap point, `repository-contracts.ts`.

---

## 15. Component naming (React + Bulletproof)

Aligned with [React — components](https://react.dev/learn/your-first-component), [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure), and [Bulletproof React — project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md). New and touched files follow this; no repo-wide renames without an approved micro-task.

### Files

- Path: `src/components/{feature}/kebab-case.tsx` using **domain-based folders** (`layout/shell`, `layout/sports-nav`, `layout/betting-panel`, `layout/mobile`, `dashboard`, `bet-slip`, `registration`, `promo`, `results`, `statistic`, `sections`, `ui`, `a11y`). New code must use domain-based folder and component names.
- **One primary component per file** when possible. Unexported helpers may stay in-file; shared non-UI logic → `src/lib/`.
- **Documented multi-export exceptions:** skeleton/status modules (`left-sidebar-skeleton.tsx`, `right-rail-skeleton.tsx`); `mobile-sheet.tsx` (`SheetOverlay`, `BottomSheet`).

### Export names

| Kind | Pattern | Examples |
|------|---------|----------|
| UI component | `PascalCase` | `EventRow`, `SportbookShell` |
| Context | `{Name}Provider` + `use{Name}` | `BetSlipProvider`, `useBetSlip` |
| Design-system | `Sb{Name}` in `ui/` / `a11y/` | `SbButton`, `SbTooltip` |
| Shell chrome (legacy exceptions) | `LeftSidebar*`, `RightRail*`, `Mobile*` | `LeftSidebarDeck`, `MobileBottomBar` |
| Props | `{ComponentName}Props` | `RegistrationWidgetProps` |
| Helpers | `camelCase`; prefer `lib/` if shared | `sbButtonLinkRel`, `collectSportsMenuRoots` |

**File ↔ export:** primary export should match **PascalCase(file slug)** plus agreed suffixes (`Panel`, `Widget`, `Provider`, `Skeleton`, `Section`). Domain types in [`sportbook.ts`](../src/types/sportbook.ts) may share a name — use `import type` / aliases (`HeroBanner as HeroBannerData`) when a file exports a component with the same conceptual name.

### Test / layout attributes

- Prefer **`data-ui`** and **`data-region`** for Playwright and layout sync.
- Do **not** add new `data-sb` unless a locked crop/spec still requires it ([`AGENTS.md`](../AGENTS.md)).

### Domain glossary (COMPONENT-NAMING-01 — docs only; no type renames in mock phase)

| Term | Use |
|------|-----|
| **Match** | Live/sports menu URLs, sidebar deck cards, `SportMenuMatchNode` |
| **Event** | Main feed rows/types (`SportEvent`, `EventRow`, `eventId` on selections) |
| **Bet slip** | User-facing copy, `bet-slip/` feature, `BetSlipPanel`, `data-region` on slip |
| **Coupon** | Reference persistence mock: `localStorage` key `sportbook:coupon:v1`, `data-ui="coupon-save-load"` (do not rename without SP-13 + intake sync) |
| **Sidebar** *(legacy symbol)* | Left column (`LeftSidebar*`, `SportsSidebar` inside `layout/sports-nav/` & `layout/shell/`) — kept as legacy exception; no renames now |
| **Rail** *(legacy symbol)* | Right column (`RightRail*`, collapsed edge, bet-slip band inside `layout/betting-panel/` & `layout/shell/`) — kept as legacy exception; no renames now |

**Owner decisions (2026-12-22):** Keep dual **Match/Event** vocabulary; keep **coupon** selectors for save/load; **SportsSidebar** name unchanged (siblings use `LeftSidebar*` prefix — see backlog in [`component-naming-01.md`](component-naming-01.md)).

### Suffix cheat sheet

| Suffix | Meaning |
|--------|---------|
| `Panel` | Bounded feature surface in a column or sheet |
| `Widget` | Promo / auxiliary block in a rail |
| `Band` | Horizontal composer (e.g. bet-slip band) |
| `Placeholder` | Routable stub without business UI — prefer over `Stub` in production routes |
| `EmptyState` | Inline empty odds/section affordance |

### Type homonym rule

If a component would share an exported domain type name, suffix the component (`View`, `Card`, `*EmptyState`) or alias the type in the component file (`import type { X as XData }`). Example: `SidebarDeckMatchCard` type in `sportbook.ts` + `DeckMatchCard` component.

### Dead components

No retained public exports without importers — remove or deprecate in hygiene batches (see COMPONENT-NAMING-01 NAME-005).

### Selector namespace

One customer-facing term (**bet slip**) vs persistence (**coupon**): tests and P8 intake may use `coupon-save-load`; new `data-ui` values should align with the glossary above unless a dedicated migration task updates Playwright and [`references/user-intake/manifest.json`](../references/user-intake/manifest.json).

### Out of scope for rename drives

- Feature folder names (`layout`, `dashboard`).
- `Sb*` component prefix (distinct from forbidden `--sb-*` CSS in TSX).
- Playwright project name `mobile-chrome` (unrelated to removed `mobile-chrome.tsx` layout split).