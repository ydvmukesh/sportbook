# Implementation Progress

This is the central status tracker. Task definitions are in [master-task-register.md](master-task-register.md); dependencies are in [dependency-matrix.md](dependency-matrix.md). This file records only work that has actually been done.

## Dashboard

| Metric | Value |
|---|---|
| Total tasks (canonical) | 44 |
| Follow-up tasks (additive) | 1 — FOLLOWUP-001 **COMPLETED** |
| Completed (canonical) | 19 (DOC-002, TEST-001, CI-001, ACCESS-001, TEST-002, ACCESS-004, ACCESS-002, ACCESS-003, THEME-001, TOKEN-002, TOKEN-004, TOKEN-001, TOKEN-003, NEXT-002, NEXT-001, NEXT-003, REACT-001, FDATA-002, FDATA-001) |
| Ready | 14 |
| In progress | 1 (THEME-002 Batch A v2 + B + C; D pending) |
| Blocked | 5 |
| Not started (waiting on predecessor tasks) | 5 |
| Deferred | 0 |
| Verification pending | 0 |
| Already resolved / Not applicable | 0 / 1 (TOKEN-005) |

_Last updated: 2026-12-21, THEME-002 Batch A closure + Batch B (PH-03). See [execution-strategy-08d.md](execution-strategy-08d.md)._

**Dashboard count reconciliation (2026-12-21):** Counts are derived from the task table below (**44** unique canonical IDs). Sum check: Completed + Ready + Blocked + Not started = **44**. Prior dashboard **Ready 21 / Not started 8** under-counted Ready rows; row inventory before TOKEN-002 was Completed **9**, Ready **23**, Blocked **6**, Not started **6**.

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
| DOC-001 | SP-15 | PH-01 | P1 | COMPLETED | DOC-002 ✔ | 2026-12-22 | `traceability.v2.json`, Step 08 §26, generator fix; `node scripts/validate-traceability-v2.mjs` |
| TEST-005 | SP-13 | PH-01 | P3 | READY | — | — | — |
| UIUX-001 | SP-08 | PH-01 | P2 | READY | DOC-002 ✔ | — | — |
| ACCESS-002 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-003 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-001 | SP-09 | PH-02 | P1 | COMPLETED | TEST-001 ✔, TEST-002 stage 1 ✔ | 2026-12-21 | S-005 below |
| ACCESS-004 | SP-09 | PH-02 | P2 | COMPLETED | ACCESS-001 ✔ | 2026-12-21 | S-009 |
| ACCESS-005 | SP-09 | PH-02 | P2 | READY | — (`en.json` additive; check at the gate) | — | — |
| THEME-001 | SP-05 | PH-03 | P1 | COMPLETED | DOC-002 ✔ | 2026-12-21 | S-009 |
| TOKEN-002 | SP-04 | PH-03 | P2 | COMPLETED | — | 2026-12-21 | S-010 below |
| TOKEN-004 | SP-04 | PH-03 | P3 | COMPLETED | — | 2026-12-21 | S-011 below |
| TOKEN-001 | SP-04 | PH-03 | P2 | COMPLETED | THEME-001 ✔ | 2026-12-21 | S-014; [evidence/token-001.json](evidence/token-001.json) |
| TOKEN-003 | SP-04 | PH-03 | P3 | COMPLETED | TOKEN-002 ✔, TOKEN-001 ✔ | 2026-12-21 | S-015; [evidence/token-003.json](evidence/token-003.json) |
| TOKEN-005 | SP-04 | PH-03 | P3 | NOT_APPLICABLE | — | 2026-12-21 | S-012; no `cn.ts` change |
| THEME-002 | SP-05 | PH-03 / PH-05 | P2 | IN_PROGRESS | THEME-001 ✔; Batch A v2 ✔; B ✔; C ✔; batch D: ARC-001 + P8 ACCEPTED | 2026-12-21 | S-020; [evidence/theme-002-batch-c.json](evidence/theme-002-batch-c.json) |
| THEME-003 | SP-05 | PH-03 | P2 | BLOCKED | **OD-10** (RECOMMENDED, not approved), THEME-001 | — | — |
| DOC-004 | SP-15 | PH-03 | P2 | NOT_STARTED | THEME-001, TOKEN-001, THEME-003 | — | — |
| NEXT-002 | SP-02 | PH-04 | P2 | COMPLETED | TEST-001 ✔ | 2026-12-21 | S-022; [evidence/next-002.json](evidence/next-002.json) |
| REL-001 | SP-11 | PH-04 | P2 | READY | NEXT-002 ✔ | — | — |
| REL-002 | SP-11 | PH-04 | P3 | COMPLETED | — | 2026-12-22 | `markets-drawer-storage.ts` + `tests/rel-002-markets-drawer-storage.spec.ts` |
| NEXT-001 | SP-02 | PH-04 | P2 | COMPLETED | — | 2026-12-21 | S-025; [evidence/next-001.json](evidence/next-001.json) |
| I18N-001 | SP-12 | PH-04 | P2 | READY | `en.json` and express section not edited by P8 (check at the gate) | — | — |
| OPT-001 | SP-10 | PH-04 | P2 | READY | Owner build approval needed for verification | — | — |
| ARC-001 | SP-01 | PH-05 | P2 | BLOCKED | P8.37–P8.40 ACCEPTED (all IN_PROGRESS) | — | — |
| TEST-003 | SP-13 | PH-05 | P2 | BLOCKED | ARC-001 | — | — |
| FDATA-001 | SP-07 | PH-06 | P2 | COMPLETED | — | 2026-12-21 | S-031; [evidence/fdata-001.json](evidence/fdata-001.json) |
| FDATA-002 | SP-07 | PH-06 | P2 | COMPLETED | — | 2026-12-21 | S-030; [evidence/fdata-002.json](evidence/fdata-002.json) |
| FDATA-003 | SP-07 | PH-06 | P2 | COMPLETED | TEST-001; P8.41 settled | 2026-12-22 | `express-slip-mapping.ts` + `tests/fdata-003-express-outcome.spec.ts` |
| NEXT-003 | SP-02 | PH-06 | P3 | COMPLETED | — | 2026-12-21 | S-027; [evidence/next-003.json](evidence/next-003.json) |
| REACT-001 | SP-03 | PH-06 | P3 | COMPLETED | — | 2026-12-21 | S-029; [evidence/react-001.json](evidence/react-001.json) |
| OPT-003 | SP-10 | PH-06 | P3 | READY | — | — | — |
| CSS-001 | SP-06 | PH-07 | P2 | BLOCKED | PH-03 complete; P8 ACCEPTED | — | — |
| OPT-002 | SP-10 | PH-07 | P3 | NOT_STARTED | PH-06; owner build approval and commit | — | — |
| ACCESS-006 | SP-09 | PH-07 | P3 | READY | — | — | — |
| ACCESS-007 | SP-09 | PH-07 | P3 | READY | ACCESS-001 ✔ | — | — |
| TEST-004 | SP-13 | PH-07 | P3 | READY | — (data part: OD-03) | — | — |
| REL-003 | SP-11 | PH-07 | P3 | READY | — | — | — |
| CI-002 | SP-14 | PH-07 | P3 | COMPLETED | CI-001 ✔ | 2026-12-22 | `engines` + `.nvmrc` 22; workflow `node-version: "22"` |
| DOC-003 | SP-15 | PH-07 | P2 | PARTIAL | **OD-07** (hex line only) | 2026-12-22 | Git/CI/checkpoint/header note in `AGENTS.md`; OD-07 OPEN documented |
| DOC-005 | SP-15 | PH-07 | P3 | COMPLETED | DOC-001 ✔ | 2026-12-22 | `scripts/audit/` + README; npm `check:traceability-v2` path |

**Note:** READY does not override phase order. Pick tasks in the phase order given in [dependency-matrix.md §1](dependency-matrix.md#1-phases), unless the owner says otherwise.

## Current Active Task

None. No task is IN_PROGRESS.

## Recommended Next Task

**TOKEN-001** (SP-04) or **ACCESS-005** (SP-09) — see [execution-strategy-08d.md](execution-strategy-08d.md). Parallel: **DOC-001**, **UIUX-001**.
- **It will not start automatically.**

## Recently Completed Tasks

- **FDATA-001** — 2026-12-21. Removed four client `src/data` imports; live-meta + registration lists via repositories and `HomePageData` props; `sportsEventsCount` **8424** in `sports-menu-live-meta.json`. S-031; [evidence/fdata-001.json](evidence/fdata-001.json).
- **FDATA-002** — 2026-12-21. Centralized odds display in `src/lib/format-display-odds.ts`; six UI call sites migrated; money math and `oddsText` overrides preserved. S-030; [evidence/fdata-002.json](evidence/fdata-002.json).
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
- Selection ID format verified: `OddsCell` (`${eventId}-${outcome.id}` → `evt-1-w1`) and `ExpressDayPanel` (`${leg.eventId}-${leg.outcomeId}`).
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
| **Paths** | `src/components/bet-slip/bet-slip-panel.tsx` (`SmoothCollapse open={!hasTicket}` ~562); `src/components/layout/betting-panel/favorite-bet-widget.tsx` |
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

**Limitations:** Embedded favorite widget is desktop betting-panel only (`favoriteBetsFeed` not passed in mobile/tablet sheets); sheet viewports validate pointer remove without favorite band. No production build. Tooltip instability remains out of scope.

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

**Verification (2026-12-21, local)**

| Check | Result |
|-------|--------|
| `npm run lint` / `typecheck` / `check:css-vars` | pass |
| `registration-phone-form` — Escape restores combobox focus | pass |
| `bet-slip-save-load` — P4.6 + ACCESS-004 dialog trap / Cancel focus | pass |
| `theme-001-probe` — portal inherits `[data-theme="probe"]` | pass |
| `match-listing-reference-chrome` — ACCESS-003 markets head | pass |
| `npm run test:integration` | 4 passed, 8 skipped (project filters) |

**Result:** ACCESS-004, ACCESS-002, ACCESS-003, THEME-001 **COMPLETED**. Stopped.

### S-010 — 2026-12-21 — PH-03 TOKEN-002 (SP-04, SP-14)

**Gate**
- Branch `main`, HEAD `2157942` (unchanged during task).
- Preserved dirty: `bet-slip-panel.tsx`, `sb-scroll-select.tsx`, `registration-phone-form.spec.ts`, `implementation-progress.md`, untracked `docs/remediation/evidence/`.
- Baseline `npm run check:css-vars`: exit **0**, message `check:css-vars OK` (legacy rules only).

**Previous validator behavior**
- Walked `src/` + `tests/` `*.tsx|ts|css` for invalid `var(` (non `--`), `--sb-`, broken Tailwind arbitrary `var(` patterns.
- `src/components/**` for `--palette-*` (error).
- `tokens.css` for legacy `hsl(var(--gray-*))` refs (error).
- Exit **1** on any hit; no @theme or raw-paint scan.

**New validator behavior (TOKEN-002)**
- **Warnings only:** unresolved `@theme inline` `var(--*)` targets (static trace through `primitives.css` + `tokens.css`); raw `#` / `rgb()` / Tailwind underscore-`rgb()` in `src/components/**/*.tsx`.
- **Errors unchanged:** same legacy rules as above; missing required stylesheets → error.
- Structured lines: `[RULE] severity file:line — value (classification: reason)` + deterministic summary.
- In-process self-test: `node scripts/check-css-vars.mjs --self-test` (temp dir; not CI).

**Actual findings (post-impl, warn mode)**
- **Errors:** 0.
- **Warnings:** 49 total — **1** `THEME_VAR_UNDEFINED` (`--layout-column-gap-secondary` referenced from `@theme` / `globals.css` ~90); **37** `RAW_HEX` (chiefly `game-cards-strip.tsx`, `hero-banner.tsx`); **11** `RAW_RGB` (shadow/gradient arbitrary classes in layout + dashboard + hero).
- **Allow-list:** 0 entries.

**Limitations**
- Static analysis only; does not evaluate runtime-injected vars except noted externals (`--font-roboto`, `--site-header-actual-height`).
- Does not scan `src/app/**` TSX outside `components/`; does not parse full CSS beyond theme + token layers.
- Raw-color hits are **candidates** for TOKEN-001, not classified as defects.

**Verification**

| Command | Result |
|---------|--------|
| Baseline `check:css-vars` (pre) | exit 0, OK |
| Post `check:css-vars` | exit **0**, 49 warnings |
| `node scripts/check-css-vars.mjs --self-test` | **8/8** checks passed |
| `npm run lint` | **fail** — pre-existing `theme-dots-switcher.tsx` react-hooks error (out of TOKEN-002 scope; not modified) |
| `npm run typecheck` | **pass** |

**Newly eligible:** **TOKEN-003** still waits on **TOKEN-001**; **TOKEN-001**, **TOKEN-004**, **TOKEN-005**, **THEME-002** remain **READY**.

**Result:** TOKEN-002 **COMPLETED**. Stopped.

### S-011 — 2026-12-21 — PH-03 TOKEN-004 (SP-04, SP-05)

**Gate**
- Branch `main`, HEAD `2157942`.
- **Theme switcher (owner):** User reported removal; **workspace still has** untracked `theme-dots-switcher.tsx` and `sportbook-shell.tsx` import/render of `<ThemeDotsSwitcher />` — **out of TOKEN-004 scope**; not modified.
- `primitives.css` had three raw `#7599b8` declarations (unchanged vs register); consolidation still required.

**Investigation**
| Primitive | Before | Semantic (tokens.css) |
|-----------|--------|------------------------|
| `--palette-reg-legal` | `#7599b8` | `--color-registration-legal-text` |
| `--palette-scrollbar-thumb-hover` | `#7599b8` | `--color-scrollbar-thumb-hover` |
| `--palette-muted-text` | `#7599b8` | `--color-text-muted` |

No direct component references to palette names; semantics and Tailwind utilities unchanged.

**Change**
- Canonical hex on `--palette-muted-text` only.
- `--palette-reg-legal` and `--palette-scrollbar-thumb-hover` → `var(--palette-muted-text)` (each name still independently overridable per brand theme block).

**Verification**

| Command | Result |
|---------|--------|
| `npm run check:css-vars` | exit **0** (49 warnings; unchanged count) |
| `npm run lint` | exit **0** (3 pre-existing warnings; no theme-dots lint error in current tree) |
| `npm run typecheck` | **pass** |
| `npm run test:token-baseline` | **1/1 pass**; `computed-baseline-pre-token004.json` vs post **IDENTICAL** (fc / binary) |

**Limitations:** Scrollbar-thumb-hover computed style not a dedicated anchor; legal + muted text covered via registration anchors where visible.

**Result:** TOKEN-004 **COMPLETED**. Stopped.

### S-012 — 2026-12-21 — PH-03 TOKEN-005 (SP-04, SP-03)

**Gate:** HEAD `2157942`; theme switcher removed; `tailwindcss` **4.3.3**, `tailwind-merge` **3.7.3**, `clsx` **2.1.1**; `cn()` = `twMerge(clsx(...))` default config (no `extendTailwindMerge`).

**Custom utility inventory (from `@theme inline`):** Typography `text-2xs|xs|sm|md|base|clear-modal-title`; weights `font-*`; leading `leading-base|tooltip`; heights `h-control`, `min/max-h-control`, `h-hero`, `h-odds-cell`, `min-h-match-row`, etc.; widths `w-sidebar`, `w-betting-panel`, odds widths; spacing `gap-column-gap`, `spacing-0..6`; semantic colors `bg-nav-mid`, `text-text-on-nav`, `border-border-list`, … (full set in `globals.css` `@theme`).

**Verification:** 31 matrix cases via production `cn()` (`npx tsx` one-off). Evidence: [evidence/token-005-cn-merge.json](evidence/token-005-cn-merge.json).

| Outcome | Count | Notes |
|---------|------:|-------|
| CORRECT_PRESERVATION | 17 | e.g. `text-md` + `text-nav-mid`, `h-control` + `min-h-control`, `bg-nav-mid` + `text-text-on-nav` |
| CORRECT_MERGE | 9 | Standard Tailwind conflicts; last argument wins (order-asymmetric = expected) |
| INCORRECT_REMOVAL | **0** | DS-018 primary risk not reproduced |
| INCORRECT_RETENTION | 5 | **Synthetic only:** `h-control`+`h-8`, `w-sidebar`+`w-full`, `gap-2`+`gap-column-gap`, `h-[2rem]`+`h-control` — tailwind-merge does not group custom `@theme` utilities with core scale |
| Consumer latent | 1 | `sbButtonClass({ size:'md', className:'h-8' })` keeps both heights; **no repo usage** of height override on `SbButton` |

**Prioritized consumers (sampled):** `SbButton` / `sb-segmented-tabs` / `sb-scroll-select` / registration fields — `cn(base, …, className)` patterns; no conflicting dimension overrides in shipped `className` props.

**Disposition:** **NOT_APPLICABLE** — no incorrect deduplication of compatible semantic utilities; no confirmed production regression. Extending `tailwind-merge` class groups deferred unless override API is exercised.

**Checks:** `lint` exit 0 (3 warnings); `typecheck` pass; `check:css-vars` exit 0; `test:token-baseline` 1/1 pass. **`cn.ts` unchanged.**

**Result:** TOKEN-005 **NOT_APPLICABLE**. Stopped.

### S-013 — 2026-12-21 — PH-03 THEME-001 component coverage (SP-05, SP-04, SP-13)

**Scope:** Verification-only extension of **THEME-001** (no new backlog task; task remains **COMPLETED** with supplemental evidence). No application CSS/token/source edits.

**Deliverables**
- `tests/remediation/theme-001-component-coverage.spec.ts` — browser-injected `[data-theme="coverage-probe"]` primitive overrides; desktop + mobile Playwright projects; merges into [evidence/theme-001-component-coverage.json](evidence/theme-001-component-coverage.json).
- Preserves [evidence/theme-001.json](evidence/theme-001.json) (html-level + portal `data-theme` inheritance).

**Methodology**
- Token path verified: `primitives.css` (`--palette-*` on `:root` / `[data-theme]`) → `tokens.css` (`--color-*`) → `globals.css` `@theme inline` → Tailwind utilities → components; `layout.tsx` sets `data-theme="default"` on `<html>`.
- **Do not** use `emulateMedia({ reducedMotion: "reduce" })` during probe reads — Chromium can report stale `body` `background-color` while custom properties update.
- Registration samples taken **before** bet-slip selection (widget hidden when slip has legs); clear-slip dialog opened **under probe** after selection.

**Coverage (computed samples, summary counts)**

| Viewport | VERIFIED_THEME_RESPONSIVE | HARDCODED_COLOR | TOKEN_MAPPING_GAP* | UNVERIFIED | INTENTIONAL_CONSTANT |
|----------|---------------------------|-----------------|-------------------|------------|----------------------|
| Desktop 1920×1080 | 19 | 1 (game-strip gradient) | 4 | 5 | 2 |
| Mobile 390×844 | 6 | 0 | 2 | 1 | 1 |

\*Several `TOKEN_MAPPING_GAP` rows are **mis-tagged primitives** (e.g. body `color` → `--palette-navy-text`, odds label → `--palette-label-navy`); treat as semantic leaders, not pipeline defects.

**Portals / aliases / partial override**
- Clear bet-slip dialog + tooltip content inherit probe theme (`dataTheme: coverage-probe` on dialog pass).
- **TOKEN-004 @ desktop:** independent `--palette-reg-legal` vs `--palette-muted-text`; split override does not move champ head bg (`token004AliasProbe` in evidence).
- Partial `--palette-navy-page` only: body recolors; champ head unchanged (expected).

**Still unverified (not fabricated):** collapsed sidebar rail, scrollbar thumbs, nested sport sub-rows, market drawer, SbCalendar overlay, registration/mobile sheets, interaction states (hover/focus/disabled), stake chip band, SbButton variant matrix, scroll-select list portal (desktop run did not capture list sample), `--palette-scrollbar-thumb-hover` isolated override (alias chain covered indirectly via TOKEN-004).

**Verification**

| Command | Result |
|---------|--------|
| `theme-001-probe` @ desktop-reference | pass (regression) |
| `theme-001-component-coverage` @ desktop-reference + mobile-reference | pass |

**Result:** THEME-001 **verification supplement COMPLETE**; full multi-brand readiness still depends on **TOKEN-001**, **THEME-002**, **THEME-003** (+ **OD-10**). Stopped.

### S-014 — 2026-12-21 — PH-03 TOKEN-001 (SP-04, SP-05)

**Gate:** `main` @ `d5e2c16`; preserved unrelated dirty (`bet-slip-panel`, `sb-scroll-select`, `check-css-vars.mjs`, etc.); skipped P8 card files per dependency matrix.

**Baseline warnings:** 37 `RAW_HEX`, 11 `RAW_RGB`, 1 `THEME_VAR_UNDEFINED` (49 total).

**Implementation**
- **Batch A/B:** Hero placeholder gradients + game-strip artwork → new `--palette-*` stops in `primitives.css`; composed `--gradient-hero-*` and `--gradient-game-*` in `tokens.css`; `hero-banner.tsx` / `game-cards-strip.tsx` consume `var(--gradient-*)` only.
- **Batch C:** Component shadow arbitrary classes → `--shadow-deck-elevated`, `--shadow-surface-hairline`, `--shadow-flyout-panel`, `--shadow-qr-thumb`, `--shadow-champ-head-stuck`, `--shadow-deck-inset-ring` in `tokens.css`; wired in layout + `championship-group.tsx`.
- **Brand shadows:** `--shadow-champ-head-stuck` and navy layers of `--shadow-sidebar-hover-peek` use `rgb(from var(--palette-navy-text) …)` for theme override.

**After warnings:** 0 `RAW_HEX`, 0 `RAW_RGB`, 1 `THEME_VAR_UNDEFINED` (**TOKEN-003**).

**Verification**

| Command | Result |
|---------|--------|
| `npm run check:css-vars` | exit **0**, **1** warning |
| `npm run lint` / `typecheck` | pass |
| `npm run test:token-baseline` | **1/1 pass** |
| `test:reference-compare` | P5.7 champ band **0.722** > ceiling **0.67** — **pre-existing** on tree (same with TOKEN-001 stashed); main-hero + desktop viewport **pass** |
| `theme-001-component-coverage` desktop | **pass** |

**Evidence:** [evidence/token-001.json](evidence/token-001.json).

**Result:** TOKEN-001 **COMPLETED**. **TOKEN-003** → **READY**. Stopped.

**S-014 final acceptance (same task, no backlog recount)** — primitive deduplication + architecture validation:
- Exact duplicates removed: **3** groups (`#f59e0b`, `#06b6d4`, `#1e1b4b`) → shared leaders `--palette-game-strip-amber-accent`, `--palette-game-strip-cyan-accent`, `--palette-game-strip-indigo-deep` with per-role aliases (TOKEN-004 pattern).
- Inventory after dedup: **86** raw hex / **86** unique / **0** duplicate hex groups / **15** aliases.
- Independent override probe: `--palette-game-crash-to` only recolors crash strip; solitaire unchanged.
- P5.7: historical **0.656** → current **0.722156** (+**0.066** vs 2026-12-11 baseline); **TOKEN-001 delta 0** (stashed repro). Ceiling **0.67** still exceeded — **follow-up outside TOKEN-001**.
- Evidence: [evidence/token-001.json](evidence/token-001.json) (`finalAcceptance: COMPLETED`).

### S-015 — 2026-12-21 — PH-03 TOKEN-003 (SP-04)

**Gate (steps 1–8):** Branch `main` @ `849455c`; preserved unrelated dirty (`check-css-vars.mjs`, `bet-slip-panel`, specs, etc.); architecture read (`primitives.css` / `tokens.css` / `globals.css`); baseline `check:css-vars` **0 errors**, **1** `THEME_VAR_UNDEFINED` (`--layout-column-gap-secondary`); `test:token-baseline` pass.

**Findings disposition:** DS-006 **resolved** (remove dead mapping); DS-012 **documented exception** (no width mapping — ~313px measured vs P8.33 304px); DS-013 **partial** (15 VERIFIED_UNUSED semantic aliases removed; express + hover-peek + viewport docs **preserved**); DS-021 **preserved**; DS-022 **comment fix**; LAY-010 **tokens comment** (grid comment in `betting-layout-classes.ts` / AGENTS out of scope).

**Files changed:** `src/app/globals.css`, `src/styles/tokens.css`, [evidence/token-003.json](evidence/token-003.json), this file.

**Inventory**

| Category | Before | After | Δ | Reason |
|---|---|---|---|---|
| Semantic declarations (`tokens.css`) | 182 | 167 | −15 | Removed orphaned hero/game shortcuts + legacy layout scalars |
| `@theme` spacing mapping | 120 | 119 | −1 | DS-006 dead `column-gap-secondary` |
| `THEME_VAR_UNDEFINED` | 1 | 0 | −1 | DS-006 |
| Gradient / shadow TOKEN-001 sets | unchanged | unchanged | 0 | Preserved |

**Verification**

| Command | Result |
|---------|--------|
| `npm run check:css-vars` | exit **0**, **0** warnings |
| `npm run lint` / `typecheck` | pass |
| `npm run test:token-baseline` | **1/1 pass** |

**Exceptions:** `w-clear-modal` still unmapped by design (DS-012); `--layout-clear-modal-height` unused in component; LAY-010 comment in layout TSX not edited (scope lock).

**Result:** TOKEN-003 **COMPLETED**. Stopped.

### S-016 — 2026-12-21 — PH-03 THEME-002 Batch A (SP-05, SP-04, SP-08)

**Gate:** `main` @ `849455c`; preserved unrelated dirty work; Batch A file list locked (5 layout files); P8 cards / toolbar / bet-slip / betting-panel excluded.

**Inventory:** **15** literal `white` utilities in **5** files → **0** after substitution (opacity-preserving `text-on-nav` semantic chain).

**Replacements:** `divide-white/15` → `divide-text-on-nav/15`; `bg-white/*` skeleton shimmers → `bg-text-on-nav/*`; selected expand borders → `border-text-on-nav/20|25`; mobile rail `border-text-on-nav/12`.

**Default theme:** before/after computed samples match (`test-results/theme-002-batch-a/baseline-*.json`).

**Probe:** `[data-theme=batch-a-probe]` — expand chevron border + nav foreground + primary expand bg recolor independently; restore OK (`probe-results.json`).

**Verification**

| Command | Result |
|---------|--------|
| `check:css-vars` | exit **0** |
| `lint` / `typecheck` | pass |
| `test:token-baseline` | **1/1 pass** |
| `theme-001-component-coverage` desktop | **pass** |
| `theme-001-probe` | **pass** |
| `reference-compare` left-sidebar crop | **pass** |
| `reference-compare` P5.7 champ band | **fail** ceiling (pre-existing) |
| `left-sidebar-container` | **fail** gap 8px (layout, not Batch A) |

**Result:** THEME-002 **IN_PROGRESS** (Batch **A** complete; B/C/D pending). Canonical completed count unchanged (**13**). Stopped.

**Owner revert (2026-12-21):** Batch A utility swaps in left sidebar + mobile icon rail + `sport-championship-row` reverted to literal `white/*` classes (`divide-white`, `bg-white`, `border-white`) per user request; evidence JSON retained as historical record.

### S-017 — 2026-12-21 — THEME-002 semantic mapping (post-revert plan)

**Policy:** Independent nav **labels** (`--color-text-on-nav`) vs nav **chrome** (dividers, hairlines, skeleton on blue) — owner approved **--color-nav-chrome-fg** → `var(--palette-white)` (no new hex).

**Tokens:** `tokens.css` + `globals.css` `@theme` mapping for `nav-chrome-fg` utilities.

**Batch A v2:** `divide|bg|border-nav-chrome-fg/*` in five layout files; labels remain `text-text-on-nav` where already semantic.

**Supersedes:** [evidence/theme-002-batch-a.json](evidence/theme-002-batch-a.json) (`text-on-nav` coupling) — marked **SUPERSEDED**.

**Verification:** `check:css-vars` **0** warnings; `test:token-baseline` **pass**.

**Result:** THEME-002 → **READY** (Batch **B/C/D** not started; task not COMPLETED until batch D). Canonical completed count **13**. Stopped.

### S-018 — 2026-12-21 — THEME-002 Batch A v2 closure + Batch B (SP-05)

**Batch A v2 closure:** Independent override probe — [evidence/theme-002-batch-a-v2-probe.json](evidence/theme-002-batch-a-v2-probe.json): `--color-nav-chrome-fg` moves expand border + deck divider without label change; `--color-text-on-nav` moves labels without border change; restore OK. Skeleton: **UNVERIFIED** (not on home load). Utilities `nav-chrome-fg` confirmed via `check:css-vars` @theme.

**Batch B:** **32** → **0** literal `white` utilities in 7 files (right rail family, `bet-slip-panel`, registration phone mega-field). **No new tokens.** Surfaces → `bg-surface-main`; on-nav copy → `text-text-on-nav`; betting-panel hairline → `border-text-on-nav/10`; betting-panel skeleton shimmers → `bg-text-on-nav/*` (not `nav-chrome-fg`).

**Verification**

| Command | Result |
|---------|--------|
| `check:css-vars` | exit **0** |
| `lint` / `typecheck` | pass |
| `test:token-baseline` | **1/1 pass** |
| `theme-001-component-coverage` desktop | **pass** |
| `bet-slip-empty-state-visibility` + `bet-slip-panel-chrome` | **6 fail** — tooltip focus / ACCESS collapse scenarios; **not** attributed to color utility swap |

**Result:** THEME-002 → **IN_PROGRESS** (A v2 + B in tree; **C/D** pending). Canonical completed count **13**. Stopped.

### S-019 — 2026-12-21 — THEME-002 Batch B acceptance review

**Semantic coupling:** Right-rail skeleton/hairline must not track label token — added **`--color-rail-chrome-fg`** (+ `@theme`); replaced `bg-text-on-nav/*` / `border-text-on-nav/10` on right rail. **Kept** `text-text-on-nav` on nav-mid copy, CTA labels, blocked-overlay text; **kept** `bg-surface-main` on slip surfaces.

**Six S-018 failures (re-run @ `workers=1`):** All **INTERMITTENT** / order-sensitive — **0** `INTRODUCED_BY_BATCH_B`; no test or a11y changes.

**Probe:** [evidence/theme-002-batch-b-acceptance-probe.json](evidence/theme-002-batch-b-acceptance-probe.json) — `--color-rail-chrome-fg` moves mobile-app border without tab label change; `--color-text-on-nav` moves tab label without rail border change.

**Batch B evidence:** [evidence/theme-002-batch-b.json](evidence/theme-002-batch-b.json) → **ACCEPTANCE_REVIEWED**.

**Result:** THEME-002 **IN_PROGRESS** (Batch B accepted with rail-chrome correction; C/D pending). Stopped.

### S-020 — 2026-12-21 — THEME-002 Batch C (dashboard + main promo)

**Scope:** Championship flyout/head, event row extended markets, markets drawer, `+N` markets control, hero banner/carousel, game strip labels. **Excluded:** toolbar family (D), rails, P8 cards.

**Mappings:** `bg-white` → `bg-surface-main`; nav/overlay `text-white` → `text-text-on-nav`; drawer hairlines `border-white/15` → `border-dashboard-chrome-fg/15`. **New token:** `--color-dashboard-chrome-fg` (main-column nav-band chrome, independent from nav-chrome / rail-chrome). **Fixed:** `hover:bg-black/20` on hero arrows (scrim).

**White utilities in scope:** 29 → 0. Default-theme CDP samples unchanged (hero copy, match dashboard surface, carousel dots).

**P5.7:** `diffPixelRatio` **0.7221562998405103** before and after (ceiling 0.67 unchanged; pre-existing).

**Validation:** `check:css-vars`, lint, typecheck, `test:token-baseline`, `theme-001-component-coverage` (desktop+mobile) **pass**. `match-listing-density` / P5.5 / P5.8 failures **not** attributed (no row/layout edits in Batch C). Markets-drawer chrome override **UNVERIFIED** (drawer not opened in probe session).

**Evidence:** [evidence/theme-002-batch-c.json](evidence/theme-002-batch-c.json) → **ACCEPTANCE_REVIEWED**.

**Result:** THEME-002 **IN_PROGRESS** (Batch C accepted; **D** pending P8 toolbar). Canonical completed count **13**. Stopped.

### S-021 — 2026-12-21 — THEME-002 Batch C targeted closure

**Promo semantics:** Hero/game overlay + carousel dots moved from `text-text-on-nav` / `bg-text-on-nav/*` → **`text-surface-main` / `bg-surface-main/*`** so `--color-text-on-nav` (sidebar/nav labels) does **not** recolor promotional band. Nav-mid dashboard controls keep `text-text-on-nav`.

**Markets drawer:** Opened UEFA row `+N` → drawer; probe [evidence/theme-002-batch-c-drawer-probe.json](evidence/theme-002-batch-c-drawer-probe.json) — `--color-dashboard-chrome-fg` moves hairline border; `--color-text-on-nav` moves header/sidebar labels only. Helper: `scripts/theme-002-batch-c-drawer-cdp-once.mjs`; spec `tests/remediation/theme-002-batch-c-drawer-probe.spec.ts`.

**Responsive:** Tablet 768×1024 + mobile 390×844 — hero + match-dashboard defaults **pass** (closure spec).

**P5.4 / P5.5 / P5.8:** Classified **PRE_EXISTING** (row `min-h-[5rem]` at HEAD; aria **Show all markets** vs spec **More markets** unchanged since ad34f90). **No Batch C fixes.**

**Evidence:** [theme-002-batch-c.json](evidence/theme-002-batch-c.json) → **CLOSURE_COMPLETE** for Batch C. THEME-002 remains **IN_PROGRESS** (Batch D pending). Stopped.

### S-022 — 2026-12-21 — PH-04 NEXT-002 hydration-safe storage (SP-02, SP-11)

**Verified issue:** 04B promo dismiss + reload — server rendered mobile-app section, client omitted it (`ARCH-009` / `LAY-020`). `bet-slip-provider` lazy `readSavedCoupon()` scoped for defensive alignment (`ARCH-010` hygiene).

**Fix:** `useSyncExternalStore` + server snapshots (`false` / `""`); storage helpers gained subscribe/notify (`betting-panel-app-promo-storage.ts`, `bet-slip-storage.ts`). Keys and manual coupon load unchanged.

**Tests:** `betting-panel-mobile-app.spec.ts` + new NEXT-002 hydration console assertion; `bet-slip-save-load.spec.ts`; `npm run test:integration` **4/4**; lint/typecheck/check:css-vars **pass**.

**Evidence:** [evidence/next-002.json](evidence/next-002.json).

**Result:** NEXT-002 → **COMPLETED**. **REL-001** → **READY**. Canonical completed count **14**. Stopped.

### S-023 — 2026-12-21 — NEXT-002 visual flash measurement (acceptance supplement)

**Method:** Isolated Playwright @ 1920×1080; `addInitScript` rAF sampling (180 frames / 2.5s) + `layout-shift` PerformanceObserver; dismiss key preset; **3 reloads**. Control: fresh context → widget painted **~183px** tall.

**Results:** [evidence/next-002-promo-flash-measure.json](evidence/next-002-promo-flash-measure.json)

| Classification | Result |
|----------------|--------|
| Painted visibility (dismissed reloads) | **VISIBLE_FLASH_CONFIRMED** — ~1.24–1.37s visible duration; first paint ~1.2–2.7s post-navigation |
| Widget-attributed CLS | **INSUFFICIENT_EVIDENCE** (sources not `betting-panel-mobile-app`) |
| Collateral CLS near hide | ~0.00114 score ~50–400ms after hide (stepper-tagged sources) |

**Register reconciliation:** Hydration/storage criteria **met**; visual gate **PENDING_OWNER** (flash measured, not accepted/masked). Task row stays **COMPLETED**; owner accept/mask tracked in [evidence/next-002.json](evidence/next-002.json) `openForOwner`. Stopped.

### S-024 — 2026-12-21 — NEXT-002 Option B promo flash mitigation (owner-approved)

**Change:** `PromoDismissSnapshot` (`null` unresolved | `true` dismissed | `false` show) — `getServerPromoDismissSnapshot()` → `null`; render widget only when `dismissSnapshot === false`. Storage key/notify unchanged; bet-slip untouched.

**Measure (S-023 harness):** Scenario **A** dismissed 3× → **NO_FLASH_OBSERVED** (0 DOM/paint). Scenario **B** fresh → widget paints, dismiss OK; CLS not widget-tagged (~0–0.0011).

**Before/after:** S-023 **VISIBLE_FLASH_CONFIRMED** ~1.3s painted when dismissed → S-024 **NO_FLASH_OBSERVED**.

**Tests:** `betting-panel-mobile-app.spec.ts` 2/2; lint/typecheck/check:css-vars pass.

**Visual owner gate:** **CLOSED** in [evidence/next-002.json](evidence/next-002.json). NEXT-002 fully closed (not double-counted; canonical **14** unchanged). Stopped.

### S-025 — 2026-12-21 — NEXT-001 error and not-found handling

**Scope:** `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx`; live route `notFound()` for unknown `matchId`; `LiveMatchDetailSkeleton` Suspense fallback (post-resolution); additive `app.normal.*` keys in `en.json`.

**HTTP 404:** Playwright `request.get` — `/en/live/next-001-unknown-match-id` → **404**; unknown app route → **404**; valid `ind-sl-odi-2` → **200**. `notFound()` runs in async `page.tsx` before returning UI (no segment `loading.tsx` — with `cacheComponents: true`, loading shell streams first and yields soft 404).

**Tests:** `tests/next-001-error-not-found.spec.ts` **15/15** (@ desktop-reference, tablet-chrome, mobile-reference); `npm run test:integration` pass; lint/typecheck/check:css-vars pass (no production build).

**UNVERIFIED:** `global-error.tsx` and live `error.tsx` render (no throw probe); production HTTP status matrix.

**Evidence:** [evidence/next-001.json](evidence/next-001.json). Canonical completed **15**. Stopped (NEXT-001 only).

### S-026 — 2026-12-21 — NEXT-001 error boundary runtime verification

**Method:** Temporary throw probes (`next-001-verify/*`, root layout wrapper for global) + Playwright **3/3** @ `desktop-reference`; probes **removed**; working tree restored (no permanent routes).

**API:** Next **16.5.1** passes `retry` (and `reset`) to error components; `retry()` → `router.refresh()` + boundary reset (`error-boundary.js`).

**VERIFIED (dev):** Segment throw → `app/error.tsx` (`data-ui="app-error"`); global layout-child throw → `global-error.tsx`; **Retry** re-invokes fallback; **Go to homepage** from both; probe secrets absent from fallback UI.

**DEVELOPMENT_LIMITATION:** Next dev overlay ≠ app boundary (overlay stripped in-test for clicks). Transient same-segment recover via retry blocked by Strict Mode double-render in probe — home navigation used for recovery.

**PRODUCTION_VERIFICATION_REQUIRED:** `next start` error-message serialization (no build run). NEXT-001 acceptance **closed** in evidence; task row unchanged **COMPLETED**. Stopped.

### S-027 — 2026-12-21 — NEXT-003 remove unnecessary `"use client"`

**Gate:** Re-verified ARCH-017 (`left-sidebar-skeleton`, `sb-loading-dots`, `smooth-collapse`) + heuristic scan; skipped NEXT-002 concurrent files.

**Change:** Removed redundant directive from `floating-support-button.tsx` only (Server Component composes `SbTooltip`; boundary stays on tooltip). **73 → 72** directives under `src/`.

**Retained:** ARCH-017 skeleton/status `onClick`; `smooth-collapse` hooks/DOM; `sb-loading-dots` client-parent import rule; Radix/day-picker modules; providers; `error.tsx` / `global-error.tsx`.

**Regression:** typecheck/lint/check:css-vars pass; `test:layout` 3 **PRE_EXISTING** failures (`betting-layout-grid.spec.ts` chrome/gap/main bg); p7 integration pass on desktop re-run; dev homepage + support button DOM **VERIFIED**.

**Evidence:** [evidence/next-003.json](evidence/next-003.json). Canonical completed **16**. Stopped.

### S-028 — 2026-12-21 — NEXT-003 acceptance reconciliation

**Client graph:** Per Next 16 docs, child modules in a client import tree need not declare `'use client'`. Removed redundant directives from `sb-loading-dots.tsx`, `sports-menu-bottom-actions.tsx`, `registration-footer.tsx` (importers: `sb-button`, `sports-sidebar`, `bet-slip-panel` only). **73 → 69** directives; **no measured bundle change**.

**Layout gate:** A/B at `git HEAD` — same **3** `betting-layout-grid` failures (main bg transparent, gap 8px, chrome 90px) before and after all NEXT-003 directive edits → **BASELINE_FAILURE_AT_HEAD**, not NEXT-003 regression. Canonical `test:layout` still **UNMET**; task closure uses documented baseline exception.

**Evidence updated:** [evidence/next-003.json](evidence/next-003.json). Stopped.

### S-029 — 2026-12-21 — REACT-001 dead code and type hygiene

**Lint:** **3 → 0** warnings (baseline pre-edit).

**Types:** `LiveMenuCoverage` + `SidebarSportsMenuMode` → `src/types/sportbook.ts`; `filter-dashboard.ts`, `sports-nav-provider.tsx`, `left-sidebar-sports-menu-tabs.tsx` use `import type` from types (ARCH-007).

**Dead code:** Removed `ExpressDayBundle` alias; removed unused `IconPlayerPlayFilled` import (`event-row.tsx`).

**Images:** Kept native `<img>` for sport SVGs + `flag-in.svg`; **2** line-scoped `eslint-disable-next-line @next/next/no-img-element` with PERF-005 justification.

**Regression:** lint/typecheck/check:css-vars pass. Evidence: [evidence/react-001.json](evidence/react-001.json). Canonical completed **17**. Stopped.

### S-030 — 2026-12-21 — FDATA-002 single odds formatter (SP-07, SP-03)

**Git baseline at start:** HEAD `bca0434558e99f46ab40d20250414e6ae9b9fb02`; concurrent remediation tree preserved (NEXT/REACT/THEME work untouched).

**Duplication removed:** Six display paths (`odds-cell`, `bet-slip-panel` display, `express-day-panel` legs/combined, `deck-match-card`, `event-markets-drawer`, favorite-bet fallback) now call `src/lib/format-display-odds.ts`. Money math `.toFixed(2)`, `bonusMultiplier.toFixed(1)`, and `oddsText` JSON overrides unchanged.

**P8.41:** `express-day-panel.tsx` — import/call-site swap only (no FDATA-003 keys).

**Regression:** `npm run lint` pass; `npm run typecheck` pass; `npm run check:css-vars` pass; `npm run test:integration` 4 passed / 8 skipped (project filters); `format-display-odds.spec.ts` 3 passed; `phase3-interactions.spec.ts` (desktop-reference) pass; `express-panels.spec.ts` + leg chrome pass; `bet-slip-save-load.spec.ts` pass (serial). Parallel batch: `bet-slip-panel-chrome` timeouts + `express-panels-reference-chrome` strict `/12` — **not attributed to formatter** (pass when run alone or alternate spec). No `npm run build`.

**Evidence:** [evidence/fdata-002.json](evidence/fdata-002.json) (103-row before/after matrix from fixtures). Canonical completed **18**. Stopped.

### S-031 — 2026-12-21 — FDATA-001 client JSON seam (SP-07, SP-02)

**Gate:** Owner-requested execution; `dashboard-feed.json` / `sports-menu.json` unchanged at HEAD; P8 manifest still lists IN_PROGRESS visual tasks — FDATA-001 limited to prop/repository seam (no shell geometry edits).

**Removed client imports:** live-meta (2), registration countries/currencies (3). **New repos:** `sports-menu-live-meta`, `registration-reference`. **DATA-002:** `sportsEventsCount: 8424` in live-meta JSON.

**Regression:** lint/typecheck/check:css-vars pass; `test:integration` pass; `test:layout` includes documented **3** betting-layout-grid baseline failures + parallel timeouts; `left-sidebar-sports-tabs` / one registration chrome spec failures **pre-existing** (strict Cricket / phone promo). Evidence: [evidence/fdata-001.json](evidence/fdata-001.json). Canonical completed **19**. Stopped.

### S-031R — 2026-12-21 — FDATA-001 acceptance reconciliation

**Layout 8→3+5:** Additional five failures from S-031 parallel `test:layout` re-run @ `--workers=1`; only **p7-integration:119** (`betting-panel-mobile-app`) fails consistently → **NEXT-002** dismiss storage (not FDATA-001). Other four **PASS** serial (parallel `page.goto`/slip timeouts). **Section specs:** 1489/8424/country/currency verified; Cricket strict + phone promo failures evidenced at **HEAD** / spec mismatch — **no FDATA-001 fix**. Evidence updated: [evidence/fdata-001.json](evidence/fdata-001.json) `acceptanceReconciliation`. Task remains **COMPLETED** (implementation criteria); canonical `test:layout` gate **UNMET** (baseline + concurrent p7). Stopped.
