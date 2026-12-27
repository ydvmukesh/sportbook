# Frontend Architecture Standard

**Version 1.0 · 22 December 2026 · Proposed team standard**

**Quick start** — नए project के लिए Part A और Part C इस्तेमाल करें। Sportbook में पहले Part B की relevant row देखें। हर task में केवल बदले हुए behavior की जाँच करें। इस document को पढ़ना implementation की अनुमति नहीं देता।

| Use case | Read |
|---|---|
| Build a new page | A1–A3 and the checklist in C |
| Add a loading state, retry or API integration | A2–A4 |
| Change a shared component, route, layout or theme | A1, A5 and the affected checks in C |
| Continue Sportbook | B and the relevant rules in A |

## Part A — Reusable engineering rules

### A1. Keep ownership clear

Start with a working page. Add structure when a second consumer, a separate lifecycle or a real integration contract justifies it. The paths below describe responsibilities. Keep existing names if they work.

| Responsibility | Owns | Boundary |
|---|---|---|
| Route or page | URL parsing, validation, page composition and metadata | Delegate business rules and formatting |
| Shared layout | Persistent chrome, providers and shared scroll containers | Give each provider the narrowest lifetime that preserves required state |
| Feature | Domain interactions, feature-specific components, local types and tests | Keep private internals inside the feature |
| Shared UI | Accessible controls, interaction states and visual variants | Receive typed props. Avoid feature stores and data fetching |
| Service | Combining data for one use case, including partial-failure rules | Add only when coordination is useful |
| Repository or data access | Reading a data source and returning a frontend contract | Isolate provider-specific fields and errors here |
| Shared models and helpers | Stable contracts, identity, parsing, formatting | Keep pure utilities free of browser and UI dependencies |
| Design system | Primitives, semantic roles, utilities and documented exceptions | Change brand values centrally and verify affected roles |

**Dependency direction** — Pages compose features. Features use shared UI and domain types. Services call data access. Shared UI must work without importing a specific page or feature. If two features need the same concept, first identify who owns it. Extract only the shared contract or behavior.

**Next.js adaptation** — Keep route files thin. Put interactive behavior near the controls that need it. Inspect the import graph before moving a client boundary. Pass serializable data across the server/client boundary. Keep server-only credentials and modules out of client imports. Verify framework behavior against the installed version. [1][2]

**Component decomposition** — Keep each component focused on one responsibility. When a feature component grows large with independent popovers, modals, or local state, extract focused sub-components into the same feature folder (avoiding nested render functions) and leave the parent as a thin orchestrator. [5][8][9]

### A2. Give each state one owner

| Question | Default owner | Verification |
|---|---|---|
| Must refresh, deep links and Back reproduce it? | URL path or query | Enter directly, refresh, Back and Forward |
| Does only one control care? | Local component | Open, close, reset and keyboard behavior |
| Must sibling views retain it during navigation? | Nearest persistent parent or provider | Navigate and return without losing state |
| Is it fetched business data? | Server read or existing query cache | One authoritative result per request identity |
| Must it survive reload? | Explicit persistence contract | Fresh, saved, malformed and unavailable storage |
| Is the user submitting something? | Action state, separate from resource state | Pending, duplicate prevention, success, failure and recovery |

Keep derived state derived. A URL-selected event and an expanded sidebar branch can have separate owners. Do not mirror the selected event in a second store. Define what resets on client navigation, browser history, full reload and account change.

### A3. Keep mock data replaceable

**Today** — A fixture supplies typed data through existing data access. Map only differences. **Later** — Validate the real response at the integration boundary, map it to the frontend contract and reuse the same rendering tests.

- Keep dynamic content in fixtures, static copy in messages, branding in configuration or tokens, and temporary UI state in React.
- Keep display names and slugs separate from identity. Preserve identifier strings. Confirm uniqueness scope and parent relationships using evidence.
- Keep numbers and display strings separate. Never use rounded labels as calculation inputs. Preserve null, missing, unavailable and zero as distinct cases when their meanings differ.
- Give a component the fields it renders. Avoid threading the entire page payload through unrelated components.
- Before a provider swap, compare real fixtures with the model for identifiers, units, precision, timestamps, nullability, status meanings, pagination and errors. Record mismatches. A mapper cannot invent unavailable fields or resolve different business rules.

**Defer until required** — HTTP client, query cache, external store, authentication transport, retries, live updates and multi-provider adapters. Record the requirement that would justify each choice. Avoid empty folders and placeholder wrappers.

### A4. Isolate failures and loading

Select only applicable rows. For each section, name what is essential for the page to render and what can fail independently. Expected failures need explicit handling. Reserve error boundaries for unexpected rendering failures. [3]

| Situation | UI behavior | Smallest useful check |
|---|---|---|
| Initial read | Use a matching skeleton when delay is visible. Reserve stable space | Slow response then success |
| Valid empty result | Explain the empty state and any useful action | Empty list without an error |
| Optional section fails | Show a local fallback. Keep healthy sections usable | Reject one optional read |
| Essential data unavailable | Show the affected scope's recovery view | Distinguish unavailable data from an unknown entity |
| Timeout, offline or invalid payload | End pending state, show safe copy and allow a safe retry | Failure, failed retry, successful retry |
| Selection changes during a request | Cancel obsolete work where supported or ignore stale results by request identity | Select A then B, resolve B before A |
| Background refresh fails | Keep safe prior content with freshness feedback where justified | Do not allow stale sensitive actions |
| Submit pending or result unknown | Guard duplicate clicks. Preserve user input. Reconcile uncertain outcomes | Double click and lost response |
| Unexpected render exception | Nearest useful error boundary with recovery | Trigger in isolation, recover and inspect unaffected areas |

Read failures and action failures have different consequences. Do not retry an uncertain transaction automatically. A disabled button alone cannot guarantee exactly-once execution. Define server confirmation and idempotency when contracts arrive. Keep sensitive values out of logs and browser storage. [6]

### A5. Preserve the visual and interaction contract

- **Theme** — Use primitives for raw brand values, semantic roles for meaning and utilities for consumption. Equal colors can have independent roles. Probe one override at a time and verify unrelated surfaces stay stable. [4]
- **Reusable UI** — Reuse an existing primitive, add a justified variant or compose controls before creating a shared component. Record behavior that a screenshot cannot prove.
- **Accessibility** — Use links for navigation, buttons for actions, labels for inputs and visible keyboard focus. Verify keyboard access, dismissal, focus return, disabled behavior and status feedback when applicable.
- **Layout** — Identify the scroll owner, sticky ancestors, overflow, stacking and responsive transitions before changing a wrapper. Compare the affected widths before and after. A static frame cannot prove scrolling is free of flicker.
- **Scale** — Measure before optimizing. Track the slow interaction, payload, render cost or shift being improved. Do not claim reduced bundle size from directive counts alone.

## Part B — Sportbook application record

**Evidence boundary** — Targeted comparison of GitHub main and owner-provided Cursor reports through ROUTE-01.2. The local working tree may contain newer work. No browser tests or production build were run to write this guide. Use the local checkout before any change.

### B1. Preserve these decisions

| Evidence | Decision and scope |
|---|---|
| GitHub main · [home service](https://github.com/ydvmukesh/sportbook/blob/main/src/services/home-page.service.ts), S-031R | Keep repositories, typed HomePageData and service composition. Sidebar metadata and registration options come through the data layer. |
| S-030 · FDATA-002 | Keep numeric odds for logic, existing display formatting and the favorite-bet precision exception. Confirm future API precision before migration. |
| S-024 and S-026 | Preserve dismissed-promo hydration behavior, manual coupon loading, 404 responses and error recovery. Production parity and transient same-page retry remain separate checks. |
| Local ROUTE-01.1 report | Shared betting layout keeps shell state across tested navigation. Home scroll changed from 400 to 8 on detail and returned to 400 on Back. Treat those values as observations, never fixed targets. |
| Local ROUTE-01.2 report | Preserve validated locale helpers. English alone is currently enabled. Keep home at `/`. Future live paths use `/[locale]/live/[sportSlug]/[champSlug]/[eventSlug]` with listing pages at each supported depth. |
| Existing project policies | Keep P8 visual locks, USER-CORRECTIONS, the FIX-001–008 registry, the existing token layers and all applicable local protection rules. Link existing fixes instead of copying them. |

**Version discrepancy** — The remote [home page](https://github.com/ydvmukesh/sportbook/blob/main/src/app/page.tsx) and legacy live page inspected for this guide used English directly. The local report places pages under `(betting)` and records new helpers. Verify the local diff before touching these paths. Do not recreate local changes from an older remote snapshot.

### B2. Only the decisions that affect upcoming work

| When and owner | Action | Evidence needed before calling it done |
|---|---|---|
| **Next · ROUTE-01.3 · SP-07** | Align confirmed mock navigation IDs using existing models. Keep legacy links, outcome keys and saved selection IDs stable. | Resolve the same event from dashboard and sidebar. Distinguish same-slug IDs. Reject an unknown lookup. Test legacy links and unchanged coupon identity. |
| **Before nested routing · SP-02 + SP-12** | Coordinate the legacy one-segment match route, sport route, proxy matcher and locale data together. Resolve legacy IDs explicitly. Avoid two dynamic siblings with the same URL shape. | Valid legacy links still work. A sport resolves as a listing. Unknown events return HTTP 404. Unsupported locales follow the approved policy. Provider state survives client navigation. |
| **At first optional async feature · SP-11 + SP-07** | Check local FOUNDATION-01 evidence first. The inspected home service groups reads in one Promise.all. An uncaught rejection can fail the aggregate. Identify optional dependencies before changing composition. | Simulate one optional failure and observe healthy sections. Keep failures distinct from empty data. Do not replace every aggregate or build a general API framework. |
| **At affected layout change · SP-06 + SP-13** | Protect independent rails, fast scrolling and Back restoration. Reuse the existing baseline comparison. | Compare rapid reverse scroll and mid-list navigation. Preserve evidence of the three known layout failures. Do not relabel a failing suite as green. |
| **When contracts arrive · SP-07** | Confirm identity scope, stale odds behavior, numeric precision and unavailable markets with provider documentation. | Contract examples and mapping tests exist before switching the source. |

**Identity example from the supplied ROUTE-01 plan** — Main match `781665469`, Quick events `781658019` and Stats `781665417` have the same display slug. Use them as distinct navigation fixtures. The meaning of `781658670` remains unconfirmed. Do not assign it to Accumulator Outcomes by elimination.

Keep the current remediation register and route plan as the task authorities. This guide adds no backlog IDs, completion counts or owner approvals. Multi-brand delivery remains subject to OD-10. No API library or backend schema is chosen here.

## Part C — Use this standard without repeating work

### One checklist per change

- [ ] Name the user-visible outcome, owner and smallest affected scope. Check existing rules, prior decisions and local edits.
- [ ] Reuse an existing route, component, type, token and test where applicable. If already correct, skip implementation.
- [ ] Identify the data source, state owner, applicable failure states and behaviors to preserve.
- [ ] Capture only the affected baseline. For high-risk shared changes include at least one other consumer.
- [ ] Implement the smallest reversible change. Keep user work intact. Do not weaken tests, overwrite baselines or silently broaden scope.
- [ ] Run required task checks and targeted comparisons. Record passes, failures, skips, unverified items and any approved exception separately.
- [ ] Review the final diff. Record one decision only if it changes an existing contract or resolves a material trade-off.

### Minimal decision record

Use an existing decision log. Skip this for routine implementation.

| Field | Record |
|---|---|
| Decision and owner | What is decided, by whom, and whether proposed, accepted or deferred |
| Evidence and options | Current constraint, links and the smallest alternative, including keeping current behavior |
| Consequence | What improves, what can regress and how to verify or roll back |
| Revisit trigger | Concrete change in API contract, measured UI behavior or product requirement |

### Copy-paste prompt for future tasks

```text
Task: [one approved UI or architecture change]
Read FRONTEND-ARCHITECTURE-STANDARD.md and the applicable local project rules.
Use only relevant sections. Skip Part B outside Sportbook. Reuse previous evidence.
Check the current working tree and name the behavior that must remain intact.
If already implemented, report evidence and stop. Otherwise implement only the requested
delta, verify the affected states and report changes, failures and remaining uncertainty.
Do not start a new audit, add speculative infrastructure or change unrelated files.
```

## Reference shelf

These sources inform the standard. Project decisions and scope remain local.

1. [Next.js · Project structure](https://nextjs.org/docs/app/getting-started/project-structure) — file conventions and organization choices.
2. [Next.js · Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — rendering and import boundaries.
3. [Next.js · Error handling](https://nextjs.org/docs/app/getting-started/error-handling) — expected failures and render exceptions.
4. [IBM Carbon · Color](https://www.carbondesignsystem.com/building-blocks/foundations/color/overview) — token roles across themes.
5. [Bulletproof React · Project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) — feature ownership and shared code.
6. [OWASP · HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) — browser storage and sensitive data.
7. [arc42 · Overview](https://arc42.org/overview/) — architecture decisions, quality scenarios and risks.
8. [React · Thinking in React](https://react.dev/learn/thinking-in-react) — single-responsibility component hierarchy, minimal UI state, and state ownership.
9. [Bulletproof React · Components and Styling](https://github.com/alan2207/bulletproof-react/blob/master/docs/components-and-styling.md) — extracting sub-components, avoiding nested render functions, and colocating feature internals.
