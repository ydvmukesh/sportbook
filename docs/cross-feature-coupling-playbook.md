# Cross-feature coupling playbook

How to **classify**, **allow**, and **untangle** imports between Sportbook feature folders. Use with [`architecture-blueprint.md`](architecture-blueprint.md). Evidence base: [`docs/audit/02-frontend-architecture.md`](audit/02-frontend-architecture.md) (ARCH-005, ARCH-006, ARCH-007) plus live `import` scans.

**Do not** start refactors from this doc alone — tie each change to a remediation ID, P8 scope, or an approved micro-task.

---

## 1. Feature map (this repo)

We use **folder-as-feature** (not `src/features/*`):

| Feature folder | Scope | Shell? |
|----------------|--------|--------|
| `components/layout/` | Grid, sidebars, rails, mobile chrome, sport icons, stream widget | **Yes** — composition root |
| `components/dashboard/` | Match feed, toolbar, live detail, express, odds | No |
| `components/bet-slip/` | Slip state + panel + dialogs | No |
| `components/registration/` | Mock registration UI | No |
| `components/promo/` | Hero, games, events strip | No |
| `components/sports/` | `SportsNavProvider` (filter / LIVE|SPORTS) | Provider only |
| `components/ui/`, `components/a11y/` | Shared primitives | **Shared layer** |

**Shell** (`SportbookShell`, `BettingPanel`, `mobile-header-actions`, `mobile-bottom-bar`, `mobile-edge-rail`) may import every feature — that is **composition**, not a violation.

```mermaid
flowchart BT
  shared["ui / a11y / lib / types"]
  sports["sports provider"]
  dashboard["dashboard"]
  betslip["bet-slip"]
  reg["registration"]
  promo["promo"]
  layoutInner["layout non-shell widgets"]
  shell["layout shell\nSportbookShell BettingPanel mobile-*"]

  shared --> sports
  shared --> dashboard
  shared --> betslip
  shared --> reg
  shared --> promo
  shared --> layoutInner
  sports --> dashboard
  sports --> layoutInner
  betslip --> dashboard
  betslip --> layoutInner
  dashboard --> layoutInner
  betslip --> layoutInner
  dashboard -.->|"avoid"| betslip
  betslip -.->|"trim"| layoutInner
  dashboard -.->|"trim via callback"| layoutInner
  shell --> dashboard
  shell --> betslip
  shell --> reg
  shell --> promo
  shell --> layoutInner
```

---

## 2. Coupling tiers

| Tier | Rule | Example |
|------|------|---------|
| **S0 — Shared** | Any feature may import `ui`, `a11y`, `lib`, `types`, `messages` via `i18n` | `SbButton`, `cn`, `SportEvent` |
| **S1 — Shell compose** | Shell imports feature entry components | `BettingPanel` → `BetSlipPanel`, `RegistrationWidget` |
| **S2 — Provider at shell** | Features use hooks from providers mounted in shell | `useBetSlip`, `useSportsNav`, `useBettingPanel` **only if** provider wraps both sides |
| **S3 — Shared presentation** | Cross-feature **visual** reuse of a dumb component | `SidebarSportIcon` used in dashboard rows (today) |
| **S4 — Feature → feature** | Feature A imports feature B module | **Review** — prefer S1 composition or S0 extract |
| **S5 — Inverted** | Layout/widget imports feature internals beyond panel entry | **Trim** — e.g. bet-slip → betting-panel footer widgets |

**Target shape (Bulletproof-aligned):** S0 + S1 + narrow S2; shrink S4/S5 over time.

---

## 3. Live inventory (cross-folder imports)

### S1 — Expected shell composition

| Consumer | Imports | Status |
|----------|---------|--------|
| `sportbook-shell.tsx` | `bet-slip`, `dashboard`, `promo`, `sports` | Keep |
| `betting-panel.tsx`, `betting-panel-collapsed-edge.tsx` | `bet-slip`, `registration` | Keep |
| `mobile-header-actions.tsx`, `mobile-bottom-bar.tsx`, `mobile-edge-rail.tsx` | `bet-slip`, `registration` | Keep |

### S2 — Provider coupling (acceptable if providers stay in shell)

| Consumer | Hook / provider | Partner region |
|----------|-----------------|----------------|
| `odds-cell.tsx`, `event-markets-drawer.tsx`, `express-day-panel.tsx` | `useBetSlip` | Shell |
| `filtered-betting-dashboard.tsx`, toolbar, sidebar tree, icon rail | `useSportsNav` | Shell |
| `event-row.tsx` | `onOpenStream` callback from shell | **Done (2026-12-22):** [`betting-dashboard-with-rail.tsx`](../src/components/dashboard/betting-dashboard-with-rail.tsx) bridges `useBettingPanel` |
| `favorite-bet-widget.tsx` | `useBetSlip` | layout widget + slip |

### S3 — Shared icon / card reuse

| Consumer | Import |
|----------|--------|
| `dashboard/*`, `layout/*`, `ui/compact-match-card` | `SidebarSportIcon` from `@/components/ui/sidebar-sport-icon` (**done 2026-12-22**) |
| `deck-match-card.tsx` | `useBetSlip` |

**Play:** If reuse grows, extract `components/shared/sport-icon.tsx` (or move icon to `ui/`) — **one** move, then update imports. Do not duplicate SVG paths.

### S5 — Trim candidates (feature imports layout widgets)

| Consumer | Imports | Status |
|----------|---------|--------|
| `bet-slip-panel.tsx` | *(was)* layout rail widgets | **Done (2026-12-22):** slot props `emptyChrome` / `registrationFooter`; shell composes via [`bet-slip-band.tsx`](../src/components/layout/shell/bet-slip-band.tsx) |

### Other cross-links

| Consumer | Imports | Tier |
|----------|---------|------|
| `left-sidebar-sports-tree.tsx` | `sport-championship-*` from layout | S4 within layout — OK |
| `sportbook-shell.tsx` | Home composition only in routes | **Done (2026-12-22):** `mainContent` required; no in-shell home fallback (ARCH-004) |

---

## 4. Playbook patterns

### P1 — Compose at shell (preferred for S5)

**When:** Feature A needs UI that “lives” in region B (empty slip → favorite bet + reg footer).

**Do:**

1. Keep `BetSlipPanel` responsible only for slip body/tabs/stake UI.
2. In `BettingPanel` (or mobile sheet wrapper), render:

   `favoriteBetsFeed && selections.length === 0 ? <FavoriteBetWidget /> : null`  
   and registration footer **below** the panel, not inside it.

3. Pass `favoriteBetsFeed` only to shell/betting-panel, not into slip internals unless slip truly needs it.

**Verify:** `bet-slip-panel.tsx` has no `@/components/layout/betting-panel-*` imports.

---

### P2 — Callback / slot props (preferred for dashboard → rail)

**When:** `EventRow` must open stream (`useBettingPanel`) — dashboard should not depend on layout provider.

**Do:**

1. Add optional `onOpenStream?: (eventId: string) => void` on `EventRow` (or `EventRowControls`).
2. `FilteredBettingDashboard` / `ChampionshipGroup` receive callback from a thin client wrapper **or** from shell-injected context boundary.
3. **Smallest step:** wrapper `MainDashboardWithRail` in `layout/` that calls `useBettingPanel` and passes callback down — coupling moves **up** one level without new libraries.

**Avoid:** New global event bus or Zustand for stream state.

---

### P3 — Extract to shared (S3 hardening)

**When:** Same dumb component used in `layout` and `dashboard` (`SidebarSportIcon`, `TeamFlagIcon`).

**Do:**

1. Move file to `components/ui/` or `components/shared/` (pick one convention; today `ui` is fine).
2. No provider imports in the extracted component.
3. Update imports in one PR; run `test:integration` + affected Playwright specs.

**Do not:** Copy component into dashboard folder.

---

### P4 — Provider scope check (before new `useX`)

**When:** Adding `useBettingPanel` / `useBetSlip` in a new component.

**Checklist:**

1. Is the component always under `SportbookShell` provider tree? (See `(betting)/layout.tsx`.)
2. If used in Storybook/tests, wrap with the same providers or pass props instead.
3. Prefer **props over context** for server-rendered subtrees and one-off actions.

---

### P5 — lib must stay feature-agnostic

**Rule:** `src/lib/*` imports only `types` and other `lib` — never `components/sports`, `bet-slip`, etc.

**Fixed example:** `filter-dashboard.ts` uses `LiveMenuCoverage` from `@/types/sportbook` (not from provider).

---

### P6 — Data boundary (not coupling, but related)

Client features must not import `@/services`, `@/repositories`, or `@/data`. Use server props or `src/actions/*` for retry/mutations. See blueprint §6.

---

## 5. Decision tree (new import)

```text
Import from another feature folder?
├─ NO → use ui/lib/types/actions
└─ YES
   ├─ Am I SportbookShell / BettingPanel / mobile shell?
   │  └─ YES → S1 compose (OK)
   ├─ Is it only a React context hook from shell provider?
   │  └─ YES → S2 (OK if provider documents scope); else P4
   ├─ Is it a presentational helper with no provider/state?
   │  └─ YES → S3; consider P3 extract to ui/
   └─ Else → S4/S5
      ├─ Can shell compose instead? → P1
      ├─ Can parent pass callback/slot? → P2
      └─ Else → stop; owner task + audit note required
```

---

## 6. Suggested remediation order (smallest blast radius)

| Order | Item | Pattern | Primary files | Tests to run |
|-------|------|---------|---------------|--------------|
| 1 | Empty-slip rail chrome | P1 + slots | `bet-slip-band.tsx`, `bet-slip-panel.tsx` | `bet-slip-save-load`, P7 integration |
| 2 | Stream open from match row | P2 | `dashboard/betting-dashboard-with-rail.tsx`, `event-row.tsx` | `match-listing-*`, integration |
| 3 | Sport icon home | P3 | `ui/sidebar-sport-icon.tsx` | `left-sidebar-*`, reference compare if P8 sidebar |
| 4 | `TeamFlagIcon` in `ui/`; `compact-match-card` stays shared UI | P3 | `ui/team-flag-icon.tsx` | `match-listing-*`, toolbar specs |
| 5 | Shell default main vs route-only main | required `mainContent` | `sportbook-shell.tsx`, `(betting)/layout.tsx` | integration |

Items 1–2 map to ARCH-005 / ARCH-006. Register new tasks in [`master-task-register.md`](remediation/master-task-register.md) when starting work.

---

## 7. Verification commands

After any coupling change:

```bash
# Cross-feature imports (manual review — adjust path segments as needed)
rg "from [\"']@/components/(layout|dashboard|bet-slip)" src/components --glob "*.tsx"

# Client must not reach data layer
rg "from [\"']@/(services|repositories|data)/" src/components

npm run lint
npm run typecheck
npm run test:integration
```

Boundary CI: `npm run check:import-boundaries` (see `scripts/check-import-boundaries.mjs`). Optional ESLint `import/no-restricted-paths` later if `eslint-plugin-import` is approved.

---

## 8. What not to do

- Introduce Zustand/Redux to “fix” coupling.
- Import across features “just once” without shell composition — debt accumulates.
- Move providers to root `app/layout.tsx` without testing route remount behavior (ARCH-012).
- Split folders to match FSD names without changing import graph.

---

## 9. Quick reference

| Audit ID | Issue | Playbook |
|----------|-------|----------|
| ARCH-005 | Bet slip → betting-panel widgets | P1 |
| ARCH-006 | Event row → `useBettingPanel` | P2 |
| ARCH-007 | lib → client provider types | P5 (fixed for filter-dashboard) |
| ARCH-004 | Shell owns home default main | §3 inventory + remediation order #5 |