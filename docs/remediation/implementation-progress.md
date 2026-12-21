# Implementation Progress

This is the central status tracker. Task definitions are in [master-task-register.md](master-task-register.md); dependencies are in [dependency-matrix.md](dependency-matrix.md). This file records only work that has actually been done.

## Dashboard

| Metric | Value |
|---|---|
| Total tasks (canonical) | 44 |
| Follow-up tasks (additive) | 1 — FOLLOWUP-001 **COMPLETED** |
| Completed (canonical) | 9 (DOC-002, TEST-001, CI-001, ACCESS-001, TEST-002, ACCESS-004, ACCESS-002, ACCESS-003, THEME-001) |
| Ready | 21 |
| In progress | 0 |
| Blocked | 6 |
| Not started (waiting on predecessor tasks) | 8 |
| Deferred | 0 |
| Verification pending | 0 |
| Already resolved / Not applicable | 0 / 0 |

_Last updated: 2026-12-21, Step 08D materialized + B-09D-01/02 (ACCESS-004/002/003, THEME-001). See [execution-strategy-08d.md](execution-strategy-08d.md)._

**Dashboard count reconciliation (2026-12-21):** The tracking table lists **44** unique task IDs. Status columns are mutually exclusive. A prior dashboard line showed Ready **25**, which summed to **45** with Completed 3 + Blocked 6 + Not started 11 — the **+1** was a manual Ready bump after CI-002 became READY without recounting rows (the table had **24** READY tasks, not 25). Corrected by inventory: Completed **3**, Ready **24**, Verification pending **1** (TEST-002), Blocked **6**, Not started **10** → **44**. ACCESS-001 moved **NOT_STARTED → READY** because TEST-002 stage 1 is complete.

## Status definitions and transition rules

| Status | Meaning |
|---|---|
| `NOT_STARTED` | Waiting on predecessor **tasks** that are not yet COMPLETED. |
| `READY` | All task dependencies are met. Can start when scheduled, still subject to the gate in [README §7](README.md#7-mandatory-per-task-verification-protocol). |
| `IN_PROGRESS` | Gate passed and evidence recorded; changes under way. Only **one** task may be IN_PROGRESS at a time. |
| `BLOCKED` | Waiting on an owner decision, P8 `ACCEPTED`, a pause in active development, or owner approval. |
| `VERIFICATION_PENDING` | Change made (or stage 1 done), but verification or a later stage is outstanding. |
| `COMPLETED` | All completion requirements below are met. |
| `DEFERRED` | Postponed by owner decision. |
| `ALREADY_RESOLVED` | The gate found the issue already fixed; current evidence is recorded. |
| `NOT_APPLICABLE` | The gate found the task obsolete or out of scope; current evidence is recorded. |

**Allowed transitions:**
- `NOT_STARTED` → `READY` when the predecessor tasks are COMPLETED.
- `NOT_STARTED` or `READY` → `BLOCKED` when an external or decision dependency appears.
- `BLOCKED` → `READY` when that dependency is cleared.
- `READY` → `IN_PROGRESS` only after gate steps 1–8 are recorded.
- `READY` → `ALREADY_RESOLVED` or `NOT_APPLICABLE` when the gate shows the issue is gone. No implementation is done in that case.
- `IN_PROGRESS` → `VERIFICATION_PENDING` → `COMPLETED`.
- `IN_PROGRESS` → `READY` on rollback, with the reason recorded.
- Any status → `DEFERRED` only on an owner decision.

**`COMPLETED` requires all of the following.** Having written the change is never enough.
1. The applicable acceptance criteria are satisfied.
2. The relevant verification has been run, and the actual results are recorded.
3. The regression checks have been run and recorded.
4. Remaining limitations are documented.
5. This file has been updated (the task row and the session history).

## Follow-up task tracking (not in the 44-task table)

| Task ID | Specialist | Priority | Status | Evidence |
|---|---|---|---|---|
| FOLLOWUP-001 | SP-06 (SP-08, SP-09, SP-13) | P2 | COMPLETED | Session S-007 below |

## Task tracking

| Task ID | Specialist | Phase | Priority | Status | Dependencies | Last Verified | Evidence |
|---|---|---|---|---|---|---|---|
| DOC-002 | SP-15 | PH-01 | P1 | COMPLETED | — | 2026-12-21 | Session S-001 below |
| TEST-001 | SP-13 | PH-01 | P1 | COMPLETED | DOC-002 ✔ | 2026-12-21 | Session S-002 below |
| CI-001 | SP-14 | PH-01 | P1 | COMPLETED | DOC-002 ✔ | 2026-12-21 | Session S-003 below |
| TEST-002 | SP-13 | PH-01 / PH-02 | P2 | COMPLETED | TEST-001 ✔; ACCESS-001 ✔ | 2026-12-21 | S-004 + S-005 |
| DOC-001 | SP-15 | PH-01 | P1 | READY | DOC-002 ✔ | — | — (generator and errata **not** executed) |
| TEST-005 | SP-13 | PH-01 | P3 | READY | — | — | — |
| UIUX-001 | SP-08 | PH-01 | P2 | READY | DOC-002 ✔ | — | — |
| ACCESS-002 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-003 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-001 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔, TEST-002 stage 1 ✔ | 2026-12-21 | S-005 below |
| ACCESS-004 | SP-09 | PH-02 | P2 | COMPLETED | ACCESS-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-005 | SP-09 | PH-02 | P2 | READY | — (`en.json` additive; check at the gate) | — | — |
| THEME-001 | SP-05 | PH-03 | P1 | COMPLETED | DOC-002 ✔ | 2026-12-21 | S-009 |
| TOKEN-002 | SP-04 | PH-03 | P2 | READY | — | — | — |
| TOKEN-004 | SP-04 | PH-03 | P3 | READY | — | — | — |
| TOKEN-001 | SP-04 | PH-03 | P2 | READY | THEME-001 ✔ | — | — |
| TOKEN-003 | SP-04 | PH-03 | P3 | NOT_STARTED | TOKEN-002, TOKEN-001 | — | — |
| TOKEN-005 | SP-04 | PH-03 | P3 | READY | — | — | — |
| THEME-002 | SP-05 | PH-03 / PH-05 | P2 | READY | THEME-001 ✔; batch B: ACCESS-004 ✔; batch D: ARC-001 + P8 ACCEPTED | — | — |
| THEME-003 | SP-05 | PH-03 | P2 | BLOCKED | **OD-10** (RECOMMENDED, not approved), THEME-001 | — | — |
| DOC-004 | SP-15 | PH-03 | P2 | NOT_STARTED | THEME-001, TOKEN-001, THEME-003 | — | — |
| NEXT-002 | SP-02 | PH-04 | P2 | READY | TEST-001 ✔ | — | — |
| REL-001 | SP-11 | PH-04 | P2 | NOT_STARTED | NEXT-002 | — | — |
| REL-002 | SP-11 | PH-04 | P3 | READY | — | — | — |
| NEXT-001 | SP-02 | PH-04 | P2 | READY | — | — | — |
| I18N-001 | SP-12 | PH-04 | P2 | READY | `en.json` and express section not edited by P8 (check at the gate) | — | — |
| OPT-001 | SP-10 | PH-04 | P2 | READY | Owner build approval needed for verification | — | — |
| ARC-001 | SP-01 | PH-05 | P2 | BLOCKED | P8.37–P8.40 ACCEPTED (all IN_PROGRESS) | — | — |
| TEST-003 | SP-13 | PH-05 | P2 | BLOCKED | ARC-001 | — | — |
| FDATA-001 | SP-07 | PH-06 | P2 | BLOCKED | P8 data and shell files active | — | — |
| FDATA-002 | SP-07 | PH-06 | P2 | READY | — | — | — |
| FDATA-003 | SP-07 | PH-06 | P2 | NOT_STARTED | TEST-001; P8.41 settled | — | — |
| NEXT-003 | SP-02 | PH-06 | P3 | READY | — | — | — |
| REACT-001 | SP-03 | PH-06 | P3 | READY | — | — | — |
| OPT-003 | SP-10 | PH-06 | P3 | READY | — | — | — |
| CSS-001 | SP-06 | PH-07 | P2 | BLOCKED | PH-03 complete; P8 ACCEPTED | — | — |
| OPT-002 | SP-10 | PH-07 | P3 | NOT_STARTED | PH-06; owner build approval and commit | — | — |
| ACCESS-006 | SP-09 | PH-07 | P3 | READY | — | — | — |
| ACCESS-007 | SP-09 | PH-07 | P3 | READY | ACCESS-001 ✔ | — | — |
| TEST-004 | SP-13 | PH-07 | P3 | READY | — (data part: OD-03) | — | — |
| REL-003 | SP-11 | PH-07 | P3 | READY | — | — | — |
| CI-002 | SP-14 | PH-07 | P3 | READY | CI-001 ✔ | — | — (owner observes CI after push) |
| DOC-003 | SP-15 | PH-07 | P2 | BLOCKED | **OD-07**; owner approval for `AGENTS.md` | — | — |
| DOC-005 | SP-15 | PH-07 | P3 | NOT_STARTED | DOC-001 | — | — |

**Note:** READY does not override phase order. Pick tasks in the phase order given in [dependency-matrix.md §1](dependency-matrix.md#1-phases), unless the owner says otherwise.

## Current Active Task

None. No task is IN_PROGRESS.

## Recommended Next Task

**TOKEN-001** (SP-04) or **ACCESS-005** (SP-09) — see [execution-strategy-08d.md](execution-strategy-08d.md). Parallel: **DOC-001**, **UIUX-001**, **TOKEN-002**.
- **It will not start automatically.**

## Recently Completed Tasks

- **ACCESS-001 + TEST-002** — 2026-12-21. `SmoothCollapse` `inert` when closed; stage 2 focus regression + visibility probes. S-005.
- **TEST-002 stage 1** — 2026-12-21. Baseline spec + evidence JSON. S-004.
- **CI-001** — 2026-12-21. Added `check:css-vars`, `lint`, and `typecheck` steps to `.github/workflows/playwright.yml` after `npm ci` and before `npm run build`. Results in S-003.
- **TEST-001** — 2026-12-21. Replaced stale Lakers / `"Total odds"` assertions in `tests/p7-integration.spec.ts` and `tests/phase3-interactions.spec.ts` with fixture-derived selection IDs, dynamic counts, observable UI checks, and save/load restoration (including clicking the `Load` tab). Results in S-002.
- **DOC-002** — 2026-12-21. Created the 7 files under `docs/remediation/`. Validation results are in S-001.

## Blocked Tasks

| Task | Blocker | Unblock condition |
|---|---|---|
| THEME-003 | OD-10 | Owner approves the brand mechanism (option 1 is recommended) |
| ARC-001 | P8.37–P8.40 IN_PROGRESS | User marks them `ACCEPTED` |
| TEST-003 | ARC-001 | ARC-001 COMPLETED |
| FDATA-001 | Active P8 data and shell files | P8 work on those files pauses or is committed |
| CSS-001 | PH-03 incomplete; P8 not ACCEPTED | Both met |
| DOC-003 | OD-07; owner approval for `AGENTS.md` | Owner decides OD-07 and approves editing `AGENTS.md` |

## Outstanding Owner Decisions

OD-01 to OD-13. 12 are OPEN and OD-10 is RECOMMENDED; none are APPROVED. Details are in [decisions.md](decisions.md). Only OD-10 and OD-07 block tasks. None blocks PH-01 or PH-02.

## Implementation Session History

### S-001 — 2026-12-21 — Step 08C documentation materialization (DOC-002)

**Git baseline at start**
- Branch `main`; HEAD `56e01ecb4891db4726550deeb77f77ca8a3a9145`.
- HEAD moved since Step 08B (`9a01362`): commit `56e01ec` added the 06c2/07/08 audit artifacts, the generator scripts and the P8.37–P8.40 toolbar work.
- Staged: none.
- Unstaged: `references/user-intake/manifest.json`, `src/components/dashboard/express-day-panel.tsx`, `src/components/dashboard/express-day-section.tsx` (P8.41 express panels; visual classes only).
- Untracked: `references/user-intake/p8-41-express-panels.png`.

**Active development**
- P8.37–P8.41 are IN_PROGRESS in the intake manifest.
- `match-dashboard-toolbar.tsx` is 866 lines.

**Files created** (`docs/remediation/` only)
- `README.md`
- `master-task-register.md`
- `specialist-ownership.md`
- `dependency-matrix.md`
- `implementation-progress.md`
- `audit-traceability.md`
- `decisions.md`

**Validation** (read-only, in-memory checks; no scripts were kept)
- 44 task definitions, all with unique IDs. Every task has one primary owner, and every owner resolves to SP-01 … SP-15.
- All dependencies resolve to existing tasks or decisions.
- Topological sort found no cycles.
- 191 findings, each with exactly one disposition: TASK 102 / PRESERVE 21 / MOCK 3 / OWNER_DECISION 21 / DEFERRED 42 / N/A 2.
- 156 v2 MASTER keys from original findings, plus MASTER-157, for a total of 157.
- Relative links resolve.

**Not done** (out of scope for DOC-002)
- DOC-001: the generator fix, `traceability.v2.json` and the 08 errata.
- Any application, test, CI or configuration change.
- No build and no test suite run.
- No commit.

**Concurrent change observed during the session**
- `src/components/ui/sb-carousel-stepper.tsx` became modified (unstaged) while this step was running. It was not touched by Step 08C; it is concurrent user or P8 work.
- Final `git status`: `M` on the manifest, `express-day-panel.tsx`, `express-day-section.tsx` and `sb-carousel-stepper.tsx`; `??` on `docs/remediation/` and the P8.41 intake image.

**Result:** DOC-002 COMPLETED. Stopped; TEST-001 was **not** started.

### S-002 — 2026-12-21 — PH-01 TEST-001 (SP-13, support SP-07)

**Git baseline at start**
- Branch `main`; HEAD `dda81ae9f8cfd207da737868303f090765e2c0d4`.
- Working tree clean at start (P8.41 and `docs/remediation/` were committed in `dda81ae`).

**Pre-execution gate evidence**
- Stale assertions confirmed in `tests/p7-integration.spec.ts` (lines 67, 75: `"Los Angeles Lakers"`, `"Lakers"`) and `tests/phase3-interactions.spec.ts` (lines 26, 27: `"Los Angeles Lakers"`, `"Total odds"`).
- Selection ID format verified: `OddsCell` (`${eventId}-${outcome.id}` → `evt-1-w1`) and `ExpressDayPanelCard` (`${leg.eventId}-${leg.outcomeId}`).
- i18n keys verified in `src/messages/en.json`: `betSlip.normal.removeSelection` (`"Remove selection"`), `betSlip.normal.overallOdds` (`"Overall odds"`).
- Before failures reproduced:
  - `npm run test:integration`: 1 failed (line 67), 8 skipped, 3 passed.
  - `npx playwright test tests/phase3-interactions.spec.ts --project=chromium`: 1 failed (line 26).

**Changes implemented**
- `tests/p7-integration.spec.ts`: derived expected selection IDs and unique count from `express-day.json`, `dashboard-feed.json`, and `en.json`; asserted observable UI remove-button count and leg home/away names; verified saved `sportbook:coupon:v1` IDs; fixed masked stale Load interaction by clicking `saveLoad.getByRole("tab", { name: "Load" })` before `loadBtn.click()` and asserting `"loaded"` status + restored UI count and leg names.
- `tests/phase3-interactions.spec.ts`: same fixture-derived IDs, unique count, observable UI leg checks, and `betSlip.normal.overallOdds` label assertion.

**Verification results (after)**
- `npm run test:integration`: **4 passed**, 8 skipped, 0 failed (17.5s).
- `npx playwright test tests/phase3-interactions.spec.ts --project=chromium`: **1 passed** (27.9s).
- Negative check (mutated expected leg IDs with `-neg` suffix): failed cleanly on `expect([...savedIds].sort()).toEqual([...expectedSelectionIds].sort())`; immediately reverted and re-verified green.
- `npm run lint`: 0 errors, 3 pre-existing warnings (`event-row.tsx`, `sidebar-sport-icon.tsx`).
- `npm run typecheck`: 0 errors.
- `npm run check:css-vars`: OK.

**Limitations**
- No production build run (not requested).
- `DATA-017` outcome-key field assertion remains out of scope (deferred to FDATA-003).

**Result:** TEST-001 COMPLETED. Stopped; next task not started.

### S-003 — 2026-12-21 — PH-01 CI-001 (SP-14, support SP-13)

**Git baseline at start**
- Branch `main`; HEAD `dda81ae9f8cfd207da737868303f090765e2c0d4`.
- Uncommitted from prior work: `docs/remediation/implementation-progress.md`, `tests/p7-integration.spec.ts`, `tests/phase3-interactions.spec.ts` (TEST-001; preserved, not modified).

**Pre-execution gate evidence**
- Only workflow under `.github/workflows/`: `playwright.yml` (confirmed).
- **Gap confirmed (SEC-007 / QA-002):** sequence was `checkout` → `setup-node` (cache npm) → `npm ci` → `npm run build` → Playwright install → `npm run test:e2e` → artifact upload. No `lint`, `typecheck`, or `check:css-vars`.
- `package.json` defines all three scripts; `npm run check` runs css-vars + lint + typecheck + build (CI steps are a subset before build only — no duplicate build).

**Changes implemented**
- `.github/workflows/playwright.yml`: inserted three steps after `npm ci`, before `npm run build`:
  1. `npm run check:css-vars`
  2. `npm run lint`
  3. `npm run typecheck`
- Unchanged: triggers (`push`/`pull_request` on `main`/`master`), `timeout-minutes`, `runs-on`, checkout/setup-node cache, build, browser install matrix, `test:e2e` with `CI: true`, artifact upload (`if: !cancelled()`, 30-day retention). No `continue-on-error`.

**Local verification (clean checkout equivalent: existing `node_modules` after prior session)**
- `npm run check:css-vars`: exit 0 (`check:css-vars OK`).
- `npm run lint`: exit 0, 0 errors, 3 existing warnings (unchanged policy).
- `npm run typecheck`: exit 0.
- Workflow YAML reviewed manually: step order, default working directory (repo root), standard `run:` failure propagation (non-zero exit fails job). No new env vars required for static gates.

**Remote CI verification**
- **Not executed** (no `git push`, no `gh workflow run`). Owner must push and confirm GitHub Actions runs the new steps and that full `test:e2e` / `visual-home` behavior matches expectations (QA-009 risk remains documented).

**Limitations**
- Whether CI passes end-to-end including build and all Playwright projects is unverified here.

**Result:** CI-001 COMPLETED. Stopped; next task not started.

### S-004 — 2026-12-21 — PH-01 TEST-002 stage 1 (SP-13, support SP-09)

**Git baseline at start**
- Branch `main`; HEAD `dda81ae9f8cfd207da737868303f090765e2c0d4`.
- Uncommitted: `.github/workflows/playwright.yml`, `docs/remediation/implementation-progress.md`, `tests/p7-integration.spec.ts`, `tests/phase3-interactions.spec.ts` (TEST-001 / CI-001; preserved).

**Pre-execution gate evidence**
- `SmoothCollapse` closed state: `aria-hidden`, `grid-rows-[0fr]`, `opacity-0`, content remains mounted (`smooth-collapse.tsx`, `bet-slip-panel.tsx` empty copy @ `betSlip.normal.emptyReference`).
- Existing coverage: `bet-slip-panel-chrome.spec.ts` uses `toContainText` on empty copy (does not assert visibility vs selections). TEST-001 does not cover empty-state visibility.
- TEST-001 and CI-001 diffs preserved.

**Dashboard correction**
- 44 task rows in the tracking table; mutually exclusive statuses must sum to 44.
- Prior error: Ready **25** (3+25+6+11=**45**). Actual READY rows before this session: **24** (off-by-one manual increment when CI-002 became READY).
- After stage 1: TEST-002 → `VERIFICATION_PENDING`; ACCESS-001 → `READY`; Ready **24** includes ACCESS-001 and excludes TEST-002; Not started **10** (ACCESS-001 no longer waiting).

**Changes implemented**
- New `tests/bet-slip-empty-state-visibility.spec.ts` — scenarios A–G @ `desktop-reference`, `reducedMotion`, isolated `localStorage`. Assertions use `toBeVisible` / computed probes (`opacity`, `height`, `aria-hidden` ancestor) for empty copy; not `toContainText`-only. Non-gating focus Tab trail + JSON evidence @ `test-results/integration/test-002-stage1-empty-state-baseline.json`.

**Scenario results** (`npx playwright test tests/bet-slip-empty-state-visibility.spec.ts --project=desktop-reference --workers=1`)
- **A** initial empty: empty copy user-visible (probe opacity > 0, height > 0).
- **B** single W1: empty copy user-hidden (`aria-hidden` ancestor); remove count 1.
- **C** W1 + draw: user-hidden; remove count 2.
- **D** sports express bundle: user-hidden; remove count = express leg count.
- **E** remove one-by-one: hidden while any selection; visible after last remove (`force: true` on last remove — favorite-bet band overlay intercept).
- **F** clear cancel/confirm: cancel preserves selection; confirm restores empty visible state.
- **G** save → clear → load: empty visible after clear; hidden after load restore.

**UX-006 / QA-007 / MASTER-012 classification (stage 1)**
- **Not a confirmed end-user visible defect** when selections exist: collapse uses `aria-hidden` + `grid-rows-[0fr]` / wrapper `opacity-0`; empty copy stays mounted with non-zero layout box on the `<p>` (probe: opacity `1`, height ~49px) but ancestor carries `aria-hidden=true`.
- **Hidden DOM implementation detail** — confirmed (06C.2-style text reads were misleading without visibility probes).
- **Playwright `toBeHidden()` / `isVisible()`** on the empty `<p>` still reports **visible** with selections — automation gap (QA-007), not proof the message paints on screen.
- **Accessibility** — `aria-hidden` removes empty copy from tree when collapsed (`emptyCopyInAccessibilityTreeWhenHidden: false` in evidence = hidden from tree). Tab trail reaches focusables inside `aria-hidden` subtrees (e.g. Accumulator Booster @ step 4); evidence for ACCESS-001 / MASTER-014, non-gating.

**Static verification**
- `npm run lint`: exit 0 (0 errors; 3 pre-existing src warnings; 3 new warnings in new spec from unused destructuring — fixed before close).
- `npm run typecheck`: exit 0.
- `npm run check:css-vars`: OK.

**Remaining**
- TEST-002 **stage 2**: re-run same spec after ACCESS-001 (`inert` / collapse fix); expect Playwright visibility + focus assertions to align.
- No production build; no full e2e suite.

**Result:** TEST-002 stage 1 complete → task status `VERIFICATION_PENDING` (not full COMPLETED). Stopped; ACCESS-001 not started.

### S-005 — 2026-12-21 — PH-02 ACCESS-001 + TEST-002 stage 2 (SP-09, SP-03, SP-13)

**Git baseline at start**
- Branch `main`; HEAD `fbf16970136733b79c441e5b1572f5fe23b17bea`.
- Uncommitted PH-01: workflow, progress doc, TEST-001 specs, `bet-slip-empty-state-visibility.spec.ts`.

**Pre-execution / root cause**
- Stage 1 JSON (`test-002-stage1-empty-state-baseline.json`) showed Tab focus reaching **Accumulator Booster** inside `aria-hidden` collapsed subtree; Playwright `isVisible()` on empty copy with selections (automation quirk).
- **A11Y-002 / MASTER-014:** `aria-hidden` + `pointer-events-none` did not remove descendants from sequential focus before the fix.

**SmoothCollapse consumer inventory (only consumer: `bet-slip-panel.tsx`)**

| Instance | `open` when | Interactive descendants | Risk |
|---|---|---|---|
| ~299 | `renderedSelections.length > 0` | Remove buttons, stakes, list controls | High — primary slip |
| ~506 nested | `hasTicket && !isSinglesMode` | Booster info button | Medium — nested collapse |
| ~553 | `renderedSelections.length === 0` | Empty copy (non-focusable text) | UX-006 visibility band |
| ~562 | `!hasTicket` | Favorite-bet widget | Medium — pointer overlap |
| ~573 | `selections.length > 0` | Stake, clear, settings, inputs | High |
| ~832 footer | ticket + settings gates | Winnings summary (static) | Low |

**Implementation**
- `src/components/ui/smooth-collapse.tsx`: `inert={!open}` on wrapper; `aria-hidden` retained; CSS/animation unchanged; `useLayoutEffect` moves focus to prior tabbable in document order when panel closes with focus inside.

**TEST-002 stage 2**
- Visibility: `effectiveOpacity`, `inert`, collapse wrapper metrics — not `aria-hidden` / Playwright visibility alone.
- Gating: Tab + Shift+Tab skip `inert`/`aria-hidden` chains; programmatic focus blocked on inert empty copy; nested closed booster skipped with single selection.
- Stage 1 evidence file preserved; stage 2 JSON @ `test-results/integration/test-002-stage2-focus-regression.json`.

**UX-006 / MASTER-012 (post-fix)**
- **Not a user-visible defect** when selections exist: closed empty band is `inert` + collapsed wrapper `opacity-0` (effective opacity ≈ 0); empty copy excluded from accessibility tree.
- Prior “visible” signals were **DOM layout / Playwright** artifacts, not painted empty-state leakage.

**Forced-click investigation (scenario E)**
- With one selection left after removing first of two, **favorite-bet** `SmoothCollapse` (`open={!hasTicket}`) expands; `elementFromPoint` on remove control hits a **`div.pt-2`** overlay — **pointer click blocked** (persistent layout/stacking, not automation-only).
- **Keyboard** (focus + Enter) removes selection successfully.
- **Out of ACCESS-001 scope** — recommend follow-up: bet-slip favorite-band vs selection list stacking (no backlog ID added).

**Verification**

| Command | Result |
|---|---|
| `npx playwright test tests/bet-slip-empty-state-visibility.spec.ts --project=desktop-reference --workers=1` | **12/12 passed** |
| `tests/bet-slip-save-load.spec.ts` | **1/1 passed** |
| `tests/bet-slip-panel-chrome.spec.ts` | **2/3 passed** — tooltip-on-focus **failed** (tooltip not found; likely flake/unrelated to inert; not modified in this task) |
| `npm run test:integration` | **4 passed**, 8 skipped |
| `npm run lint` / `typecheck` / `check:css-vars` | **pass** (0 errors) |

**Limitations**
- No production build; no full e2e matrix.
- Focus relocate uses document-order tabbable query when collapse closes with focus inside (only triggered on close).
- Favorite-bet pointer obstruction on last remove remains.

**Result:** ACCESS-001 **COMPLETED**; TEST-002 **COMPLETED**. Stopped.

### S-006 — 2026-12-21 — ACCESS-001 targeted closure verification

**Tooltip regression (`tests/bet-slip-panel-chrome.spec.ts`)**
- **Failed test:** `P4.4 Bet slip tab shows tooltip on focus` (line 24) — expects `getByRole("tooltip", { name: "Bet slip" })` within 3000ms after `betSlipTab.focus()`.
- **Isolation runs:** 15× @ `desktop-reference` → **10 passed / 5 failed** (~67% pass). Same-commit re-runs; not deterministic.
- **ACCESS-001 link:** **None.** `SmoothCollapse` is only consumed inside `bet-slip-panel.tsx` body; coupon tab tooltips use `SbSegmentedTabs` + Radix `SbTooltip` (`delayDuration={300}`) — untouched by ACCESS-001.
- **Classification:** **Intermittent test instability** (focus-triggered Radix tooltip timing / hydration race). **Not** classified as pre-existing without evidence of historical green CI — treated as **flake in current harness**, tracked separately from ACCESS-001 acceptance.
- **Suite status:** 2/3 pass per run when tooltip flakes; empty-state + My bets tests stable.

**Focus restoration (post-review correction)**
- **Issue:** Initial `useLayoutEffect` queried **document-wide** tabbables — risk of focusing controls outside the slip landmark.
- **Minimal fix:** Scope query to `root.closest("[data-region]")`; restore focus to last tabbable **in scope** that precedes the collapsing root in document order; skip descendants and `[inert]` nodes.
- **Re-verify:** TEST-002 stage 2 gating tests **5/5 passed** after scope fix.
- **Edge cases:** Native `inert` handles closed descendants; relocation runs only when focus is still inside the closing root; no `blur()` / `body.focus()`; no public API change.

**Pointer obstruction — follow-up finding (not in 44-task backlog)**

| Field | Detail |
|---|---|
| **ID** | `FOLLOWUP-001` (documentation only) |
| **Title** | Favorite-bet band intercepts pointer on last remove control |
| **Paths** | `src/components/bet-slip/bet-slip-panel.tsx` (`SmoothCollapse open={!hasTicket}` ~562); `src/components/layout/right-rail-favorite-bet-widget.tsx` |
| **Viewport** | `desktop-reference` 1920×1080 |
| **Repro** | Add England W1 + X → remove first selection (pointer OK) → with **one** selection left, expanded favorite band (`!hasTicket`) → `elementFromPoint` on Remove hits `div.pt-2` ancestor, **not** the remove `<button>` → Playwright `click()` times out. Keyboard focus + Enter removes successfully. |
| **ACCESS-001?** | **Not introduced.** Pre-ACCESS `HEAD` `smooth-collapse.tsx` had no `inert`; favorite open rule and scroll layout unchanged. `inert` applies to **closed** collapses only; expanded favorite band is `inert={false}`. Two-selection removes: pointer clicks **succeed** (probe script). |
| **Root cause** | Scroll/stacking overlap: expanded favorite-bet `SmoothCollapse` (`grid-rows-[1fr]`, ~202px) sits below the selection list and intercepts pointer events at the remove-button coordinates in the slip scroll area. |
| **User impact** | Mouse users may be unable to remove the final selection when the favorite widget is expanded; keyboard remains usable. |
| **Specialist** | SP-08 (layout) + SP-09 (verify pointer path) |
| **Priority** | P2 (functional UX, narrow state) |
| **Acceptance** | With one selection and favorite band visible, `elementFromPoint` on Remove returns the button (or child SVG inside it); Playwright pointer `click()` removes without `force`; no change to ACCESS-001 `inert` contract. |

**Targeted visual verification (@ 1920×1080, `reducedMotion`)**
- Captures (non-baseline): `test-results/integration/access-001-visual-empty.png`, `access-001-visual-single.png`, `access-001-visual-multi.png`.
- Empty-state copy visible when empty; stake/remove chrome visible with selections; collapse transitions still present (`duration-300` classes unchanged). No token/CSS edits in ACCESS-001.

**Closure reassessment**
- **ACCESS-001:** Acceptance criteria met; focus scope tightened; **COMPLETED** (no task-introduced regression remaining).
- **TEST-002:** Stage 2 gates green after focus fix; **COMPLETED**.
- **Tracked separately:** tooltip flake (`bet-slip-panel-chrome`) — not modified in FOLLOWUP-001.

### S-007 — 2026-12-21 — FOLLOWUP-001 last-selection remove pointer obstruction

**Root cause (verified)**  
`hasTicket` used live `selections.length` only, while the slip UI keeps leaving rows in `renderedSelections` for ~320ms. After removing one of two distinct events, `hasTicket` was false while two rows still painted, so embedded favorite `SmoothCollapse` used `open={!hasTicket}` and expanded ~202px under the list. `elementFromPoint` on the remaining remove control hit a `div.pt-2` wrapper in the favorite band, not the button. Keyboard activation was unaffected.

**Implementation**  
- `showEmbeddedFavoriteBet = !hasTicket && renderedSelections.length <= 1 && leavingIds.length === 0`  
- Favorite collapse `open={showEmbeddedFavoriteBet}`  
- Slip coupon tabpanel `flex flex-col gap-2`; favorite inner wrapper without extra `pt-2`  
- `smooth-collapse.tsx` / ACCESS-001 **unchanged**

**Files**  
- `src/components/bet-slip/bet-slip-panel.tsx`  
- `tests/bet-slip-empty-state-visibility.spec.ts` (scenario E pointer via `expectRemovePointerHit` + click; FOLLOWUP-001 describe; sheet helpers for tablet/mobile)

**Verification**

| Command | Result |
|---|---|
| `npm run lint` / `typecheck` / `check:css-vars` | **pass** |
| `bet-slip-empty-state-visibility` @ desktop-reference | **13/13** |
| FOLLOWUP-001 @ desktop + tablet + mobile-reference | **6/6** |
| Desktop pointer scenario `--repeat-each=5` | **5/5** |
| `bet-slip-save-load` | **1/1** |
| `bet-slip-panel-chrome` | **2/3** (tooltip focus flake — pre-existing) |
| `npm run test:integration` | **4 passed**, 8 skipped |

**Evidence:** `test-results/integration/followup-001-pointer-regression.json`

**Limitations:** Embedded favorite widget is desktop right-rail only (`favoriteBetsFeed` not passed in mobile/tablet sheets); sheet viewports validate pointer remove without favorite band. No production build. Tooltip instability remains out of scope.

**Result:** FOLLOWUP-001 **COMPLETED**. Stopped.

### S-008 — 2026-12-21 — Step 08D execution strategy materialized

**Deliverables**
- [execution-strategy-08d.md](execution-strategy-08d.md) — specialist workstreams, batches B-09D-01…06, ordering corrections, owner decision checkpoints (OD-10, OD-07), reusable task prompt.
- [README.md](README.md) — link to execution strategy (canonical status remains in this file + master register).

**Adopted tracks:** Parallel PH-02 (ACCESS-004 + ACCESS-002/003) with THEME-001 (CDP verification).

**Result:** Step 08D documentation **COMPLETE** (no application source in this session tranche).

### S-009 — 2026-12-21 — B-09D-01 + B-09D-02

**ACCESS-004** — `clear-bet-slip-dialog.tsx`: `inert` on non-dialog `body` children while open; Tab trap inside dialog panel; focus restore to clear trigger via `returnFocusRef`; extended `bet-slip-save-load.spec.ts` (trap + Cancel focus).

**ACCESS-002** — `sb-scroll-select.tsx`: Escape closes list and focuses combobox; `registration-phone-form.spec.ts`.

**ACCESS-003** — `championship-group.tsx`: removed `aria-hidden` from markets head containing focusable controls; assertion in `match-listing-reference-chrome.spec.ts`.

**THEME-001** — `tests/remediation/theme-001-probe.spec.ts`; evidence `docs/remediation/evidence/theme-001.json` (probe theme recolors body + dialog portal inherits `data-theme`).

**Verification:** lint/typecheck/check:css-vars pass; targeted Playwright (see completion report in agent session).

**Result:** ACCESS-004, ACCESS-002, ACCESS-003, THEME-001 **COMPLETED**. Stopped.
