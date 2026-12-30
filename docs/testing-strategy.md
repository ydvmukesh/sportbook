# Sportbook — testing strategy

How tests are layered for this repo. **Not** visual acceptance — reference crops are regression ceilings only ([`AGENTS.md`](../AGENTS.md)).

**Related:** [`error-handling.md`](error-handling.md) §4 · [`engineering-standards.md`](engineering-standards.md) §10

**Last aligned:** 2026-12-22 (Phase 7).

---

## 1. Testing pyramid (Sportbook)

```text
                    ┌─────────────────────┐
                    │ reference-compare   │  Pixel regression ceilings (P2–P8 harness)
                    │ test:p8-intake      │  User intake crops when manifest says so
                    └──────────┬──────────┘
                               │
              ┌────────────────┴────────────────┐
              │  Integration / e2e (Playwright) │  Shell, flows, a11y smoke, chrome specs
              │  test:integration, test:e2e   │
              └────────────────┬────────────────┘
                               │
         ┌─────────────────────┴─────────────────────┐
         │  Component / contract (Playwright + import) │  ui-state, routes, tokens
         │  foundation-01-ui-state, sports-route, …  │
         └─────────────────────┬─────────────────────┘
                               │
              ┌────────────────┴────────────────┐
              │  Static gates (no browser)       │  import boundaries, lint, typecheck, css-vars
              └──────────────────────────────────┘
```

### What to add (approved work)

| Layer | Add when | Examples |
|-------|----------|----------|
| **Static** | New import rules, tokens, types | Extend `check-import-boundaries.mjs`, `check:css-vars` |
| **Contract / unit-style** | Pure `lib/` behavior changes | `foundation-01-ui-state.spec.ts`, `sports-route.spec.ts`, `format-display-odds.spec.ts` |
| **Integration** | Cross-region behavior (slip, express, layout) | `p7-integration.spec.ts`, `bet-slip-save-load.spec.ts` |
| **Feature chrome** | Section structure / data-ui contracts | `match-listing-*.spec.ts`, `left-sidebar-*.spec.ts` |
| **Reference compare** | New crop harness or ceiling change | `tests/reference-compare/*` |
| **P8 intake** | New manifest `compareTarget` | `test:p8-intake` |

### What not to add (without owner approval)

| Avoid | Why |
|-------|-----|
| Jest/Vitest duplicate of Playwright contract tests | `foundation-01` already exercises `ui-state` in Node via Playwright |
| Snapshot “visual acceptance” of full page | `visual-home` is self-regression only |
| Full `test:e2e` all browsers on every local commit | Slow; CI runs multi-browser |
| Tests that depend on production API | UI-first mock phase |
| Brittle pixel asserts outside reference-compare harness | Use crops + ceilings |

---

## 2. Playwright projects (viewport truth)

| Project | Viewport | Use |
|---------|----------|-----|
| `desktop-reference` | 1920×1080 | Layout, integration, most feature specs |
| `mobile-reference` | 390×844 | Mobile shell / reference behavior |
| `tablet-chrome` | 768×1024 | Tablet shell |
| `chromium` | 1280×720 | Functional smoke — **not** acceptance size |
| `mobile-chrome` | Pixel 5 | Legacy mobile functional |

Authoritative mapping: [`references/crops/manifest.json`](../references/crops/manifest.json).

---

## 3. npm scripts map

| Script | Scope |
|--------|--------|
| `check:import-boundaries` | Architecture import rules |
| `check:css-vars` | Token hygiene |
| `lint` / `typecheck` | ESLint + TSC |
| `build` | Next production build — **owner approval** on locked turns |
| `check` | css-vars + boundaries + lint + typecheck + **build** |
| `test:integration` | `p7-integration` @ desktop + mobile-reference + tablet |
| `test:reference-compare` | Layout/section crop regression |
| `test:p8-intake` | User intake compares |
| `test:e2e` | Full Playwright suite (CI) |
| `verify` | `check` + `test:integration` + `test:reference-compare` |

---

## 4. Recommended command order

### Local (default handoff — no build unless approved)

```text
npm run check:import-boundaries
npm run check:css-vars
npm run lint
npm run typecheck
npm run test:integration
```

Add targeted specs from [`error-handling.md`](error-handling.md) §4 when touching errors/storage.

Add `npm run test:reference-compare` when layout/colors may move crop diffs.

### Local (full technical gate — owner says build yes)

```text
npm run verify
```

### CI (`.github/workflows/playwright.yml`)

1. `npm run check:css-vars`
2. `npm run check:import-boundaries`
3. `npm run lint`
4. `npm run typecheck`
5. `npm run build`
6. `npx playwright install --with-deps …`
7. `npm run test:e2e`

**Note:** CI does not run `test:integration` alone; full e2e supersedes it. Optional future split: smoke job with steps 1–4 + `test:integration` without full e2e (`SAFE_TO_DEFER`).

---

## 5. Gap test proposal (ARCH-006 — not implemented)

**Goal:** Prove `BettingDashboardWithRail` wires `EventRow` stream control → `BettingPanelProvider.openStream` without layout importing dashboard internals.

| Field | Value |
|-------|--------|
| **File** | `tests/match-dashboard-stream-bridge.spec.ts` (proposed) |
| **Project** | `desktop-reference` |
| **Steps** | 1) `goto /` 2) Locate row with stream affordance (`data-ui` / aria from `event-row`) 3) Click open-stream control 4) Expect `[data-region="betting-panel-stream"]` or stream widget visible / expanded rail |
| **Skips** | If mock feed has no `streamAvailable` on UEFA row, use first row with stream icon in feed |
| **Regression** | ARCH-006 refactor must keep bridge in `betting-dashboard-with-rail.tsx` only |

Say **`implement stream bridge test`** on a turn to add this spec.

---

## 6. Phase 7 classifications

| Item | Label |
|------|--------|
| Testing strategy doc + pyramid | `REQUIRED_NOW` |
| CI import-boundaries step | `REQUIRED_NOW` |
| ARCH-006 Playwright spec | **Proposed** — implement on explicit go |
| Split CI smoke vs full e2e | `SAFE_TO_DEFER` |
| Unit test runner (Vitest) | `SAFE_TO_DEFER` |

---

## 7. Validation

After doc-only: none. After CI edit: push/PR watches workflow.

After new specs: run named files with `--project=desktop-reference`.