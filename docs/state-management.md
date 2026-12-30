# Sportbook — state management (mock phase)

Bulletproof-style **client state** rules for this repo. No Zustand/Redux. UI resource/action patterns: [`references/ERROR-AND-UI-STATE-HANDLING.md`](../references/ERROR-AND-UI-STATE-HANDLING.md).

**Related:** [`architecture-blueprint.md`](architecture-blueprint.md) §7 · [`api-layer.md`](api-layer.md) (server-fed page data)

**Last aligned:** 2026-12-22 (Phase 5).

---

## 1. Rules

1. **Server owns page feeds** — `getBettingShellData` / `getHomePageData` pass props into `SportbookShell` and route `mainContent`. Do not lift section fetch state into a global store.
2. **Local state first** — `useState` in the component that owns the interaction (toolbar flyouts, registration pending, starred events in toolbar).
3. **Context only for cross-region sync** — bet slip selections, sports filter, sidebar/rail collapse, stream panel targets. Do not add new providers without a second consumer region.
4. **No new global store libraries** until `API_CONTRACT_REQUIRED` + owner approval.
5. **Browser persistence** — `localStorage` only behind `safe-storage.ts` + `useSyncExternalStore` with explicit server snapshot (NEXT-002). Never `useState(() => readStorage())` for render-visible UI.
6. **Route errors vs section errors** — keep separate per ERROR-AND-UI-STATE-HANDLING.

---

## 2. State ownership table

| State | Owner | Lifetime | Survives home ↔ live navigation? |
|-------|--------|----------|-----------------------------------|
| Shell feeds (`sportsMenu`, sidebars, rails props) | RSC: `[locale]/(betting)/layout.tsx` + `getBettingShellData` | Per request / layout render | Re-fetched when layout re-renders |
| Home main feeds (`dashboard`, `expressDay`, `homeHero`) | RSC: `[locale]/(betting)/(home)/page.tsx` via `BettingSections` | Per request | N/A (main slot swaps) |
| Statistic routes & filters | URL path segments (`[locale]/(statistic)/statistic/[[...segments]]/page.tsx`) | URL-backed | **Yes** (shareable URL) |
| Bet slip **selections** | `BetSlipProvider` | In-memory while provider mounted | **No** — resets (ARCH-012 / OD-13) |
| Bet slip **saved coupon** snapshot | `BetSlipProvider` via `useSyncExternalStore` → `bet-slip-storage.ts` | `localStorage` key `sportbook:coupon:v1` | **Yes** (storage), not auto-loaded into selections |
| Sports filter (`selectedSportId`, LIVE/SPORTS, stream-only) | `SportsNavProvider` *(current Context exception — review only if these filters need to be shareable via URL)* | In-memory | **No** — remount with shell |
| Tree expand/collapse sets | `SportsNavProvider` | In-memory | **No** |
| Left sidebar collapsed | `LeftSidebarProvider` | In-memory | **No** |
| Right rail collapsed | `BettingPanelProvider` | In-memory | **No** |
| Active stream widgets | `BettingPanelProvider` (`activeStreams`) | In-memory | **No** |
| Mobile app promo dismissed | `BettingPanelMobileAppWidget` + `right-rail-app-promo-storage.ts` | `localStorage` + external store | **Yes** (dismiss persists) |
| Favorites section resource | `FavoriteMatchesPanel` | Client + server action retry | Independent of providers |
| Registration mock submit | `RegistrationWidget` | Local action state | N/A |
| Toolbar stars / dropdown UI | `MatchDashboardToolbar` | Local `useState` | **No** (main remount) |

### Provider tree (mount point)

[`SportbookShell`](../src/components/layout/shell/sportbook-shell.tsx) wraps:

```text
BetSlipProvider
  └ SportsNavProvider
      └ LeftSidebarProvider
          └ BettingPanelProvider
              └ … layout + mainContent + rails
```

Providers live on `[locale]/(betting)/layout.tsx`, so **`children` (home vs live vs results) swap; provider state does not reset** when navigating between routes that share the same layout **unless** the layout remounts. Today `/en`, `/en/live/...`, and `/en/results` share `[locale]/(betting)/layout.tsx` → providers persist across those navigations **when Next keeps the layout instance**. Full page loads reset everything.

**ARCH-012 / OD-13:** Product decision whether slip selections and collapse should survive route changes. Current code: **in-memory provider state survives layout-preserved navigations**; hard refresh clears slip selections. **Not** persisted to storage except explicit Save coupon.

---

## 3. Persistence modules

| Module | Key / API | Hydration pattern |
|--------|-----------|-------------------|
| [`bet-slip-storage.ts`](../src/lib/bet-slip-storage.ts) | `sportbook:coupon:v1` | `readSavedCouponStorageRaw` / `getServerSavedCouponStorageRaw("")` |
| [`right-rail-app-promo-storage.ts`](../src/lib/betting-panel-app-promo-storage.ts) | `sportbook:right-rail-app-promo:dismissed` | `getClientPromoDismissSnapshot` / `getServerPromoDismissSnapshot()` → `null` until client |
| [`safe-storage.ts`](../src/lib/safe-storage.ts) | — | try/catch for iframe / quota |

---

## 4. ARCH-009 / ARCH-010 (hydration) — status

| ID | Issue | Status | Implementation |
|----|--------|--------|----------------|
| ARCH-009 | Promo dismiss mismatch SSR vs client | **Resolved (NEXT-002)** | `useSyncExternalStore` in `right-rail-mobile-app-widget.tsx` |
| ARCH-010 | Coupon read during provider init | **Resolved (NEXT-002)** | `useSyncExternalStore` raw string in `bet-slip-provider.tsx` |

### Test plan (regression)

| Test | Covers |
|------|--------|
| [`tests/betting-panel-mobile-app.spec.ts`](../tests/betting-panel-mobile-app.spec.ts) — `NEXT-002 no React hydration error after dismiss reload` | ARCH-009 |
| [`tests/bet-slip-save-load.spec.ts`](../tests/bet-slip-save-load.spec.ts) — `NEXT-002 saved coupon reload without hydration error` | ARCH-010 |

Run: `npx playwright test tests/betting-panel-mobile-app.spec.ts tests/bet-slip-save-load.spec.ts --project=desktop-reference` (after `npx playwright install`).

---

## 5. Phase 5 classifications

| Item | Label |
|------|--------|
| State ownership doc | `REQUIRED_NOW` |
| ARCH-009/010 useSyncExternalStore | `PRESERVE_EXISTING` |
| ARCH-012 persist slip/collapse across routes | `OWNER_DECISION_REQUIRED` (OD-13) |
| Zustand/Redux | `API_CONTRACT_REQUIRED` / deferred |
| Move providers to root `app/layout` | `SAFE_TO_DEFER` until OD-13 decided |

---

## 6. Validation

After provider or storage changes:

```text
npm run lint
npm run typecheck
npm run test:integration
```

Plus hydration specs above when touching promo or bet-slip storage.