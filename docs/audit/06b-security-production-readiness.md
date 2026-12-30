# Step 06B — Defensive Security and Production Readiness Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `c63a85de803924c6d031427099c19e3f9dbbd708`  
**Branch:** `main`  
**Stage:** read-only defensive review — no source, dependency, build, browser, `npm audit`, or commit changes

This report continues from:

- [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md) ARCH-009, ARCH-010, ARCH-011, ARCH-018
- [`docs/audit/05-data-api-readiness.md`](05-data-api-readiness.md) DATA-009
- [`docs/audit/04b-browser-verification.md`](04b-browser-verification.md) section 10 iframe evidence
- [`docs/audit/06a2-runtime-performance.md`](06a2-runtime-performance.md) production build success and source-drift limitation

Architecture, design, layout, data, and performance audits are reused, not repeated. Local response headers already recorded in Step 04B are cited, not re-probed.

**Owner-confirmed constraints for this step**

- Frontend visual-clone stage. Real backend, payments, registration, and wagering are non-goals in [`AGENTS.md`](../../AGENTS.md).
- Intentionally absent backend auth, registration, and wagering are **DEFERRED BY DESIGN**, not current defects.
- Do not recommend a blanket framing ban. Do not invent authorized host domains.
- Do not treat local development response headers as production headers.
- Advisory status stays **UNVERIFIED** unless a local advisory artifact already exists. None was found.

---

## 1. Executive summary

Sportbook is a client-rendered mock sportsbook UI on Next.js 16.5.1. Current application source does not call a network API, does not read `process.env` or `NEXT_PUBLIC_*`, and does not use `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function`. User-visible strings go through React text nodes. Those are useful current controls for a local JSON mock.

The same tree is not production-ready as a hosted or embeddable betting product. Repository config does not set security headers. There is no `middleware` or `proxy`. App Router error files are absent. Coupon persistence trusts stored selection objects after an `Array.isArray` check. Coupon writes can throw. CI builds and runs Playwright, but it does not run lint, typecheck, or `check:css-vars`. Dependency advisory status was not checked in this step.

Material findings:

1. **SEC-001** — `next.config.ts` does not configure security headers. Production header policy is **UNVERIFIED**. Step 04B recorded that a local `HEAD /` had no `X-Frame-Options` or CSP; that is local evidence only.
2. **SEC-002** — Framing and embed policy are undecided. Same-origin iframe rendering was observed in Step 04B. Cross-origin production embed remains **UNVERIFIED**. A blanket framing ban is not recommended.
3. **SEC-003** — Saved coupon restore still trusts asserted selection objects (DATA-009). Unknown stored keys render as themselves because `t()` returns `catalog[key] ?? key`.
4. **SEC-004** — Coupon write and clear call `localStorage` without `try/catch` (ARCH-018).
5. **SEC-005** — Promo dismiss still reads `localStorage` during render (ARCH-009). Step 04B reproduced the hydration mismatch.
6. **SEC-006** — No `error.tsx`, `global-error.tsx`, `not-found.tsx`, or `loading.tsx` under `src/app`.
7. **SEC-007** — CI does not run lint, typecheck, or `check:css-vars`.
8. **SEC-008** — Dependency advisory status is **UNVERIFIED**. Lockfile and `npm ci` are present; that is not evidence that dependencies are secure.

Intentionally absent login, real registration, payments, and wagering remain **DEFERRED BY DESIGN**.

No fixes were implemented. The only write from this step is this report.

---

## 2. Git baseline and audit scope

Recorded at execution start. User working-tree edits were preserved and not modified.

| Item | Value |
|---|---|
| Commit | `c63a85de803924c6d031427099c19e3f9dbbd708` |
| Branch | `main` |
| Latest commit subject | `add comprehensive project audit and architecture reports (Steps 01-06)` |
| Step 06A.2 snapshot | `54a1ae5c29f297732640e9c3afb5eefd082329d8` plus an uncommitted tree |
| Difference since 06A.2 | HEAD moved from `54a1ae5` to `c63a85d`. Audit reports from Steps 01–06A.2 are now tracked under `docs/audit/`. |
| Working tree at execution start | Modified: `src/components/layout/left-sidebar-shell.tsx`, `left-sidebar-sports-tree.tsx`, `sidebar-sport-icon.tsx` |
| Diff stat vs `c63a85d` at start | 3 files, 18 insertions, 47 deletions |
| Working tree at report close | Same three files, plus `src/components/layout/left-sidebar-live-menu-header.tsx`. Diff stat: 4 files, 20 insertions, 49 deletions. Concurrent user edit; not made by this audit. |
| `.env*` files present | none |
| `.env*` tracked | none (`git ls-files` returned only `package-lock.json` for the env/lock query) |

### Working-tree differences preserved

These edits are concurrent user work. They are recorded so this audit is not mistaken for a clean `c63a85d` tree. They are visual/class changes, not security-control changes.

| Path | Observed change |
|---|---|
| `left-sidebar-shell.tsx` | Adds `text-text-primary` on `data-region="left-sidebar-body"` |
| `sidebar-sport-icon.tsx` | Removes `text-nav-mid` from the player icon |
| `left-sidebar-sports-tree.tsx` | Section-header class split; sport-row label/icon tone simplified. `href={link.href}` on sub-links is unchanged. |
| `left-sidebar-live-menu-header.tsx` | Appeared after execution start. Collapse-all icon class `h-4 w-4` → `size-4.5` and stroke `1.75` → `2`; header action gap `gap-1.5` → `gap-1`. Visual only. |

### In scope

- Repository security controls, env handling, CI, and ignore rules
- Frontend data safety for current mock JSON and forms
- The three `localStorage` paths
- Iframe/embed readiness using Step 04B evidence
- Dependency hygiene from lockfile, `package.json`, and CI
- Error handling and deployment readiness from existing files and prior reports

### Out of scope

- Source, dependency, rule, or config edits
- Production build, browser automation, Playwright, `npm audit`, or external checks
- Repeating architecture, design, layout, data, or performance audits
- Choosing auth, token storage, or host domains
- Treating deferred backend auth, registration, or wagering as current defects

### Method limits

- Static file review plus reuse of prior reports
- No secret values were read or printed
- Production deployment config is unknown
- A successful historical build is not evidence that the current tree builds, and is not evidence that dependencies are secure

---

## 3. Existing security controls

Repository config and application code were inventoried separately from unknown production deployment config. Local development headers from Step 04B are not treated as production headers.

### 3.1 Repository configuration

| Control | Observed | Classification |
|---|---|---|
| [`next.config.ts`](../../next.config.ts) | Sets `allowedDevOrigins: ["127.0.0.1"]`, `cacheComponents: true`, `partialPrefetching: true`, and a Turbopack CSS rule. No `headers()`, CSP, `X-Frame-Options`, `Referrer-Policy`, or `Permissions-Policy`. | CONFIRMED CONTROL GAP for headers in repo config. Production headers **UNVERIFIED**. |
| `middleware` / `proxy` | No `middleware.ts` or `proxy.ts` under `src/` or the repository root search used in this step. | CONFIRMED CONTROL GAP if headers or request gates were expected in-app. Production edge config **UNVERIFIED**. |
| [`tsconfig.json`](../../tsconfig.json) | `"strict": true` | CONFIGURED CONTROL |
| [`.gitignore`](../../.gitignore) | Ignores `.env*`, `.vercel`, `.next/`, `*.pem` | CONFIGURED CONTROL |
| [`package.json`](../../package.json) | `"private": true`. Scripts include `lint`, `typecheck`, `check:css-vars`, `check`, `verify`. No `engines`. No `packageManager`. | CONFIGURED CONTROL for local scripts. Engine pin absent. |
| [`package-lock.json`](../../package-lock.json) | Present, `lockfileVersion` 3, tracked | CONFIGURED CONTROL |
| [`.github/workflows/playwright.yml`](../../.github/workflows/playwright.yml) | `npm ci`, `npm run build`, Playwright browser install, `npm run test:e2e`. Node `lts/*`. Does not run lint, typecheck, or `check:css-vars`. | CONFIGURED CONTROL for install/build/e2e. PRODUCTION READINESS RISK for omitted static checks. |
| Dependabot / Renovate | No config found under `.github/` | MAINTAINABILITY CONCERN |
| Platform manifests | No `vercel.json`, `Dockerfile`, or `netlify.toml` found. `.vercel` is gitignored. | INSUFFICIENT EVIDENCE of deployment target. Absence of a manifest does not mean the app is undeployed. |

### 3.2 Application controls present today

| Control | Evidence | Classification |
|---|---|---|
| React text rendering | No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `document.write` in `src/` | CONFIGURED CONTROL |
| No app network client | No `fetch`, Axios, or `XMLHttpRequest` in `src/` | CONFIGURED CONTROL for the current mock. DEFERRED BY DESIGN for a future API client. |
| No cookies or `postMessage` | No `document.cookie`, `window.parent`, or `postMessage` in `src/` | CONFIGURED CONTROL for current scope |
| Blank-target `rel` helper | [`src/components/ui/sb-button.tsx`](../../src/components/ui/sb-button.tsx) lines 29–43 add `noopener noreferrer` when `target="_blank"` | CONFIGURED CONTROL. Current `src/` search found no `target="_blank"` call sites. |
| Storage read guards | Coupon and drawer reads catch parse/storage errors. Promo read catches and returns `false`. | CONFIGURED CONTROL, with validation gaps in section 6 |
| TypeScript contracts | Shared types in [`src/types/sportbook.ts`](../../src/types/sportbook.ts) | CONFIGURED CONTROL for compile time. Runtime JSON/storage is not schema-validated. |
| Mock form boundary | Registration submit calls `preventDefault` and sets local success. Download and stream clicks call `preventDefault`. | CONFIGURED CONTROL for mock UI. DEFERRED BY DESIGN for real submission. |

### 3.3 Headers: repository vs local vs production

| Layer | Status |
|---|---|
| Repository `next.config.ts` | No security headers configured |
| Local dev `HEAD /` | Step 04B recorded no `X-Frame-Options` and no CSP. Cited, not re-probed. |
| Production deployment headers | **UNVERIFIED**. A CDN, reverse proxy, or host platform could add headers that this repository does not show. |

`allowedDevOrigins` is a development-origin allowlist. It is not a production CORS or framing policy.

### 3.4 CI versus local `check`

Local `npm run check` is `check:css-vars` + `lint` + `typecheck` + `build`. CI runs `npm ci` and `npm run build`, then Playwright. Lint, typecheck, and CSS-var checks can fail locally while CI still proceeds to e2e if the build succeeds. This step did not run those commands.

---

## 4. Environment management

### 4.1 Env files

| Check | Result |
|---|---|
| `.env*` present in the working tree | none |
| `.env*` tracked by git | none |
| `.gitignore` | `.env*` ignored (line 34) |
| Secret values printed | none |

### 4.2 `process.env` and `NEXT_PUBLIC_` names

Search of `*.ts`, `*.tsx`, `*.js`, `*.mjs`, `*.json`, `*.yml`, and `*.md` found `process.env` only in Playwright config and tests. No `NEXT_PUBLIC_` names were found.

| Name | Path | Role |
|---|---|---|
| `process.env.CI` | [`playwright.config.ts`](../../playwright.config.ts) lines 9–12, 70–72 | Test runner: forbidOnly, retries, workers, reporter, webServer command, reuseExistingServer |
| `process.env.CI` | [`tests/cross-browser.spec.ts`](../../tests/cross-browser.spec.ts) line 4 | Skip Edge project on CI |

Application source under `src/` does not read environment variables. There is no runtime config module and no env-schema validation.

### 4.3 Current impact and later production need

Current mock pages load locale JSON through repositories. They do not need API base URLs, keys, or feature flags from the environment.

When a backend is added, missing runtime config validation becomes a production readiness item. This step does not choose env names, secret stores, or public versus server-only variables. Those belong on the deferred checklist in section 11.

`NEXT_PUBLIC_*` values, if introduced later, would be bundled into client JavaScript. No such values exist today.

---

## 5. Frontend data safety

Static review only. Current feeds are local JSON under `src/data/en/`. That mock data is treated as trusted project content. The same render paths would become untrusted if a future API supplied URLs, image sources, or copy without validation.

### 5.1 Dangerous HTML and code sinks

| Sink | `src/` result |
|---|---|
| `dangerouslySetInnerHTML` | none |
| `innerHTML` | none |
| `eval(` | none |
| `new Function` | none |
| `document.write` | none |
| `console.*` | none |

React text interpolation remains the rendering path for labels, odds, and form values. That is a CONFIGURED CONTROL for XSS via HTML injection in the current UI.

### 5.2 URL and image handling

Current JSON under `src/data/en/` contains no `http://`, `https://`, or `javascript:` strings. Observed asset paths are same-origin, for example `/assets/promo/hero-serie-a-1440x248.webp`, `/assets/ui/phone-qr-illustration.svg`, and `/download/apk`.

| Surface | Source of URL | Current behavior | Future untrusted-data note |
|---|---|---|---|
| Hero image | `home-hero.json` `imageSrc` → [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx) line 32 `next/image` | Local `/assets/...` path | Remote `src` would need `images` config and an allowlist. `next.config.ts` has no `images.remotePatterns`. |
| Mobile-app download | [`betting-panel-mobile-app.json`](../../src/data/en/betting-panel-mobile-app.json) `downloadHref` `/download/apk` and `/download/ios` | Anchors set `href` and `onClick` `preventDefault` ([`mobile-app-widget.tsx`](../../src/components/layout/betting-panel/mobile-app-widget.tsx) lines 116–136) | Mock only. A later real download URL must be allowlisted. |
| Stream title link | `stream.href` from event row, built as `eventHref` | [`stream-widget.tsx`](../../src/components/layout/betting-panel/stream-widget.tsx) lines 38–39 set `href` and `preventDefault` | `eventHref` is composed from locale, championship id, and slug ([`event-row.tsx`](../../src/components/dashboard/event-row.tsx) lines 73–77). |
| Sports sub-links | `link.href` from `SportMenuSubLink` | [`left-sidebar-sports-tree.tsx`](../../src/components/layout/left-sidebar-sports-tree.tsx) line 180 `<a href={link.href}>`. Current `sports-menu.json` has no `subLinks` / `href` fields. | If menu JSON later carries hrefs from an API, those hrefs need a same-origin or allowlist check. |
| Top competitions | `item.href ?? `#champ-${item.id}`` | [`left-sidebar-deck.tsx`](../../src/components/layout/left-sidebar-deck.tsx) line 153. Current `top-competitions.json` has no `href`. | Same future href concern. |
| Hardcoded in-app hrefs | Toolbar, bottom actions, live cards | Paths such as `/`, `/en/live/${match.id}`, `/en/statistic` | Current values are application-owned. |
| Registration legal links | Hardcoded `href="#"` | [`registration-widget.tsx`](../../src/components/registration/registration-widget.tsx) lines 114–119 | Placeholder mock links. |
| `SbButton` href | Caller-supplied | Passes `href` through; adds `noopener noreferrer` only for `_blank` | No current `_blank` call sites found. |

`next/image` is used for hero, flags, QR, and related local assets. Remote image hosts are not configured in `next.config.ts`.

### 5.3 Form boundaries

| Form | Observed | Current impact | Later production note |
|---|---|---|---|
| Registration | [`registration-widget.tsx`](../../src/components/registration/registration-widget.tsx) lines 29–32: `preventDefault`, `setSubmitted(true)`. Phone and one-click fields include `promoCode` inputs. No client schema. Step 05 already recorded unused `signup.validation.phoneRequired`. | Mock success only. Values stay in the browser. | Real registration is DEFERRED BY DESIGN. Do not treat missing auth as a current defect. |
| Stake | [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) lines 696–703 and 458–468: `Number(...)`, accept finite `>= 0`, else `0`. Client-only state. | Mock stake. No place-bet submit. | Real wagering validation is DEFERRED BY DESIGN. |
| Bet-slip promo code | Lines 801–807: local `promoCode` string state. No submit handler. | UI only. | Promo redemption is DEFERRED BY DESIGN. |
| Slip-code load | [`bet-slip-save-load.tsx`](../../src/components/bet-slip/bet-slip-save-load.tsx) lines 37–46: typed `slipCode` can enable Load (`canLoad` true if trim length > 0), but `onLoad` calls `loadSlipFromStorage()` and ignores the typed code. | DATA finding reused: typed slip code does not drive load. | A future server ticket code must not reuse this mock path unchanged. |
| Markets search | Drawer `searchQuery` local state | Filters local UI. | Not a network query today. |

Unknown live `matchId` is rendered as text when the menu lookup misses ([`live-match-detail-view.tsx`](../../src/components/dashboard/live-match-detail-view.tsx) lines 19–22). React escapes that text. There is no `notFound()` call.

### 5.4 JSON parse paths

| Path | Parse | Validation |
|---|---|---|
| Repositories / `getHomePageData` | Locale JSON imported as modules. No `JSON.parse` in `src/repositories`. | Compile-time types only. Step 05 covered data coupling; not repeated. |
| Coupon storage | `JSON.parse` in [`bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) lines 10–20 | `Array.isArray(parsed.selections)` only |
| Drawer storage | `JSON.parse` in [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 317–350 | Partial: `pinnedGroups` array check; booleans coerced; `collapsedGroups` defaulted if missing |
| Promo dismiss | No JSON. String compare `=== "1"` | Exact flag match |

`t(locale, key)` returns `catalog[key] ?? key` ([`i18n.ts`](../../src/lib/i18n.ts) lines 38–41). Restored coupon fields such as `homeNameKey` and `outcomeLabelKey` are passed through `t()`. An unknown stored key therefore appears as the raw key string in the slip. That is text injection into the UI, not HTML injection, because React still escapes the string.

### 5.5 Mock data versus future API data

| Topic | Today | When feeds become remote |
|---|---|---|
| Trust | Local JSON committed with the app | Treat as untrusted until validated |
| URLs / image `src` | Same-origin mock paths | Need scheme and host allowlists |
| Copy keys | Project message keys | Unknown keys currently echo back through `t()` |
| Forms | No network submit | Need server-side validation; client checks are not sufficient |
| Coupon | Browser snapshot, not a ticket (DATA-009) | Must not be treated as a server bet |

---

## 6. Storage and persistence

Three `localStorage` keys exist. No `sessionStorage` use was found. This section does not propose a new persistence framework.

### 6.1 Inventory

| Key | Module | Read | Write | Clear |
|---|---|---|---|---|
| `sportbook:coupon:v1` | [`src/lib/bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) | lines 10–20, `try/catch`, `Array.isArray(selections)` | lines 23–29, no `try/catch` | lines 32–34, no `try/catch` |
| `sportbook:betting-panel-app-promo:dismissed` | [`src/lib/betting-panel-app-promo-storage.ts`](../../src/lib/betting-panel-app-promo-storage.ts) | lines 3–9, `try/catch`, `=== "1"` | lines 12–17, `try/catch` | none |
| `sb_markets_drawer_state_v1` | [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 308–386 | lines 317–350, `try/catch`, partial shape | lines 375–386, `try/catch` | none |

### 6.2 Coupon `sportbook:coupon:v1`

**Validation depth.** Read returns `null` on missing window, missing key, parse failure, or non-array `selections`. It does not check item fields on `BetSelection` (`id`, `eventId`, name keys, `odds`, and optional flags). `savedAt` is written and unused. DATA-009 remains open.

**Write error handling.** `writeSavedCoupon` and `clearSavedCoupon` call `localStorage` with no `try/catch`. ARCH-018 remains open. `saveSlipToStorage` in [`bet-slip-provider.tsx`](../../src/components/bet-slip/bet-slip-provider.tsx) lines 68–72 writes, then re-reads. A thrown write would surface to the Save click.

**Hydration.** `BetSlipProvider` initializes `savedSnapshot` with `useState(() => readSavedCoupon())` (lines 35–36). ARCH-010: first-paint mismatch was not confirmed on the default Save tab. Load-tab enablement could differ if that tab were the initial view. Step 04B did not complete load-coupon restore after the hydration overlay.

**Load path.** `loadSlipFromStorage` assigns `snap.selections` into slip state with no item-shape check (provider lines 75–80).

**Namespacing.** Key uses the `sportbook:` prefix and a `v1` suffix.

### 6.3 Promo dismiss `sportbook:betting-panel-app-promo:dismissed`

**Validation depth.** Any value other than `"1"` is treated as not dismissed. That is enough for a boolean flag.

**Write error handling.** Persist catches quota / privacy errors and ignores them.

**Hydration.** [`mobile-app-widget.tsx`](../../src/components/layout/betting-panel/mobile-app-widget.tsx) line 35 initializes `dismissed` from `readMobileAppPromoDismissed()`. Server read returns `false`. ARCH-009. Step 04B confirmed the mismatch: server HTML included `betting-panel-mobile-app`; the client omitted it after dismiss.

**Namespacing.** Key uses the `sportbook:` prefix.

### 6.4 Markets drawer `sb_markets_drawer_state_v1`

**Validation depth.** Parse failure returns defaults. `pinnedGroups` must be an array or it becomes `[]`. Array items are not checked as strings. `collapsedGroups` uses `?? {}` and is not checked as a plain object. A stored string or array would be kept. `quickEventsOpen` and `statsOpen` use `Boolean(...)`.

**Write error handling.** The persist effect catches and ignores storage errors.

**Hydration.** Four `useState` initializers call `readPersistedDrawerState()` (lines 362–373). ARCH-011: the drawer mounts only when markets/subgames expand, so this is not the default home first paint. It becomes relevant if the drawer is server-rendered open.

**Namespacing.** This key does not use the `sportbook:` prefix used by the other two keys. That is a maintainability inconsistency, not a demonstrated collision.

**Repeated reads.** Each of the four initializers calls `readPersistedDrawerState()` separately. That is a maintainability note, not a separate security control.

### 6.5 Brand prefix, iframe storage, and sensitivity

| Topic | Observation |
|---|---|
| Brand prefix | Two keys use `sportbook:`. Drawer key uses `sb_`. |
| Sensitivity | Stored values are UI state: coupon selections, a dismiss flag, and drawer collapse/pin flags. No tokens or credentials are stored. |
| Integrity | Any script on the origin can edit these keys. Coupon restore currently trusts that content after a shallow check. |
| Iframe storage | Step 04B did not measure `localStorage` inside a cross-origin iframe. Third-party storage partitioning or blocking is **UNVERIFIED**. Owner decision: whether embed storage must work. |
| Quota / private mode | Promo and drawer writes fail soft. Coupon write/clear do not. |

Saved coupon data is a local mock snapshot. It is not a server ticket and must not be treated as one.

---

## 7. Iframe and embedding readiness

Reuse Step 04B section 10. This step did not open a browser or re-probe headers.

### 7.1 Evidence reused from Step 04B

| Case | Step 04B result |
|---|---|
| Local framing headers | No `X-Frame-Options`, no CSP on local `HEAD /` |
| `about:blank` host + iframe `127.0.0.1:3001` | App rendered visually. Inner DOM inaccessible (`origin null`) |
| Same-origin host, one iframe 1280×720 | Inner viewport matched iframe; desktop layout. B04-17 **PASS** for bounded iframe following iframe viewport |
| Same-origin resize 1024 / 768 / 390 | Layout followed iframe width after settle |
| Two iframe documents at 640 | Each had its own document |
| Multiple mounts in one document | **UNVERIFIED** |
| Production embed policy | **UNVERIFIED** |
| Cross-origin `localhost` vs `127.0.0.1` inner measure | Not completed after visual `about:blank` frame success |

Local missing `X-Frame-Options` / CSP means the local dev server did not refuse framing. It does not prove production allows or denies framing.

### 7.2 Embedding cases

| Case | Current readiness | Notes |
|---|---|---|
| Standalone top-level browsing | Current product path | Pages render as a full document. |
| Same-origin iframe | Observed locally in Step 04B | Layout followed iframe size. Storage is same-origin `localStorage`. |
| Approved host embed (cross-origin) | **UNVERIFIED** | No repository framing policy. Host allowlist not decided. |
| Unapproved third-party framing | **UNVERIFIED** in production | Repository does not set `frame-ancestors` or `X-Frame-Options`. Production may still add those headers outside this repo. |
| Parent bridge | Not implemented | No `postMessage` in `src/`. |

A blanket framing ban is not recommended. If the product later needs an approved host embed, framing policy should allow those hosts and refuse others. Host domains are an owner decision and are not invented here.

### 7.3 Storage and layout inside a frame

- Coupon, promo, and drawer keys use `localStorage` on the app origin. Cross-origin third-party storage behavior is **UNVERIFIED**.
- Step 04B noted iframe `100vh` resolved to iframe height. That is layout evidence, not a security header result.
- No parent-origin check exists because no parent bridge exists.

### 7.4 Owner decisions still required

1. Approved host origins, if embedding is in scope.
2. Whether third-party `localStorage` must work inside that embed.
3. Referrer-Policy and Permissions-Policy for standalone and embed cases.
4. Whether a parent bridge is required, and if so which messages and origins are allowed.
5. Whether production framing headers will be set in Next config, middleware, or the host platform.

Until those decisions exist, embed security remains a PRODUCTION READINESS RISK, not a recommendation to deny all framing.

---

## 8. Dependency hygiene

This step did not install, update, or audit packages. `npm audit` was not run. No local advisory artifact was found in the repository search.

| Check | Result | Classification |
|---|---|---|
| Lockfile | `package-lock.json` present, `lockfileVersion` 3, tracked | CONFIGURED CONTROL |
| CI install | Workflow uses `npm ci` | CONFIGURED CONTROL |
| Direct runtime deps | `next` `16.5.1` and `react` / `react-dom` `19.3.1` are pinned. Other runtime deps use caret ranges. | MAINTAINABILITY CONCERN for caret ranges; lockfile still pins resolved versions |
| Lockfile `next` | `node_modules/next` version `16.5.1` with integrity hash present | Observed pin only |
| `engines` | Absent from `package.json` | MAINTAINABILITY CONCERN |
| `packageManager` | Absent | MAINTAINABILITY CONCERN |
| CI Node | `lts/*` via `actions/setup-node@v4` | Floating LTS, not a repo pin |
| Dependabot / Renovate | Not found | MAINTAINABILITY CONCERN |
| Advisory status | **UNVERIFIED** | INSUFFICIENT EVIDENCE |
| Successful build | Step 06A.2 `npm run build` exited 0 on an earlier tree | Not evidence that dependencies are secure |

Caret ranges plus a committed lockfile is a normal npm setup. CI `npm ci` installs from the lockfile. Without an advisory review, known-vulnerability status of those locked versions is unknown.

No package changes are recommended from this step beyond recording the unverified advisory state and the missing update automation.

---

## 9. Error handling and recovery

### 9.1 Route-level files

`src/app` contains only `globals.css`, `layout.tsx`, `page.tsx`, `en/live/[matchId]/page.tsx`, and `favicon.ico`.

| File | Present |
|---|---|
| `error.tsx` | no |
| `global-error.tsx` | no |
| `not-found.tsx` | no |
| `loading.tsx` | no |

If `getHomePageData` throws, the route has no project error UI. Step 05 already recorded that `Promise.all` in [`home-page.service.ts`](../../src/services/home-page.service.ts) lines 13–36 fails the whole page if any repository throws, and that isolation is not a confirmed product requirement. This audit reuses that finding and does not recommend replacing `Promise.all` now.

Unknown live `matchId` does not call `notFound()`. The detail view falls back to rendering `matchId` as text.

Live page wraps content in `<Suspense fallback={null}>` ([`page.tsx`](../../src/app/en/live/[matchId]/page.tsx) lines 59–62). Step 04B left the resulting shift **UNVERIFIED**.

### 9.2 Existing empty and error UI

[`SportsSidebar`](../../src/components/layout/sports-sidebar.tsx) and [`BettingPanel`](../../src/components/layout/betting-panel/betting-panel.tsx) accept `state` of `loaded | loading | empty | error` and can show `common.error.loadFailed`. Current routes call `getHomePageData("en")` and do not pass `sidebarState` or rail `state`. Step 04B marked sidebar loading/error skeletons **BLOCKED** because current routes never expose `sidebarState`. Step 05 recorded the same unreachable UI. Reused, not remeasured.

Bet-slip empty copy exists for an empty selection list. That is a product empty state, not a load-failure boundary.

### 9.3 Storage catch blocks

| Path | Failure behavior |
|---|---|
| Coupon read | catch → `null` |
| Coupon write / clear | no catch (ARCH-018) |
| Promo read | catch → `false` |
| Promo write | catch → ignore |
| Drawer read | catch → defaults |
| Drawer write | catch → ignore |

Promo hydration mismatch (ARCH-009) is a recovery/stability issue already confirmed in Step 04B. Coupon snapshot init (ARCH-010) and drawer restore (ARCH-011) remain as previously classified.

### 9.4 Logging

No `console.*` calls were found in `src/`. There is no application error reporter. Production logging and monitoring config is **UNVERIFIED**.

---

## 10. Deployment readiness

### 10.1 What is known

| Item | Status |
|---|---|
| Step 06A.2 production build | `npm run build` exit 0; `next start` served `/` and `/en/live/ind-sl-odi-2` as HTTP 200. Build id `uqlh9eStGA7qP92hLCtsk`. |
| Source drift after that build | Step 06A.2 section 11: working tree changed after the build. Measurements apply only to that build’s source hash. |
| Current HEAD | `c63a85d`, newer than the 06A.2 commit `54a1ae5`. Current working tree also has the sidebar diffs in section 2, including the later `left-sidebar-live-menu-header.tsx` edit. |
| Current-tree production build | **Not run in this step.** Historical 06A.2 success does not prove the current tree builds. |
| CI | Builds and runs Playwright e2e on push/PR to `main`/`master`. |
| Local quality scripts | `lint`, `typecheck`, `check:css-vars`, `check`, `verify` exist and are not in the workflow. |
| `next.config.ts` | No security headers, no `images.remotePatterns`, no output/standalone setting observed. |
| Env | No app env vars. No env files present. |
| Platform | No committed platform manifest. `.vercel` is gitignored. Deployment target **UNVERIFIED**. The app is not assumed undeployed merely because no manifest was found. |

### 10.2 What production still needs from an owner

These are readiness gaps, not instructions to deploy in this step:

1. Confirm the host and whether that host already sets security headers.
2. Decide framing, referrer, and permissions policy (section 7).
3. Add CI static checks if the project wants lint/typecheck/`check:css-vars` before e2e.
4. Pin Node if CI `lts/*` drift is unacceptable.
5. Review dependency advisories with an approved process. This step did not run that review.
6. Keep mock registration and wagering labeled as mock until real backend work starts.

### 10.3 Build evidence limit

A green historical build is not visual acceptance and is not a security acceptance. Step 06B did not rebuild, did not start a server, and did not claim the current working tree is production-identical to build `uqlh9eStGA7qP92hLCtsk`.

---

## 11. Deferred backend security checklist

These items are **DEFERRED BY DESIGN** until a real backend, registration, or wagering scope exists. This step does not choose auth, session, or token storage.

| # | Item | Why deferred | Owner decision later |
|---|---|---|---|
| D1 | Authentication and session model | No login exists. Mock UI only. | Cookie vs token, storage location, CSRF, logout |
| D2 | Real registration and KYC | Submit is `preventDefault` + local success | Server validation, rate limits, PII handling |
| D3 | Payments and deposits | Bonus ribbon and REGISTER are visual mock | PCI scope, processor, no card data in this frontend today |
| D4 | Wagering / place bet | No place-bet action is wired (Step 05) | Server odds, stake limits, idempotency, audit log |
| D5 | API authentication and authorization | No `fetch` in `src/` | How the browser calls APIs; never put secrets in `NEXT_PUBLIC_*` |
| D6 | Runtime config validation | No app `process.env` today | Required server env, fail closed on missing config |
| D7 | Server-side input validation | Forms are client mock | Registration, stake, promo, slip code |
| D8 | Untrusted feed validation | Local JSON today | Schema for events, odds, URLs, image `src` |
| D9 | Coupon / ticket authority | `sportbook:coupon:v1` is a local snapshot | Server ticket ids; do not trust localStorage as a bet |
| D10 | Rate limiting and abuse | No backend | Login, register, place bet, promo redeem |
| D11 | Secrets management | No secrets in app source; `.env*` ignored | Host secret store; never commit `.env*` |
| D12 | Audit logging | No `console.*` and no reporter in `src/` | Security and wagering logs |
| D13 | Embed auth if framed | No parent bridge | Origin checks if a host embed is approved |
| D14 | HTTPS, HSTS, cookie flags | Production host unknown | Set at host or app once the host is known |

Until those decisions exist, missing login is not a current frontend defect.

---

## 12. Consolidated findings

Finding IDs start at `SEC-001`. No unsupported severity ratings are assigned. Priority is justified in each material finding.

### SEC-001 — Repository does not configure security headers

- **Classification:** CONFIRMED CONTROL GAP
- **File/line:** [`next.config.ts`](../../next.config.ts) lines 1–16; no `headers` key. No `middleware` / `proxy` file found.
- **Observed implementation:** Config sets `allowedDevOrigins`, `cacheComponents`, `partialPrefetching`, and a Turbopack CSS rule only.
- **Intended control:** Production responses should carry an explicit header policy decided by the owner (CSP, framing, referrer, permissions, and related headers).
- **Current impact:** Local Step 04B `HEAD /` had no `X-Frame-Options` or CSP. That is local evidence only.
- **Production implications:** Production headers remain **UNVERIFIED**. A host or CDN might add them outside this repository.
- **Recommendation:** Record the intended header policy after the host and embed decisions in section 7. Implement in Next config, middleware, or the host, whichever the owner chooses. Do not copy local dev headers into a production claim.
- **Priority justification:** Headers are a baseline hosted-app control, and the repository currently shows none.
- **Specialist:** Frontend / platform engineer
- **Acceptance criteria:** Documented header policy exists; production responses match it.
- **Verification:** Inspect production response headers after deploy. Do not use a local `next dev` response as that proof.

### SEC-002 — Framing and embed policy are undecided

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** [`next.config.ts`](../../next.config.ts); Step 04B section 10
- **Observed implementation:** Repository sets no framing headers. Step 04B rendered the app in same-origin and `about:blank` iframes locally. Production embed policy was **UNVERIFIED**.
- **Intended control:** Standalone, approved-host embed, same-origin, and cross-origin cases each need an explicit allow or deny rule.
- **Current impact:** Local framing was possible. Same-origin iframe layout followed iframe size.
- **Production implications:** An approved embed cannot be implemented safely until host origins, storage, referrer/permissions, and parent-bridge needs are decided. A blanket ban may be wrong if embed is a product requirement.
- **Recommendation:** Collect the five owner decisions in section 7.4. Then set framing policy to match. Do not invent host domains in this audit.
- **Priority justification:** Embed behavior is already part of prior verification, and policy is still open.
- **Specialist:** Product owner + platform engineer
- **Acceptance criteria:** Written embed decision; production framing headers match that decision.
- **Verification:** Production header check plus an approved-host iframe test after the decision. Not done in this step.

### SEC-003 — Saved coupon restore trusts asserted selection objects

- **Classification:** POTENTIAL RISK
- **File/line:** [`src/lib/bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) lines 10–20; [`bet-slip-provider.tsx`](../../src/components/bet-slip/bet-slip-provider.tsx) lines 75–80; [`i18n.ts`](../../src/lib/i18n.ts) lines 38–41
- **Observed implementation:** Parse + `Array.isArray(parsed.selections)` only. Load assigns `snap.selections` into slip state. `t()` returns unknown keys as themselves. Reuses DATA-009.
- **Intended control:** Restored items should match the `BetSelection` shape before they enter UI state.
- **Current impact:** Corrupt or edited item fields can enter the slip after Load. Unknown keys can appear as raw strings.
- **Production implications:** Local coupon cannot be treated as a server ticket. XSS via HTML is not shown; React still escapes text.
- **Recommendation:** When save/load is next touched, validate item shape and decide staleness. Keep `v1` until the shape changes. Same action as DATA-009.
- **Priority justification:** Persistence already exists, and restore is user-reachable from the Load tab.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Invalid stored selections do not enter the slip.
- **Verification:** Unit or UI check with a malformed `sportbook:coupon:v1` payload. Not run in this step.

### SEC-004 — Coupon write and clear lack storage failure handling

- **Classification:** POTENTIAL RISK
- **File/line:** [`src/lib/bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) lines 23–34 versus read lines 10–20
- **Observed implementation:** Read catches storage/JSON errors. Write and clear call `localStorage` without `try/catch`. Reuses ARCH-018.
- **Intended control:** Browser storage can throw; Save/Clear should fail without crashing the panel.
- **Current impact:** Save can throw in quota or privacy modes. Runtime throw was not reproduced in this step.
- **Production implications:** Users in restricted storage modes may lose the Save action to an uncaught exception.
- **Recommendation:** Catch write/clear failures when save/load is next touched. Keep the existing read guard.
- **Priority justification:** Same persistence path as SEC-003; failure mode is already identified in ARCH-018.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Save failure does not crash the panel.
- **Verification:** Exercise Save with `localStorage.setItem` throwing. Not run in this step.

### SEC-005 — Promo dismiss reads localStorage during render

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** [`mobile-app-widget.tsx`](../../src/components/layout/betting-panel/mobile-app-widget.tsx) lines 35 and 46–47; [`betting-panel-app-promo-storage.ts`](../../src/lib/betting-panel-app-promo-storage.ts) lines 3–8
- **Observed implementation:** `useState(() => readMobileAppPromoDismissed())`. Server read returns `false`. Reuses ARCH-009. Step 04B reproduced the hydration mismatch.
- **Intended control:** First client render should match server HTML; dismiss can apply after hydration.
- **Current impact:** Returning visitors who dismissed the promo can hit a hydration mismatch.
- **Production implications:** Recoverable UI error overlay / remount risk on a public page.
- **Recommendation:** Stop reading dismiss state in a way that can hydrate differently from the server. Keep the existing storage key and write helper.
- **Priority justification:** Confirmed in browser evidence, not only from code.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** First client render matches server HTML; dismiss still persists after hydration.
- **Verification:** Reload with the dismiss key set. Already observed in Step 04B; re-check after a future fix.

### SEC-006 — App Router error and not-found files are absent

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** `src/app/` inventory: `globals.css`, `layout.tsx`, `page.tsx`, `en/live/[matchId]/page.tsx`, `favicon.ico`
- **Observed implementation:** No `error.tsx`, `global-error.tsx`, `not-found.tsx`, or `loading.tsx`. Unknown `matchId` renders as text. `getHomePageData` uses `Promise.all`.
- **Intended control:** Route failures and unknown matches should have a project recovery UI.
- **Current impact:** A thrown repository error has no Sportbook error page. Unknown live ids still render a detail shell.
- **Production implications:** Users can see the framework default error or a partial mock page instead of a controlled recovery path.
- **Recommendation:** Add route error / not-found UI when production hosting is in scope. Do not replace `Promise.all` unless isolation becomes a product requirement (Step 05).
- **Priority justification:** Hosted apps need a recovery path; current routes have none.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Thrown page load and unknown match id show project UI.
- **Verification:** Force a repository throw and open an unknown `/en/live/...` id after the files exist.

### SEC-007 — CI omits lint, typecheck, and CSS-var checks

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** [`.github/workflows/playwright.yml`](../../.github/workflows/playwright.yml) lines 17–24; [`package.json`](../../package.json) lines 8–19
- **Observed implementation:** CI runs `npm ci`, `npm run build`, and `npm run test:e2e`. Local `check` also runs `check:css-vars`, `lint`, and `typecheck`.
- **Intended control:** The same static gates used locally should be able to fail CI before e2e.
- **Current impact:** A lint or type error that does not fail `next build` could still reach CI e2e. This step did not run those commands.
- **Production implications:** Main-branch merges can skip checks the repo already defines.
- **Recommendation:** Add the existing local scripts to CI if the owner wants those gates on push/PR. Do not add new tools in this step.
- **Priority justification:** The scripts already exist; CI simply does not call them.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** CI fails when lint, typecheck, or `check:css-vars` fails, if those gates are adopted.
- **Verification:** Inspect the workflow after any CI change. This step did not run CI.

### SEC-008 — Dependency advisory status is unverified

- **Classification:** INSUFFICIENT EVIDENCE
- **File/line:** [`package.json`](../../package.json); [`package-lock.json`](../../package-lock.json); CI `npm ci`
- **Observed implementation:** Lockfile present. CI installs from the lockfile. No `engines`. No Dependabot/Renovate. No local advisory artifact. `npm audit` not run.
- **Intended control:** Known-vulnerability status of locked dependencies should be reviewed by an approved process.
- **Current impact:** Unknown whether locked packages have published advisories.
- **Production implications:** A successful build does not show that dependencies are secure.
- **Recommendation:** Run an approved advisory review later. Do not install or upgrade packages from this audit.
- **Priority justification:** Advisory state is required for production hygiene and is currently unknown.
- **Specialist:** Frontend engineer / security reviewer
- **Acceptance criteria:** Advisory results recorded from an approved review; no silent upgrades in this step.
- **Verification:** Future `npm audit` or equivalent, only when the owner allows it.

### SEC-009 — Markets drawer restore validates persisted state only in part

- **Classification:** POTENTIAL RISK
- **File/line:** [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 336–341 and 362–373
- **Observed implementation:** `collapsedGroups` defaults only when missing. `pinnedGroups` checks `Array.isArray` but not item types. Four initializers each re-read storage. Reuses ARCH-011 for hydration.
- **Intended control:** Persisted drawer state should be a plain object of booleans and a string array.
- **Current impact:** Unexpected stored shapes can enter drawer state after open. Default home first paint is unaffected because the drawer mounts later.
- **Production implications:** Edited `localStorage` can disturb collapse/pin UI. Not a credential store.
- **Recommendation:** When the drawer is next touched, check object/array item types. Keep the current key until a shape change requires a version bump.
- **Priority justification:** Lower than coupon restore because the drawer is not on the default home tree.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Invalid stored drawer payloads fall back to defaults.
- **Verification:** Open the drawer with a malformed `sb_markets_drawer_state_v1` value.

### SEC-010 — Drawer storage key does not use the sportbook prefix

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) line 308: `sb_markets_drawer_state_v1`
- **Observed implementation:** Coupon and promo keys use `sportbook:`. Drawer key uses `sb_`.
- **Intended control:** Browser storage keys for this app should share one namespace.
- **Current impact:** No collision was demonstrated.
- **Production implications:** Harder to inventory or clear app storage later, including in an embed.
- **Recommendation:** Align the prefix when the drawer storage path is next edited. Do not introduce a persistence framework.
- **Priority justification:** Consistency only; no current defect observed.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Documented key list uses one prefix, or the exception is intentional.
- **Verification:** Grep `localStorage` keys after any rename, and migrate or accept reset of old drawer state.

### SEC-011 — Typed slip code does not drive Load

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`bet-slip-save-load.tsx`](../../src/components/bet-slip/bet-slip-save-load.tsx) lines 37–46 and 110–114
- **Observed implementation:** `canLoad` is true if a snapshot exists or `slipCode.trim().length > 0`. `onLoad` calls `loadSlipFromStorage()` and never reads `slipCode`. Reuses the Step 05 DATA finding.
- **Intended control:** The Load control should use the value the user typed, or the field should not enable Load by itself.
- **Current impact:** A typed code can enable Load while restore still comes only from `localStorage`.
- **Production implications:** A later real ticket-code flow cannot reuse this mock path unchanged.
- **Recommendation:** When save/load is next touched, either wire the code or stop treating typed length as Load enablement. Keep mock behavior labeled until a backend exists.
- **Priority justification:** User-visible mismatch on an existing control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Load uses the typed code, or the field does not enable Load without a snapshot.
- **Verification:** Type a code with empty storage and click Load.

### SEC-012 — Feed URLs and image sources are not allowlisted

- **Classification:** POTENTIAL RISK
- **File/line:** [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx) line 32; [`left-sidebar-sports-tree.tsx`](../../src/components/layout/left-sidebar-sports-tree.tsx) line 180; [`left-sidebar-deck.tsx`](../../src/components/layout/left-sidebar-deck.tsx) line 153; [`mobile-app-widget.tsx`](../../src/components/layout/betting-panel/mobile-app-widget.tsx) lines 116–132
- **Observed implementation:** Components bind `href` / `src` from data. Current `src/data/en/` JSON has no absolute URLs. Download and stream clicks `preventDefault`. `sports-menu.json` currently has no `href` fields.
- **Intended control:** Untrusted URLs should be limited to expected schemes and hosts before they reach `href` or `next/image`.
- **Current impact:** Low while feeds remain local project JSON.
- **Production implications:** A future API that supplies `javascript:` or off-origin URLs could navigate or load unexpected resources.
- **Recommendation:** Add allowlists when feeds stop being local mock JSON. Keep current mock `preventDefault` download behavior until real download URLs exist.
- **Priority justification:** Not exploitable from current committed JSON; becomes material at API integration.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Remote feeds cannot place unchecked URLs into links or images.
- **Verification:** Feed a disallowed URL through the future adapter and confirm it is rejected.

### SEC-013 — Coupon snapshot initializes from localStorage

- **Classification:** POTENTIAL RISK
- **File/line:** [`bet-slip-provider.tsx`](../../src/components/bet-slip/bet-slip-provider.tsx) lines 35–36; [`bet-slip-save-load.tsx`](../../src/components/bet-slip/bet-slip-save-load.tsx) lines 45–48
- **Observed implementation:** `savedSnapshot` is read during provider init. Default Save tab disablement uses in-memory selections. Reuses ARCH-010.
- **Intended control:** Storage reads during render should not hydrate differently from the server.
- **Current impact:** First-paint mismatch not confirmed on the default Save tab. Load-tab enablement could differ if that tab were initial.
- **Production implications:** Possible hydration mismatch if Load becomes the first view.
- **Recommendation:** Verify Save/Load hydration with a stored coupon before changing persistence. Reuse ARCH-010 action VERIFY.
- **Priority justification:** Partial evidence only; Step 04B did not finish Load restore after the overlay.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Hydration check of save/load on a browser with a stored coupon.
- **Verification:** Browser reload with `sportbook:coupon:v1` present. Not run in this step.

### SEC-014 — Markets drawer restores localStorage on mount

- **Classification:** POTENTIAL RISK
- **File/line:** [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 317–373
- **Observed implementation:** Drawer initializers read `localStorage`. Drawer is not in the default home tree. Reuses ARCH-011.
- **Intended control:** Avoid divergent SSR/client initial state if the drawer is server-rendered open.
- **Current impact:** Not an initial home hydration path today.
- **Production implications:** Becomes relevant if the drawer is server-rendered open.
- **Recommendation:** Defer until drawer mount conditions change. Keep restore behavior.
- **Priority justification:** Mount condition currently avoids first-paint home impact.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Drawer restore still works after open.
- **Verification:** Open markets, change pin/collapse, remount drawer.

### SEC-015 — Node engine and package manager are unpinned

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`package.json`](../../package.json) has no `engines` or `packageManager`; CI uses `node-version: lts/*`
- **Observed implementation:** Local 06A.2 recorded Node `v26.3.0` and npm `11.16.0`. CI floats to current LTS.
- **Intended control:** CI and local installs should use a known Node/npm line if reproducibility matters.
- **Current impact:** Builds may differ across LTS upgrades. Not observed in this step.
- **Production implications:** CI `lts/*` can change under the workflow without a repository commit.
- **Recommendation:** Pin Node if the owner wants reproducible CI. Optional `packageManager` field.
- **Priority justification:** Hygiene, not a demonstrated break.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** CI Node version is intentional and documented.
- **Verification:** Read workflow and `package.json` after any pin.

### SEC-016 — No dependency update automation

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** `.github/` contains only `workflows/playwright.yml`
- **Observed implementation:** No Dependabot or Renovate config found.
- **Intended control:** Direct dependencies should have a review path for updates.
- **Current impact:** Updates are manual.
- **Production implications:** Advisories can sit unnoticed, especially while SEC-008 remains unverified.
- **Recommendation:** Add update automation only if the owner wants it. Do not enable it from this audit.
- **Priority justification:** Process gap; advisory state still unknown.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Owner decision recorded; if automation is added, it opens reviewable PRs.
- **Verification:** Inspect `.github/` after any later change.

### SEC-017 — Production deployment and header config are unknown

- **Classification:** INSUFFICIENT EVIDENCE
- **File/line:** No committed platform manifest; `.gitignore` ignores `.vercel`
- **Observed implementation:** CI builds and tests. Host, CDN, and production headers were not inspected. Step 06A.2 build success applies to an earlier tree with later source drift.
- **Intended control:** Production readiness needs a known host and a known header/runtime config.
- **Current impact:** This audit can describe repository config only.
- **Production implications:** The app must not be declared production-ready from repository files alone. Absence of a manifest does not prove the app is undeployed.
- **Recommendation:** Owner identifies the host and supplies production header evidence. Rebuild the current tree only when the owner asks.
- **Priority justification:** Deployment facts are required and currently missing.
- **Specialist:** Platform owner
- **Acceptance criteria:** Host, production headers, and current-tree build status are recorded.
- **Verification:** Owner-provided production evidence. Not collected here.

### SEC-018 — Cross-origin iframe storage is unverified

- **Classification:** INSUFFICIENT EVIDENCE
- **File/line:** Three `localStorage` helpers in section 6; Step 04B section 10
- **Observed implementation:** Persistence uses origin `localStorage`. Step 04B did not measure storage in a cross-origin iframe.
- **Intended control:** If embed is required, storage behavior in that embed must be known.
- **Current impact:** Standalone same-origin storage works as ordinary first-party `localStorage`.
- **Production implications:** Browsers may partition or block third-party storage. Dismiss, coupon, and drawer state may not persist in an embed.
- **Recommendation:** After the embed decision, test storage on the approved host. Do not add a new persistence framework.
- **Priority justification:** Only material if embed is in scope.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Embed storage behavior recorded for the approved host, or embed declared out of scope.
- **Verification:** Cross-origin iframe storage test after host origins exist.

### SEC-019 — Sidebar and rail error UI is unreachable on current routes

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`sports-sidebar.tsx`](../../src/components/layout/sports-sidebar.tsx) lines 36–38 and 60–78; [`betting-panel.tsx`](../../src/components/layout/betting-panel/betting-panel.tsx) lines 31–44 and 85–99; [`page.tsx`](../../src/app/page.tsx) lines 4–6
- **Observed implementation:** Empty/error UI exists. Current pages do not pass `state`. Step 04B B04-10 **BLOCKED**. Step 05 recorded the same.
- **Intended control:** Load failure should be able to reach the existing error UI, or the unused path should stay documented as mock-only.
- **Current impact:** Users never see those error branches on current mock routes.
- **Production implications:** Future API failures need a wired path; the UI shell already exists.
- **Recommendation:** Wire `state` when real loading/error exists. Do not invent API error contracts now.
- **Priority justification:** Reused prior finding; not a new architecture audit.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** A future failed load can render the existing error UI.
- **Verification:** Pass `state="error"` from a route after backend work starts.

### SEC-020 — Application runtime config validation is absent

- **Classification:** DEFERRED BY DESIGN
- **File/line:** No `process.env` in `src/`; Playwright-only `process.env.CI`
- **Observed implementation:** Mock app needs no runtime secrets or API URLs.
- **Intended control:** When env appears, missing required values should fail closed.
- **Current impact:** None for the current mock.
- **Production implications:** Becomes required with a backend. Not a current defect.
- **Recommendation:** Add validation with the first real env contract. Do not invent env names now.
- **Priority justification:** No current env surface in application source.
- **Specialist:** Frontend / backend engineer
- **Acceptance criteria:** Required env is validated at startup once env exists.
- **Verification:** Start with a required variable missing, after that contract exists.

### SEC-021 — Backend auth, real registration, and wagering are absent

- **Classification:** DEFERRED BY DESIGN
- **File/line:** [`registration-widget.tsx`](../../src/components/registration/registration-widget.tsx) lines 29–32; [`AGENTS.md`](../../AGENTS.md) non-goals
- **Observed implementation:** Mock forms, mock download, in-memory slip, local coupon snapshot. No login.
- **Intended control:** Real auth and wagering controls belong to a later backend scope.
- **Current impact:** Visual clone only. No real accounts or bets.
- **Production implications:** Must not be launched as a real betting product in this state.
- **Recommendation:** Keep deferred. Use section 11 when backend work starts. Do not choose token storage here.
- **Priority justification:** Explicit project non-goal.
- **Specialist:** Product owner
- **Acceptance criteria:** Backend scope, when opened, includes the section 11 checklist.
- **Verification:** Future backend audit. Not this step.

### SEC-022 — React text rendering and absence of HTML sinks

- **Classification:** CONFIGURED CONTROL
- **File/line:** `src/` search for `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`: no matches
- **Observed implementation:** UI copy renders as React text.
- **Intended control:** Avoid HTML injection sinks in the clone UI.
- **Current impact:** Current mock UI does not interpret stored or JSON strings as HTML.
- **Production implications:** Keep this control when API copy arrives.
- **Recommendation:** Preserve. Do not add HTML rendering for feed text.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** New feed rendering stays on React text unless a reviewed HTML path is required.
- **Verification:** Repeat the sink search after later UI work.

### SEC-023 — Env files are ignored and none are present

- **Classification:** CONFIGURED CONTROL
- **File/line:** [`.gitignore`](../../.gitignore) line 34; working tree has no `.env*`
- **Observed implementation:** `.env*` is ignored. No env files were present. No env files are tracked.
- **Intended control:** Local secrets should not be committed.
- **Current impact:** No env secrets in the tree to leak from this review.
- **Production implications:** Keep ignoring `.env*` when secrets appear.
- **Recommendation:** Preserve. Do not commit env files.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** `git ls-files` continues to show no `.env*`.
- **Verification:** `git ls-files` and ignore check.

### SEC-024 — Lockfile and CI npm ci

- **Classification:** CONFIGURED CONTROL
- **File/line:** [`package-lock.json`](../../package-lock.json); workflow line 18 `npm ci`
- **Observed implementation:** Lockfile version 3 is tracked. CI installs with `npm ci`.
- **Intended control:** CI should install the locked dependency graph.
- **Current impact:** Direct caret ranges still resolve through the lockfile on `npm ci`.
- **Production implications:** Reproducible installs, not advisory clearance (SEC-008).
- **Recommendation:** Preserve lockfile and `npm ci`.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** CI continues to use `npm ci` with the committed lockfile.
- **Verification:** Workflow read.

### SEC-025 — TypeScript strict mode

- **Classification:** CONFIGURED CONTROL
- **File/line:** [`tsconfig.json`](../../tsconfig.json) `"strict": true`
- **Observed implementation:** Strict compiler option is on. CI does not run `typecheck` (SEC-007).
- **Intended control:** Application TypeScript stays in strict mode.
- **Current impact:** Compile-time checking for typed UI and data contracts.
- **Production implications:** Runtime JSON/storage still need their own validation.
- **Recommendation:** Preserve strict mode.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** `"strict": true` remains.
- **Verification:** Read `tsconfig.json`.

### SEC-026 — Blank-target rel helper

- **Classification:** CONFIGURED CONTROL
- **File/line:** [`sb-button.tsx`](../../src/components/ui/sb-button.tsx) lines 29–43 and 133
- **Observed implementation:** `target="_blank"` adds `noopener noreferrer`. No current `_blank` call sites found in `src/`.
- **Intended control:** New-tab links should not expose `window.opener`.
- **Current impact:** Helper is ready if a `_blank` link is added through `SbButton`. Raw `<a target="_blank">` would not use it.
- **Production implications:** Keep using the helper for new-tab buttons.
- **Recommendation:** Preserve.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** `SbButton` `_blank` links keep `noopener noreferrer`.
- **Verification:** Read `sbButtonLinkRel`.

### SEC-027 — Promo and drawer storage writes fail soft

- **Classification:** CONFIGURED CONTROL
- **File/line:** [`betting-panel-app-promo-storage.ts`](../../src/lib/betting-panel-app-promo-storage.ts) lines 12–17; [`event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 375–386
- **Observed implementation:** Writes catch quota / privacy errors.
- **Intended control:** Non-critical UI persistence should not crash the page.
- **Current impact:** Dismiss and drawer prefs fail soft. Coupon writes do not (SEC-004).
- **Production implications:** Keep fail-soft writes for UI prefs.
- **Recommendation:** Preserve. Align coupon writes with the same pattern when that path is next touched.
- **Priority justification:** Existing useful control.
- **Specialist:** Frontend engineer
- **Acceptance criteria:** Promo and drawer writes still catch storage errors.
- **Verification:** Read the catch blocks.

### Finding index

| ID | Classification |
|---|---|
| SEC-001 | CONFIRMED CONTROL GAP |
| SEC-002 | PRODUCTION READINESS RISK |
| SEC-003 | POTENTIAL RISK |
| SEC-004 | POTENTIAL RISK |
| SEC-005 | PRODUCTION READINESS RISK |
| SEC-006 | PRODUCTION READINESS RISK |
| SEC-007 | PRODUCTION READINESS RISK |
| SEC-008 | INSUFFICIENT EVIDENCE |
| SEC-009 | POTENTIAL RISK |
| SEC-010 | MAINTAINABILITY CONCERN |
| SEC-011 | MAINTAINABILITY CONCERN |
| SEC-012 | POTENTIAL RISK |
| SEC-013 | POTENTIAL RISK |
| SEC-014 | POTENTIAL RISK |
| SEC-015 | MAINTAINABILITY CONCERN |
| SEC-016 | MAINTAINABILITY CONCERN |
| SEC-017 | INSUFFICIENT EVIDENCE |
| SEC-018 | INSUFFICIENT EVIDENCE |
| SEC-019 | MAINTAINABILITY CONCERN |
| SEC-020 | DEFERRED BY DESIGN |
| SEC-021 | DEFERRED BY DESIGN |
| SEC-022 | CONFIGURED CONTROL |
| SEC-023 | CONFIGURED CONTROL |
| SEC-024 | CONFIGURED CONTROL |
| SEC-025 | CONFIGURED CONTROL |
| SEC-026 | CONFIGURED CONTROL |
| SEC-027 | CONFIGURED CONTROL |

No finding is classified `NOT APPLICABLE`. Local coupon encryption is not required for current non-secret UI state; that topic is covered as sensitivity in section 6.5 rather than as a separate finding.

---

## 13. Required improvements

Do not implement in this step. Order is readiness order, not a severity score.

1. **Owner embed and header decisions (SEC-001, SEC-002, SEC-017).** Identify the host, approved embed origins if any, and whether production headers will live in Next, middleware, or the platform. Do not ban all framing by default.
2. **Promo hydration (SEC-005).** Align first client render with server HTML. Keep dismiss persistence.
3. **Coupon persistence (SEC-003, SEC-004, SEC-013).** Validate restored selections, catch write/clear failures, and verify Save/Load hydration. Keep `sportbook:coupon:v1` until the shape changes.
4. **Route recovery UI (SEC-006).** Add project error and not-found handling before treating the app as hosted production.
5. **CI static gates (SEC-007).** Call existing `lint`, `typecheck`, and `check:css-vars` from CI if those gates should protect `main`.
6. **Advisory review (SEC-008).** Run an approved dependency advisory check later. Do not upgrade packages from this report.
7. **Slip-code Load mismatch (SEC-011).** Fix enablement or wiring when save/load is next edited.
8. **Drawer storage (SEC-009, SEC-010, SEC-014).** Tighten restore checks and consider the `sportbook:` prefix when the drawer is next edited.
9. **Future feed URL allowlists (SEC-012).** Required at API integration, not for current local JSON.
10. **Optional hygiene (SEC-015, SEC-016).** Pin Node and add update automation only if the owner wants them.

Deferred backend work stays on the section 11 checklist.

---

## 14. Existing implementations to preserve

- Next.js App Router pages, `getHomePageData`, repositories, and `SportbookShell` data flow
- React text rendering; no HTML injection sinks in `src/`
- TypeScript `"strict": true`
- `package-lock.json` and CI `npm ci`
- `.gitignore` rules for `.env*`, `.vercel`, and `.next/`
- Local scripts `lint`, `typecheck`, `check:css-vars`, `check`, and `verify`
- `SbButton` `noopener noreferrer` helper for `_blank`
- Storage keys `sportbook:coupon:v1` and `sportbook:betting-panel-app-promo:dismissed`
- Coupon read `try/catch` and `Array.isArray` guard, until a stricter validator replaces it
- Promo and drawer write `try/catch`
- Mock `preventDefault` on registration submit, download clicks, and stream title click
- Existing sidebar/rail empty and error UI, even while current routes leave it unwired
- Step 04B iframe layout behavior: bounded iframe follows iframe dimensions
- Concurrent user sidebar class edits listed in section 2, including the later live-menu header edit
- Prior audit reports under `docs/audit/`

Do not restore older intake chrome, add a persistence framework, or choose an auth library from this step.

---

## 15. Evidence index and limitations

### Evidence index

| Evidence | Path / location |
|---|---|
| Git HEAD / status / diff stat | Recorded in section 2 at execution start |
| Next config | [`next.config.ts`](../../next.config.ts) |
| Package scripts and deps | [`package.json`](../../package.json) |
| Lockfile | [`package-lock.json`](../../package-lock.json) (`lockfileVersion` 3; `next` 16.5.1) |
| TypeScript | [`tsconfig.json`](../../tsconfig.json) |
| Ignore rules | [`.gitignore`](../../.gitignore) |
| CI | [`.github/workflows/playwright.yml`](../../.github/workflows/playwright.yml) |
| Coupon storage | [`src/lib/bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) |
| Promo storage | [`src/lib/betting-panel-app-promo-storage.ts`](../../src/lib/betting-panel-app-promo-storage.ts) |
| Drawer storage | [`src/components/dashboard/event-markets-drawer.tsx`](../../src/components/dashboard/event-markets-drawer.tsx) lines 308–386 |
| Promo widget hydration | [`src/components/layout/betting-panel/mobile-app-widget.tsx`](../../src/components/layout/betting-panel/mobile-app-widget.tsx) |
| Save/Load UI | [`src/components/bet-slip/bet-slip-save-load.tsx`](../../src/components/bet-slip/bet-slip-save-load.tsx) |
| Slip provider | [`src/components/bet-slip/bet-slip-provider.tsx`](../../src/components/bet-slip/bet-slip-provider.tsx) |
| Registration mock submit | [`src/components/registration/registration-widget.tsx`](../../src/components/registration/registration-widget.tsx) |
| i18n fallback | [`src/lib/i18n.ts`](../../src/lib/i18n.ts) lines 38–41 |
| App routes | `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/en/live/[matchId]/page.tsx` |
| Download JSON | [`src/data/en/betting-panel-mobile-app.json`](../../src/data/en/betting-panel-mobile-app.json) |
| ARCH-009 / 010 / 011 / 018 | [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md) |
| DATA-009 | [`docs/audit/05-data-api-readiness.md`](05-data-api-readiness.md) |
| Iframe and local headers | [`docs/audit/04b-browser-verification.md`](04b-browser-verification.md) section 10; [`evidence/04b/b04-iframe-host.png`](evidence/04b/b04-iframe-host.png) |
| Promo hydration overlay | Step 04B; [`evidence/04b/b04-hydration-overlay.png`](evidence/04b/b04-hydration-overlay.png) |
| Historical production build | [`docs/audit/06a2-runtime-performance.md`](06a2-runtime-performance.md) sections 2 and 11; `docs/audit/evidence/06a2/` |

### Limitations

1. Read-only static review. No production build, browser, Playwright, `npm audit`, or external header probe.
2. Production headers, host, and deploy status are **UNVERIFIED**.
3. Local Step 04B header and iframe results are reused and were not remeasured.
4. Step 06A.2 build success does not cover HEAD `c63a85d` or the current sidebar working-tree diffs.
5. Advisory status of locked dependencies is **UNVERIFIED**.
6. Runtime storage throws, malformed coupon restore, and CI workflow execution were not reproduced in this step.
7. Secret values were not present to review; none were printed.
8. User sidebar edits were preserved and not treated as security-control changes. A fourth file, `left-sidebar-live-menu-header.tsx`, appeared after execution start and is recorded in section 2.
9. This report does not claim visual acceptance or production acceptance.

This step wrote only [`docs/audit/06b-security-production-readiness.md`](06b-security-production-readiness.md).

**END OF STEP 06B REPORT.**
