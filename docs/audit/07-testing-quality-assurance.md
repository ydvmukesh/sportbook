# Step 07 — Testing, QA and Regression Readiness Audit

**Report date:** 2026-12-21  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `9a01362464f4eef7269f153aaa80121c1fe49f82`  
**Branch:** `main`  
**Stage:** audit-only — no `src/` or test changes, no production build, no snapshot updates

**Prerequisite:** [`docs/audit/06c2-accessibility-ux.md`](06c2-accessibility-ux.md) — **06C.2 COMPLETE · 06C.2A COMPLETE** (§17 + footer verified; not re-run).

This report reuses prior IDs where noted: **SEC-007** ([`06b-security-production-readiness.md`](06b-security-production-readiness.md)), **DATA-009** ([`05-data-api-readiness.md`](05-data-api-readiness.md)), **ARCH-009/010/011** ([`02-frontend-architecture.md`](02-frontend-architecture.md)), **UX-006** / **A11Y-*** ([`06c2-accessibility-ux.md`](06c2-accessibility-ux.md)), **PERF-*** ([`06a1-static-performance.md`](06a1-static-performance.md), [`06a2-runtime-performance.md`](06a2-runtime-performance.md)), layout evidence [**04B**](04b-browser-verification.md) / [**04A**](04a-layout-architecture.md).

---

## 1. Executive summary

Sportbook’s automated quality layer is **Playwright-centric E2E and structural regression** (~**632** listed cases across **47** spec files). There is **no** Jest, Vitest, or React Testing Library in `package-lock.json`. Static gates (`lint`, `typecheck`, `check:css-vars`) **passed** on this machine. **`npm run build`**, full **`npm run check`**, **`npm run verify`**, full **`test:e2e`**, **`test:reference-compare`**, and **`visual-home`** were **not executed** in this step (per audit scope and user permission locks on production build).

**P7 integration** ran after installing Chromium for Playwright: **3 passed**, **1 failed** — failure expects **“Los Angeles Lakers”** after express **Add to bet slip**, but **`express-day.json` at HEAD** uses cricket/reference legs (no Lakers). Step **07A** confirmed **express add works** and reclassified the failure as **stale test assertion** (**QA-004**), not a product defect. **UX-006** empty copy appeared in the same failure DOM dump. **8** integration cases were **skipped** by project filters (expected).

**Critical gaps:** no automated tests for **match-dashboard toolbar sport hover / championship flyout** (P8.37 **IN_PROGRESS**), **time-filter calendar**, **UX-006** empty-copy gating, or **App Router error boundaries** (SEC-006). **CI** still runs **build + full `test:e2e` only** (**SEC-007**).

**Final audit status (pre-07A):** **COMPLETE WITH LIMITATIONS** — see **§18** for closure after evidence validation and P7 investigation.

---

## 2. Git baseline and concurrent development

Recorded at Step 07 execution start (user tree preserved; audit did not modify `src/`).

| Item | Value |
|------|--------|
| Commit | `9a01362464f4eef7269f153aaa80121c1fe49f82` |
| Branch | `main` |
| Latest commit subject | `left side change` (2026-12-20) |
| Ahead of `origin/main` | 1 commit (per session git status snapshot) |

### Working tree at audit start (representative)

| Path | Status | QA note |
|------|--------|---------|
| `docs/audit/06c2-accessibility-ux.md` + `evidence/06c2/` | Added (staged) | Prerequisite for Step 07 |
| `src/components/dashboard/match-dashboard-toolbar.tsx` | Modified (staged + unstaged) | P8.37 dropdown/flyout; **untested** in Playwright |
| `src/components/dashboard/match-dashboard-shell.tsx` | Modified | Concurrent dashboard work |
| `src/components/layout/sport-championship-match-card.tsx`, `sidebar-deck-match-card.tsx` | Modified | Deck/card polish |
| `src/data/en/dashboard-feed.json`, `src/messages/en.json` | Modified | Feed copy; **P7 Lakers failure is from `express-day.json` vs spec**, validated in **07A** |
| `src/components/ui/compact-match-card.tsx` | Untracked | New primitive; no spec |
| `references/user-intake/` P8.37 assets + `manifest.json` | Added/modified | Intake only |

### Testing stack (from `package.json` + config)

| Capability | Evidence |
|------------|----------|
| E2E | `@playwright/test` ^1.65.2; `testDir: tests`; `baseURL` **http://127.0.0.1:3000**; `webServer`: CI `npm run start` / local `npm run dev`; `reuseExistingServer: !CI` |
| Unit / component | **Absent** — no vitest/jest/`@testing-library` in lockfile |
| Static | `eslint .`, `tsc --noEmit`, `node scripts/check-css-vars.mjs` (non-mutating) |
| Visual regression | `tests/visual-home.spec.ts` → `tests/__snapshots__/…`; `toHaveScreenshot` **maxDiffPixelRatio 0.02** (`playwright.config.ts`) |
| Reference crops | `tests/reference-compare/*` — RGB sum threshold **42**; regression **ceilings** only (not acceptance per `AGENTS.md`) |
| Aggregate local gate | `verify` = `check` + `test:integration` + `test:reference-compare`; `check` **includes `build`** |
| CI | [`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml) — `npm ci`, **`npm run build`**, `npx playwright install --with-deps chromium firefox webkit`, **`npm run test:e2e`** — **SEC-007** |

**Concurrent dev server:** Browser tab **http://127.0.0.1:3000/** active during audit (`document.readyState: complete`).

---

## 3. Testing architecture inventory

### Playwright projects (`playwright.config.ts`)

| Project | Viewport / device | Typical use |
|---------|-------------------|-------------|
| `chromium` | Desktop Chrome default | `foundation.spec`, `visual-home`, cross-browser subset |
| `desktop-reference` | **1920×1080** | Layout chrome, P7, P3–P5 structural specs, reference-compare |
| `mobile-reference` | **390×844**, DPR 2, touch | Mobile shell, crops |
| `mobile-chrome` | Pixel 5 | Functional mobile snapshots |
| `tablet-chrome` | **768×1024** | Tablet layout + P7 tablet case |
| `firefox`, `webkit`, `edge` | Multi-browser | `cross-browser.spec.ts`; CI installs browsers; local often skipped without install |

### List inventory

`npx playwright test --list` → **632 tests in 47 files** (saved: [`evidence/07/playwright-list.txt`](evidence/07/playwright-list.txt)).

### Spec catalog (by area)

| File | Primary purpose | Selector / project notes |
|------|-----------------|---------------------------|
| `foundation.spec.ts` | Home shell landmarks, UEFA row odds | **`chromium` only** (`test.skip` other projects) |
| `betting-layout-grid.spec.ts` | Grid tracks / collapse attrs | `data-layout-*` |
| `responsive-viewports.spec.ts` | Viewport contract vs crop manifest | `desktop-reference` / `mobile-reference` |
| `p7-integration.spec.ts` | Cross-column smoke: landmarks, odds+express+coupon | `data-ui` landmarks; **desktop-reference** |
| `visual-home.spec.ts` | Full-page screenshot regression | `chromium`, `mobile-chrome`, `tablet-chrome` |
| `cross-browser.spec.ts` | Smoke across browser projects | Multi-project |
| `theme-tokens.spec.ts`, `token-computed-baseline.spec.ts` | Token / computed style anchors | Document root |
| `left-sidebar-*.spec.ts` (10 files) | Container, collapse, deck sections, tabs, tree | Heavy `data-ui` / `data-region` |
| `betting-panel-*.spec.ts` (4 files) | Rail container, collapse, favorite bet, mobile app | `data-region` bet slip |
| `registration-*.spec.ts` (3 files) | Reg chrome + phone mega field / scroll select | `getByRole`, `data-ui` |
| `bet-slip-*.spec.ts` (3 files) | Panel chrome, save/load, P8.11 measure | Clear-slip **dialog** clicked in save/load flows |
| `match-listing-*.spec.ts` (3 files) | Density, reference chrome, extended markets | **`[data-ui="match-dashboard-toolbar"]` visible** only |
| `main-hero-*.spec.ts` (2 files) | Hero container + reference chrome | `data-ui="main-hero"` |
| `express-panels*.spec.ts` (2 files) | Dual panels structure + reference chrome | `data-ui="express-panel"` |
| `sports-filter.spec.ts` | Feed filter + carousel advance | Text + roles |
| `mobile-*.spec.ts`, `tablet-layout.spec.ts` | Mobile shell, icon rail | `mobile-reference` / tablet |
| `phase3-interactions.spec.ts` | Deck expand/collapse interactions | Structural |
| `p8-11-bet-slip-band-measure.spec.ts` | P8 band measure harness | Intake-related |
| `reference-compare/*.spec.ts` (8 files) | Crop diff vs `references/crops/` | `prefers-reduced-motion` patterns; JSON reports under `test-results/` |

### Selector contract (static)

- **Strong:** `data-ui`, `data-region`, `data-sb` (legacy attr still in places), `getByRole` for buttons/regions in registration and bet slip.
- **Brittle:** Copy-dependent `filter({ hasText: … })` (e.g. **Lakers**, **England/Germany**) — breaks when JSON/mock changes without spec updates.
- **Gap:** No `data-ui` hooks for toolbar dropdown panels or champ flyout rows (P8.37).

### Gaps visible without full e2e

| Gap | Related audit |
|-----|----------------|
| Toolbar sport hover dropdown / champ flyout | P8.37 intake; **no spec** |
| `app/error.tsx`, `not-found.tsx` | **SEC-006** — tests **N/A** until routes exist |
| Time filter / calendar period UI | **06C.2** manual only |
| UX-006 empty slip copy with selections | **06C.2** defect; not asserted in specs |
| Clear-slip focus trap / A11Y-002 SmoothCollapse | Partial dialog coverage in save/load; no trap assertions |
| 360px narrow / lg auto-collapse | **04B** matrix — cite, not remeasured |

---

## 4. Quality gate execution

| Gate | Command | Exit | Result | Evidence |
|------|---------|------|--------|----------|
| ESLint | `npm run lint` | **0** | Pass — **3 warnings**, 0 errors (unused import `event-row.tsx`; `no-img-element` in `sidebar-sport-icon.tsx`) | [`evidence/07/lint.txt`](evidence/07/lint.txt) |
| TypeScript | `npm run typecheck` | **0** | Pass | [`evidence/07/typecheck.txt`](evidence/07/typecheck.txt) |
| CSS var guard | `npm run check:css-vars` | **0** | Pass — `check:css-vars OK` | [`evidence/07/check-css-vars.txt`](evidence/07/check-css-vars.txt) |
| P7 integration | `npm run test:integration` | **1** | **Partial** — 3 pass, 1 fail, 8 skipped | [`evidence/07/test-integration-rerun.txt`](evidence/07/test-integration-rerun.txt), [`integration-summary.json`](evidence/07/integration-summary.json) |
| Subset | `foundation.spec` + `responsive-viewports` @ `desktop-reference` | **0** | 1 pass, 1 skip (`foundation` requires `chromium`) | [`evidence/07/foundation-responsive-desktop.txt`](evidence/07/foundation-responsive-desktop.txt) |
| Production build | `npm run build` | — | **Not run** (step scope) | — |
| Full check | `npm run check` | — | **Not run** (includes build) | — |
| Verify | `npm run verify` | — | **Not run** | — |
| Full e2e | `npm run test:e2e` | — | **Not run** | — |
| Reference compare | `npm run test:reference-compare` | — | **Not run** | — |
| Visual home | `visual-home.spec.ts` | — | **Not run** | — |
| Token baseline script | `npm run test:token-baseline` | — | **Not run** (optional read-only) | — |

### Playwright browser infrastructure

- **First** integration run: **failed to launch** — missing `chrome-headless-shell` in sandbox cache (**TEST_INFRASTRUCTURE_LIMITATION**).
- **Remediation during audit:** `npx playwright install chromium` (downloads only; no repo file changes). Log: [`evidence/07/playwright-install-chromium.txt`](evidence/07/playwright-install-chromium.txt).
- **Second** run: executable present; functional failure isolated to **mock copy** (see QA-004).

**npm warning (non-blocking):** Unknown env config `devdir` in npmrc (also noted in `AGENTS.md`).

---

## 5. Functional coverage matrix

Status: **Executed** = covered by Step 07 Playwright runs; **Static-only** = spec exists, not run this step; **Not run** = no spec.

| UI region | Strongest existing specs | Likely gaps | Step 07 status |
|-----------|---------------------------|-------------|----------------|
| Global / shell | `foundation.spec.ts`, `betting-layout-grid.spec.ts`, `p7-integration` landmarks | Site header deep chrome; routes beyond `/` | Partial — P7 landmark test passed |
| Left sidebar | `left-sidebar-*.spec.ts`, collapse, deck order | Hover-peek pixel contract; live time-filter Escape staging | Static-only |
| Main / dashboard | `match-listing-*.spec.ts`, reference-compare match crops | **Toolbar dropdown/flyout**, markets drawer expand | Static-only; toolbar **visible** in chrome spec only |
| Right rail | `betting-panel-*`, `registration-*`, `bet-slip-*` | Collapsed-edge hover; clear-slip focus trap | Partial — save/load flow **failed** on express copy |
| Responsive | `mobile-*`, `tablet-layout`, `responsive-viewports` | 360px narrow; 1024 collapse (**04B**) | Executed — `responsive-viewports` @ desktop-reference |
| State / bet slip | `bet-slip-save-load`, P7 odds path | **UX-006**, malformed `localStorage` shape | Partial — clear dialog exercised; UX-006 not asserted |
| Express / accumulators | `express-panels*.spec.ts`, P7 add-to-slip | Mock label drift (**Lakers**) | **Failed** assertion in P7 |
| Visual / reference | `visual-home`, `reference-compare/*` | Not acceptance; ceilings only | Not run |

---

## 6. Component testability (static)

| Primitive / pattern | `data-ui` / roles | Spec coverage | Regression risk |
|---------------------|-------------------|---------------|-----------------|
| `SbScrollSelect` / phone mega field | Roles + labels | `registration-phone-form.spec.ts` | Low |
| Bet slip panel / save-load | `data-region="bet-slip-panel"`, `data-ui="coupon-save-load"` | `bet-slip-save-load`, P7 | Medium — copy coupling |
| `SbPopoverCard` / settings popover | Limited stable hooks | Manual **06C.2** | High for new E2E |
| Radix tooltips | `aria-*`; timing | Manual **06C.2** / **A11Y-019** inconclusive | High flake risk if hover-tested |
| `SmoothCollapse` | No dedicated test ID | None | **A11Y-002** — animation/focus manual |
| `match-dashboard-toolbar` hover timers (`closeTimerRef`) | `data-ui="match-dashboard-toolbar"` | Visibility only | **High** if hover E2E added without `force`/`clock` |
| `compact-match-card.tsx` (untracked) | Unknown | None | Medium when merged |

---

## 7. State, persistence, and client islands

| Concern | Evidence | Automated coverage |
|---------|----------|-------------------|
| Bet slip in-memory state | `BetSlipProvider` | P7 odds click + save/load |
| Coupon `localStorage` `sportbook:coupon:v1` | Repos + panel | `bet-slip-save-load.spec.ts` — clear/restore; no malformed-payload cases |
| Express bundle → slip | P7 second leg | **Currently failing** on label **Lakers** |
| Sports filter client | `SportsNavProvider` | `sports-filter.spec.ts` |
| Registration tabs mock | Client island | `registration-widget.spec.ts` |
| Promo dismiss hydration | **ARCH-009** | `betting-panel-mobile-app.spec.ts` — does not assert hydration mismatch |
| Strict Mode double effects | **ARCH-009** / React 19 | Not targeted in specs |

Cross-reference **DATA-009**: load path validates array only — no item-shape tests.

---

## 8. Visual and reference regression

| Mechanism | Configuration | Audit action |
|-----------|---------------|--------------|
| `toHaveScreenshot` | `maxDiffPixelRatio: 0.02` global; per-test override in `visual-home` | **Not executed** — no baseline updates |
| Reference crops | RGB threshold **42** in `compare-crop` helper | **Not executed** |
| `prefers-reduced-motion` | Used in multiple reference specs | Documented; relied on for stable crops |
| P8 intake compare | `test:p8-intake` | **Not executed** |

**Interpretation:** Passing crop/visual tests are **regression ceilings**, not visual acceptance (**AGENTS.md** / P2.5–P6 measured ~10–53% match).

---

## 9. Mock data → future API

Per [`05-data-api-readiness.md`](05-data-api-readiness.md):

- Repositories read locale JSON; services compose home page — **no MSW**, **no OpenAPI contract tests**, **no Playwright network stubs**.
- **TEST COVERAGE GAP** for future API swap — not a current functional defect.
- When API lands: add contract tests + stabilize selectors before deleting JSON fixtures; P7 copy assertions should target **stable `data-testid` or selection ids**, not marketing labels.

---

## 10. Minimal browser verification (Step 07 only)

| Check | Result |
|-------|--------|
| Active URL vs Playwright `baseURL` | **http://127.0.0.1:3000/** — matches port **3000** |
| `data-ui="match-dashboard-toolbar"` @ desktop | **Count 1**, visible — CDP snapshot |
| Full keyboard / a11y replay | **Out of scope** (06C.2 / 06C.2A) |

Evidence: [`evidence/07/toolbar-cdp-snapshot.json`](evidence/07/toolbar-cdp-snapshot.json).

---

## 11. Findings (QA-001+)

| ID | Classification | Severity | Summary | Dependency |
|----|----------------|----------|---------|------------|
| **QA-001** | TEST COVERAGE GAP | Medium | No unit/component test runner (Vitest/Jest/RTL) — all quality rides on Playwright + static scripts | — |
| **QA-002** | PROCESS GAP | High | CI runs **build + full e2e** only; omits lint, typecheck, `check:css-vars` | **SEC-007** |
| **QA-003** | LIMITATION | Medium | `npm run verify` / `check` not run in Step 07 because `check` includes **build** (user lock) | — |
| **QA-004** | **STALE TEST ASSERTION** | High | P7 (+ `phase3-interactions`) expect **Lakers**; **`express-day.json` @ HEAD** has no Lakers leg since **7df95f6+**; express bundle **does** add legs | **07A** [`p7-failure-investigation-07a.json`](evidence/07/p7-failure-investigation-07a.json) |
| **QA-005** | TEST COVERAGE GAP | High | No Playwright for toolbar **sport hover dropdown**, **champ flyout**, or P8.37 placement logic | P8.37 **IN_PROGRESS** |
| **QA-006** | TEST COVERAGE GAP | Medium | No error-boundary tests — `error.tsx` / `not-found.tsx` absent | **SEC-006** |
| **QA-007** | TEST COVERAGE GAP | Medium | **UX-006** (empty copy with selections) not automated | **UX-006** |
| **QA-008** | TEST COVERAGE GAP | Medium | Time filter / calendar — manual **06C.2** only | A11Y calendar rows |
| **QA-009** | LIMITATION | Low | `test:reference-compare` and `visual-home` not executed this step | — |
| **QA-010** | TEST INFRASTRUCTURE | Low | Playwright browsers missing in fresh agent sandbox until `npx playwright install chromium` | CI installs in workflow |
| **QA-011** | TEST COVERAGE GAP | Medium | Popover/portal focus traps and tooltip timing lack automated assertions | **A11Y-001**, **A11Y-002**, **A11Y-019** |
| **QA-012** | REGRESSION RISK | Medium | Toolbar hover close timers — future E2E may flake without clock control | `match-dashboard-toolbar.tsx` |
| **QA-013** | TEST COVERAGE GAP | Low | No API contract / MSW layer for repository swap | **DATA-*** |
| **QA-014** | HYGIENE | Low | ESLint **3 warnings** (unused import, `no-img-element`) — gates still pass | — |
| **QA-015** | TEST COVERAGE GAP | Low | `foundation.spec.ts` runs on **`chromium` only** — skipped on `desktop-reference` subset | Viewport mismatch risk |

**Note:** **07A** closes QA-004 as **stale test assertion** — express **Add to bet slip** adds current mock legs; fix belongs in **tests/** when implementation is allowed, not in this audit chain.

---

## 12. Recommended QA strategy (tiered)

### Immediate (before next large UI band)

1. Fix or quarantine **P7** express assertion: use **`data-kind="sports"`** panel fixture id or first visible “Add to bet slip” with stable `aria-label` — decouple from **Lakers** copy (**QA-004**).
2. Add CI job steps: **`npm run lint`**, **`npm run typecheck`**, **`npm run check:css-vars`** before or after build (**QA-002** / **SEC-007**).
3. Add `data-ui` hooks for toolbar dropdown root and champ flyout before writing hover specs (**QA-005**).

### Pre-backend integration

4. Contract tests for repository JSON shapes (Zod or similar) + negative `localStorage` coupon cases (**DATA-009**, **QA-013**).
5. P8.37 Playwright: open sport menu → assert flyout visibility → Escape closes — use `reducedMotion` + generous timeouts or `page.clock` if hover delays formalized.

### Pre-production

6. Error route tests once **SEC-006** files exist.
7. Automate **UX-006** guard assertion on bet slip panel text nodes.
8. Run **`verify`** on release candidates (includes build + reference-compare).

### Optional

9. Vitest + RTL for pure utilities (`cn`, i18n helpers, coupon parse) — only if Playwright cost grows.
10. Re-enable multi-browser locally via `npx playwright install` matching CI.

---

## 13. Prioritized test case inventory (proposals only)

| Priority | Proposed case | Type |
|----------|---------------|------|
| P0 | P7 express add-to-slip uses stable selector (fix QA-004) | Playwright |
| P0 | Toolbar: hover/focus opens sport list; champ flyout clamps; Escape dismisses | Playwright |
| P1 | Bet slip: with ≥1 selection, panel must not include empty-state sentence (**UX-006**) | Playwright |
| P1 | Coupon load: malformed JSON / invalid selection shape → safe empty state | Playwright + unit |
| P2 | Clear bet slip: focus returns to trigger; Tab cycles inside dialog | Playwright |
| P2 | Time filter: open calendar → pick period → feed updates (smoke) | Playwright |
| P3 | `not-found` + `error` render branded shell | Playwright (blocked) |
| P3 | Reference-compare unchanged on PR touching tokens/layout | CI optional |

---

## 14. Cross-audit dependency map

| QA finding | Upstream audit |
|------------|----------------|
| QA-002 | **SEC-007** |
| QA-006 | **SEC-006** |
| QA-007 | **UX-006** |
| QA-011 | **A11Y-001**, **A11Y-002**, **A11Y-019** |
| QA-013 | **DATA-009**, repository layer **05** |
| QA-004 | **PERF** / content churn N/A — data & express JSON |
| Visual not run | **PERF-*** build size unaffected; **04B** layout SoT unchanged |

---

## 15. Preserve (do not regress)

- **`data-ui` / `data-region` / `data-layout-column`** selectors used in P7 and sidebar specs.
- **`test-results/integration/p7-integration-report.json`** writer in `p7-integration.spec.ts` afterAll.
- **Reference-compare regression ceilings** — do not treat as acceptance thresholds.
- **`check:css-vars`** guard — keep in local pre-commit / CI when adopted.
- **`prefers-reduced-motion`** stabilization in crop specs.
- **Playwright projects** `desktop-reference` / `mobile-reference` alignment with [`references/crops/manifest.json`](../../references/crops/manifest.json).

---

## 16. Step 07 execution summary (for operator)

| Field | Value |
|-------|--------|
| **Report path** | `docs/audit/07-testing-quality-assurance.md` |
| **Evidence** | `docs/audit/evidence/07/` (lint, typecheck, css-vars, playwright list, integration logs, CDP JSON) |
| **Git HEAD** | `9a01362464f4eef7269f153aaa80121c1fe49f82` |
| **Tools** | npm scripts, Playwright 1.65.x, cursor-ide-browser CDP |
| **Commands run** | `lint`, `typecheck`, `check:css-vars`, `playwright test --list`, `test:integration` (×2), `playwright install chromium`, subset `foundation` + `responsive-viewports` |
| **Pass** | Static gates; 3 integration tests; responsive-viewports |
| **Fail** | 1 P7 test (Lakers copy); initial browser missing |
| **Critical gaps** | Toolbar flyout tests, CI static gates, UX-006 automation, error routes |
| **High-risk areas** | Mock-copy-coupled tests, hover timers, promo hydration (**ARCH-009**) |
| **Priority** | Fix P7 assertion → CI lint/typecheck/css-vars → toolbar `data-ui` + spec |
| **Limitations** | No `build`, `verify`, full e2e, reference-compare, visual-home |
| **Status word** | **07 COMPLETE · 07A COMPLETE** (see §18) |

---

## 17. Closure (Step 07 core)

Step 07 delivered an inventory-first QA/regression readiness picture: **strong Playwright structural coverage**, **weak unit layer**, **CI narrower than local `check`**, and **known holes** aligned with P8.37 and 06C.2 manual findings. No application source was modified.

---

## 18. Step 07A — QA evidence validation, test failure investigation & audit closure

**Date:** 2026-12-21  
**Purpose:** Validate Step 07 evidence artifacts, **root-cause** the P7 integration failure (**QA-004**), and close the audit without changing `src/` or tests.  
**Git HEAD:** `9a01362464f4eef7269f153aaa80121c1fe49f82` (working tree unchanged from §2).  
**Runtime:** `http://127.0.0.1:3000/` (Playwright `webServer` / reuseExistingServer during targeted reruns).  
**Restrictions honoured:** no application source, test, build, or snapshot edits.

### 07A-01 — Evidence validation

| Artifact | Step 07 claim | 07A result |
|----------|---------------|------------|
| `lint.txt` | Exit 0, 3 warnings | **Verified** — matches file |
| `typecheck.txt` | Exit 0 | **Verified** |
| `check-css-vars.txt` | OK | **Verified** |
| `playwright-list.txt` | 632 tests / 47 files | **Verified** (line 642) |
| `integration-summary.json` + rerun logs | 3 pass / 1 fail | **Verified** |
| `toolbar-cdp-snapshot.json` | Toolbar present | **Verified** (not re-shot; no regression check needed) |
| `foundation-responsive-desktop.txt` | Subset pass/skip | **Verified** |

Structured index: [`evidence/07/qa-evidence-validation-07a.json`](evidence/07/qa-evidence-validation-07a.json).

**Not re-run in 07A:** `build`, `verify`, full `test:e2e`, `test:reference-compare`, `visual-home` (same limitations as Step 07).

### 07A-02 — P7 failure investigation (QA-004)

| Check | Method | Outcome |
|-------|--------|---------|
| Reproduce failure | `npx playwright test tests/p7-integration.spec.ts:43 --project=desktop-reference` | **Fail** — same Lakers assertion ([`p7-failure-rerun-07a.txt`](evidence/07/p7-failure-rerun-07a.txt)) |
| Express panel data | Read `src/data/en/express-day.json` @ HEAD | **No** `team.normal.lakers` in sports panel legs |
| Git history | `git show 87f0c6e:…/express-day.json` vs HEAD | Lakers leg existed in early tree; **removed before / at** express-panel tranche (**7df95f6**); tests never updated |
| Express add behavior | Failure DOM “Received string” | **Five** leg labels present after click (England + four express legs) — **functional path OK** |
| Odds-only save/load | `bet-slip-save-load.spec.ts` @ desktop-reference | **Pass** ([`bet-slip-save-load-07a.txt`](evidence/07/bet-slip-save-load-07a.txt)) |
| Related stale spec | `phase3-interactions.spec.ts:26` | Same **Lakers** expectation — **latent CI risk** when that project runs |
| **UX-006** | Parse failure dump | **“Your bet slip is empty…”** coexists with selections — corroborates **06C.2**; strengthens **QA-007** priority |

**Root cause:** **STALE TEST ASSERTION** — specs hard-code **Los Angeles Lakers**; committed mock uses cricket/reference express legs. **Not** classified as **CONFIRMED FUNCTIONAL DEFECT**.

Full record: [`evidence/07/p7-failure-investigation-07a.json`](evidence/07/p7-failure-investigation-07a.json).

### 07A-03 — Finding updates

| ID | Before 07A | After 07A |
|----|------------|-----------|
| **QA-004** | REGRESSION RISK / mock drift | **STALE TEST ASSERTION** (closed investigation) |
| **QA-007** | Coverage gap only | Gap + **runtime corroboration** in P7 failure dump (**UX-006**) |

### 07A limitations

- Did not run full **632**-test matrix or multi-browser **test:e2e**.
- Did not fix tests (out of audit scope).
- CI may still report red on P7 until specs align with `express-day.json`.

---

**End of Step 07 + 07A.**

**Final audit status:** **07 COMPLETE** · **07A COMPLETE** — QA inventory and gates documented; **QA-004** root-caused as **stale test**; evidence validated; known limitations (no build/full visual suites) unchanged.

**Final git check (2026-12-21):** `git status` → untracked `docs/audit/07-testing-quality-assurance.md`, `docs/audit/evidence/07/`; concurrent `src/` / P8 edits per §2; audit did not modify application code.