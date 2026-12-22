# Error and UI state handling

Standing convention for loading, empty, error, pending, and retry. Reuse this instead of inventing per-section state machines. Visual locks in [`USER-CORRECTIONS.md`](USER-CORRECTIONS.md) still win on appearance.

**Phase 6 matrix (failure kind → route vs section vs action):** [`docs/error-handling.md`](../docs/error-handling.md).

## Existing solutions to reuse

| Need | Reuse |
|---|---|
| Route render / not-found | `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx`, `AppStatusScreen` (NEXT-001) |
| Hydration-safe client storage | `useSyncExternalStore` patterns from NEXT-002 — see [`docs/state-management.md`](../docs/state-management.md) §3–§4 |
| Sidebar / rail loading | `LeftSidebar*Skeleton`, `RightRail*Skeleton` |
| Sidebar / rail empty and error | `LeftSidebarStatusCard`, `RightRailStatusCard`, `SidebarLoadState` |
| Inline / button loading | `SbLoadingDots`, `SbButton` `loading` |
| Actions | `SbButton` |
| Copy | `src/messages/en.json` via `t()` |
| Data access | Repositories and services on the server; client section retry via `src/actions/*` server actions |

Do not replace these with a second global loader or a new state library.

## Shared contracts

Defined in [`src/lib/ui-state.ts`](../src/lib/ui-state.ts):

- **Resource state** (`loading` / `success` / `empty` / `error`) is for fetched section data.
- **Action state** (`idle` / `pending` / `success` / `error`) is for user submissions.
- Keep those two separate. A pending Register click is not a resource load.
- Failures use `UiFailure.kind`: `network`, `request`, `invalid`, `unavailable`, `partial`, `refresh`, `unexpected`.
- Contracts stay independent of Fetch, Axios, and backend error schemas.

Helpers: `settleResource`, `failedResource`, `classifyUnknownError`, `createActionGate`.

Reusable UI: [`SectionStatus`](../src/components/ui/section-status.tsx), [`SectionErrorBoundary`](../src/components/ui/section-error-boundary.tsx).

## State ownership

- Server layouts own initial homepage composition.
- A section owns its own resource state after first paint when it can fail independently.
- Widgets own action pending locally.
- Do not lift section errors into a page-wide store.

## Responsibilities

| Layer | Does | Does not |
|---|---|---|
| Repository / service | Load and validate mock or future data; return typed results | Render UI |
| Section | Map resource state to skeleton, content, empty, error, retry | Catch render errors only and ignore request failures |
| Action handler | Set pending, block duplicates, show explicit failure | Auto-retry transactional submits |
| `error.tsx` | Unexpected render failures | Async request or click-handler failures |

Log unexpected errors. Do not swallow them.

## When each state is required

- **Loading:** first load with no safe data to show. Reuse the existing section skeleton when one exists.
- **Success:** valid non-empty data. Keep the current successful appearance.
- **Empty:** successful load with no items. Use existing empty copy when the section already has it.
- **Error:** request, network, invalid, or unavailable data and no safe previous payload.
- **Stale / refresh failure:** keep last successful non-transactional content and show a refresh notice. Do not present stale transactional values (odds, stake, slip totals) as confirmed current.
- **Pending:** user action in flight. Disable the control with `SbButton` `loading`.
- **Partial:** one section fails; others keep working.

Retry is manual. No automatic retry policy in this foundation.

## Representative examples

- Favorites: [`FavoriteMatchesPanel`](../src/components/layout/favorite-matches-panel.tsx) — isolated load, empty copy preserved, retry, section boundary.
- Registration: [`RegistrationWidget`](../src/components/registration/registration-widget.tsx) — mock action, pending gate, explicit failure.

`loadHomePageData` loads favorites outside the remaining `Promise.all` so a favorites failure does not take down the homepage.

## Future API boundary

When real APIs arrive, map provider errors into `UiFailure` at the service edge. Do not leak HTTP client types into components. Still deferred: client choice, TanStack Query, auth, automatic retries, websockets, monitoring, backend error schemas.

## Checklist for new components

1. Reuse skeletons, `SectionStatus`, `SbButton`, tokens, and messages.
2. Use resource state for data and action state for submits.
3. Handle expected failures explicitly; do not rely on error boundaries alone.
4. Isolate independent sections.
5. Preserve safe existing content on refresh failure; mark it stale.
6. Block duplicate submits while pending.
7. Keep success UI unchanged.
8. Simulate failures in tests, not with production delays or debug switches.
