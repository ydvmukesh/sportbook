# Sportbook — error handling

Failure routing for the mock-phase UI. **Convention source:** [`references/ERROR-AND-UI-STATE-HANDLING.md`](../references/ERROR-AND-UI-STATE-HANDLING.md). **Contracts:** [`src/lib/ui-state.ts`](../src/lib/ui-state.ts).

**Last aligned:** 2026-12-22 (Phase 6).

---

## 1. Failure kind → UI surface matrix

| `UiFailure.kind` | Typical cause (mock / future API) | UI surface | User recovery |
|------------------|-----------------------------------|------------|---------------|
| `network` | Offline, `TypeError` | Section `SectionStatus` or sidebar `LeftSidebarStatusCard` | Manual **Retry** |
| `request` | HTTP 4xx/5xx (future), thrown `Error` | Section / sidebar status | Manual **Retry** |
| `invalid` | Schema / validation failed | Section `SectionStatus` | **Retry** or fix data source |
| `unavailable` | Unsupported locale, feature off | Section status or `notFound()` | Navigate away / home |
| `partial` | One feed failed in a batch (future) | Keep other sections; failed section only | Per-section retry |
| `refresh` | Stale-while-revalidate failure | `SectionStatus` banner (`stale: true`); content kept | **Retry** refresh |
| `unexpected` | Render throw in a section | `SectionErrorBoundary` → `SectionStatus` | Boundary **Retry** remounts section |

### Surface by scope

| Scope | Mechanism | `data-ui` / marker | Handles |
|-------|-----------|-------------------|---------|
| **Route render** | `src/app/error.tsx` | `app-error` | Uncaught errors in RSC/client under root layout (not async handlers) |
| **Root layout crash** | `src/app/global-error.tsx` | `app-global-error` | Errors outside or breaking root layout |
| **Missing route / live id** | `not-found.tsx`, `proxy.ts` rewrite | `app-not-found` | Unknown match id without shell wrap |
| **Section fetch** | `ResourceState` + `SectionStatus` | `section-status` | Favorites retry, future independent feeds |
| **Section render** | `SectionErrorBoundary` | `section-status` (`failure=unexpected`) | Isolated deck/widget throw |
| **Shell sidebar (whole column)** | `SidebarLoadState` on `SportsSidebar` / `BettingPanel` | `left-sidebar-status`, collapsed `!` chip | **loading / empty / error** when wired (today default `loaded`) |
| **Mock submit** | `ActionState` + inline alert in widget | `registration-widget` | Register **pending** / **error** (no route error) |
| **Bet slip actions** | Panel status + dialogs | `bet-slip-panel` | Save/load/clear messages |

**Do not** use `error.tsx` for failed `fetch`, favorites retry, or Register click failures.

---

## 2. Layer responsibilities (short)

| Layer | On failure |
|-------|------------|
| Repository / service | Throw or return typed result; map to `UiFailure` at service edge (future) |
| Server layout | Favorites + recommended isolated in `loadBettingShellData` so one optional feed failure does not block shell |
| Section component | `settleResource` / explicit `ResourceState`; `SectionStatus` + retry |
| `SectionErrorBoundary` | Catch render errors; log; compact error + retry with child remount |
| Route `error.tsx` | Log + `AppStatusScreen` + retry segment |

---

## 3. Gaps inventory (Phase 6)

| Gap | Severity | Status |
|-----|----------|--------|
| Favorites: resource + boundary + server action retry | — | **Done** (`favorite-matches-panel.tsx`) |
| Registration: action gate + inline error | — | **Done** |
| Recommended: resource + boundary + server action retry | — | **Done** (`recommended-panel.tsx`, mirrors favorites) |
| Top competitions / Top games deck | Low | **SAFE_TO_DEFER** — same pattern as recommended when needed |
| `sidebarState` loading/error never set from layout (always `loaded`) | Low | **SAFE_TO_DEFER** until partial shell load exists |
| Locale on `error.tsx` (`DEFAULT_LOCALE` only) | Low | **SAFE_TO_DEFER** with multi-locale routes |
| Dashboard / main column section boundaries | Low | **SAFE_TO_DEFER** — mock JSON rarely throws |

---

## 4. Playwright smoke list (error-related)

Run after error, boundary, or storage changes (`desktop-reference` unless noted):

| Spec | What it checks |
|------|----------------|
| [`tests/next-001-error-not-found.spec.ts`](../tests/next-001-error-not-found.spec.ts) | 404 live match, `app-not-found`, `app-error` source markers |
| [`tests/foundation-01-ui-state.spec.ts`](../tests/foundation-01-ui-state.spec.ts) | `ui-state` helpers / section status behavior |
| [`tests/left-sidebar-favorites.spec.ts`](../tests/left-sidebar-favorites.spec.ts) | Favorites empty / deck chrome |
| [`tests/betting-panel-mobile-app.spec.ts`](../tests/betting-panel-mobile-app.spec.ts) | Promo + **NEXT-002** hydration after dismiss |
| [`tests/bet-slip-save-load.spec.ts`](../tests/bet-slip-save-load.spec.ts) | Save/load + **NEXT-002** hydration with stored coupon |
| [`tests/registration-widget.spec.ts`](../tests/registration-widget.spec.ts) | Registration chrome / submit path |
| [`tests/p7-integration.spec.ts`](../tests/p7-integration.spec.ts) | Cross-shell smoke (layout + rails + main) |

```text
npx playwright test tests/next-001-error-not-found.spec.ts tests/foundation-01-ui-state.spec.ts tests/left-sidebar-favorites.spec.ts tests/betting-panel-mobile-app.spec.ts tests/bet-slip-save-load.spec.ts tests/registration-widget.spec.ts --project=desktop-reference
npm run test:integration
```

---

## 5. Phase 6 classifications

| Item | Label |
|------|--------|
| Error matrix + smoke list | `REQUIRED_NOW` |
| Boundary retry remount fix | `REQUIRED_NOW` |
| Recommended deck boundary | `REQUIRED_NOW` (one gap) |
| Wire shell `sidebarState` from failed layout load | `SAFE_TO_DEFER` |
| API error mapping | `API_CONTRACT_REQUIRED` |

---

## 6. Validation

```text
npm run lint
npm run typecheck
```

Plus §4 Playwright smokes when behavior changes.