# Master Task Register

This is the **single canonical definition** of all 44 remediation tasks, as reconciled in Step 08B and materialized in Step 08C on 2026-12-21. Every other file in `docs/remediation/` refers to tasks by their stable ID and must not redefine them.

- How to execute a task: [README.md](README.md)
- Current status: [implementation-progress.md](implementation-progress.md) (task status is not tracked here)
- Owners: [specialist-ownership.md](specialist-ownership.md)
- Dependencies: [dependency-matrix.md](dependency-matrix.md)
- Findings: [audit-traceability.md](audit-traceability.md)
- Owner decisions: [decisions.md](decisions.md)

---

## 0. Defaults that apply to every task

When a task field below says **Default**, it means the matching default from this section.

| Field | Default |
|---|---|
| Required context documents | `AGENTS.md`; `references/USER-CORRECTIONS.md`; [README.md](README.md); this task's entry; its row in [implementation-progress.md](implementation-progress.md). Open an audit report only at the section the task cites. |
| Pre-execution gate | The 8-step gate in [README.md §7](README.md#7-mandatory-per-task-verification-protocol). If the issue is already gone, record `ALREADY_RESOLVED` or `NOT_APPLICABLE` and stop. |
| Visual restrictions | No visual change. Default theme stays pixel-identical. Screenshot and reference baselines are never updated. P8 and USER-CORRECTIONS locks win. |
| Browser verification | None. |
| Rollback | The task restores only its own changes. If a file was clean and tracked, run `git restore -- <file>` on that file only. If the task created the file, delete it. If the file was dirty or untracked before the task, restore it from the pre-task copy kept outside the repository (its sha256 is recorded in progress). No reset, stash or checkout of other files. |
| Definition of Done | Acceptance criteria met; verification commands run, with real results recorded; regression checks recorded; limitations documented; progress row and session history updated; completion report given; **stop** (do not start the next task). |
| Baseline verification | `npm run lint`, `npm run typecheck`, `npm run check:css-vars`, plus the task's named specs. Run `npm run build` only after the owner says yes on that turn. |
| Commits | None by the agent. The completion report suggests a commit message only. |

**Evidence status vocabulary**
- **VERIFIED_CURRENT** — re-checked against the current source during Step 08A/08B/08C.
- **VERIFIED_HISTORICAL** — taken from an audit report only. Re-confirm at gate step 6.
- **REQUIRES_REVALIDATION** — the earlier evidence is suspect.

**Task classification**
- **IMPLEMENTATION** — changes files.
- **VERIFICATION** — measures and records only, unless the task says otherwise.

**Effort scale:** XS (under 1 hour), S (half a day or less), M (about 1–2 days).

**Regression risk scale:** Low, Medium or High, as judged for the area the task touches.

---

## PH-01 — Baseline, tracking and regression signal

### DOC-002 — Remediation tracking documentation
- **Primary:** SP-15. **Supporting:** all specialists (review only).
- **Audit IDs:** none. **MASTER:** none.
- **Classification:** IMPLEMENTATION (documentation). **Priority:** P1. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** n/a.
- **Current implementation:** Before Step 08C, there was no `docs/remediation/` folder.
- **Verification objective:** Create one canonical register plus tracking and navigation documents.
- **Source paths:** `docs/remediation/*.md` (7 files).
- **Required context:** the Step 08B plan, [08 roadmap](../audit/08-consolidated-remediation-roadmap.md) and [traceability.json](../audit/evidence/08/traceability.json).
- **Approach:** Materialize the Step 08B plan into 7 files. Exactly one canonical definition per task, in this file.
- **Scope:** `docs/remediation/` only.
- **Exclusions:** No changes to `src`, tests, CI, configuration, audit reports or evidence. No validation scripts.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** Read-only, in-memory checks: unique IDs, primary owners, dependencies, cycles, links and disposition totals.
- **Browser verification:** Default.
- **Visual restrictions:** Default.
- **Acceptance criteria:**
  - All 44 task IDs are defined exactly once, in this file.
  - README links the audits, the gates and the 13 owner decisions.
  - Disposition totals reconcile to 191.
- **Rollback:** Delete `docs/remediation/`.
- **Definition of Done:** Default.

### TEST-001 — Express selection identity, count and restore assertions
- **Primary:** SP-13. **Supporting:** SP-07.
- **Audit IDs:** QA-004, plus the Step 08A finding C-05 (stale "Total odds" assertion in phase3). **MASTER:** MASTER-006.
- **Classification:** IMPLEMENTATION (tests only). **Priority:** P1. **Effort:** S. **Regression risk:** Low.
- **Evidence status:**
  - VERIFIED_CURRENT: the fixture contains no Lakers leg.
  - VERIFIED_CURRENT (08C): selection IDs are built in `express-day-panel.tsx` line 28 as `${leg.eventId}-${leg.outcomeId}`, and the "Overall odds" copy uses the i18n key `expressDay.normal.overallOdds`.
  - Not yet verified: the phase3 failure on `chromium`.
- **Current implementation:**
  - [`tests/p7-integration.spec.ts`](../../tests/p7-integration.spec.ts) lines ~63–75 expect "Los Angeles Lakers" after adding express legs, and "Lakers" after load.
  - [`tests/phase3-interactions.spec.ts`](../../tests/phase3-interactions.spec.ts) lines ~22–27 expect "Los Angeles Lakers" and "Total odds".
- **Verified problem:** The assertions are stale against [`express-day.json`](../../src/data/en/express-day.json). The express add itself works: 07A recorded that 4 legs were added.
- **Source paths:**
  - The two spec files (to edit).
  - Read-only: `src/data/en/express-day.json`, `src/messages/en.json`, `src/components/dashboard/express-day-panel.tsx`, `src/lib/bet-slip-storage.ts`, and the remove-selection `aria-label` in `bet-slip-panel.tsx`.
- **Required context:** Default, plus [07 report QA-004](../audit/07-testing-quality-assurance.md), `docs/audit/evidence/07/p7-failure-investigation-07a.json`.
- **Proposed approach:**
  1. Build the expected IDs from the fixture. For each leg of the panel with `kind: "sports"`, the ID is `${eventId}-${outcomeId}`. Resolve the England W1 selection ID from the feed data at the gate.
  2. Derive the expected count; **do not hard-code 5**. Expected = (selections already in the slip before the express add) + (expected express IDs that are not already in the slip).
  3. **Observable UI:**
     - After the add, the number of remove-selection buttons equals the expected count. Find them by the label resolved from `en.json`.
     - Each expected leg is visible in `[data-region="bet-slip-panel"]` by its home and away names, resolved from the name keys. The names are a secondary check, not the identity check.
  4. **Identity:** after Save, the selection IDs in `sportbook:coupon:v1` equal the expected ID set. This storage check **supplements** the UI checks; it does not replace them.
  5. **Restore:** after Clear, the UI count is 0. After Load, the UI count equals the expected count again, the same ID set is in storage, and the England odds 1.92 and the express leg names are visible.
  6. In phase3, read the odds label from `expressDay.normal.overallOdds` (or the key verified at the gate) instead of hard-coding it.
- **Scope:** The two spec files only.
- **Exclusions:**
  - No changes to mock data or to `src/`.
  - No `test.skip`, and no weaker assertions.
  - No empty-state assertion (that is TEST-002).
  - No assertion on the outcome-key field (DATA-017 / FDATA-003).
- **Dependencies:** DOC-002.
- **Concurrent conflicts:** P8.41 `express-panels` is IN_PROGRESS with uncommitted changes in `express-day-panel.tsx` and `express-day-section.tsx`. Those changes are visual classes only; ID and add logic are unchanged (verified in 08C). The tests only read these files. Re-check the diff at gate step 7. If the add/ID logic or `data-kind` changes, stop and ask.
- **Required tests:** `npm run test:integration` (4/4 executable); `npx playwright test tests/phase3-interactions.spec.ts --project=chromium`.
- **Browser verification:** Default.
- **Visual restrictions:** Default.
- **Acceptance criteria:**
  - Both specs are green.
  - A deliberately wrong expected leg ID makes the spec fail (manual negative check, recorded).
  - The existing England/Germany W1 path is still asserted.
- **Rollback:** Default.
- **Definition of Done:** Default.

### CI-001 — Static quality gates in CI
- **Primary:** SP-14. **Supporting:** SP-13.
- **Audit IDs:** SEC-007, QA-002. **MASTER:** MASTER-005.
- **Classification:** IMPLEMENTATION. **Priority:** P1. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_CURRENT (SEC-007).
- **Current implementation:** [`.github/workflows/playwright.yml`](../../.github/workflows/playwright.yml) lines ~18–24 run `npm ci`, build and `test:e2e`, and nothing else.
- **Verified problem:** CI never runs lint, typecheck or `check:css-vars`.
- **Source paths:** `.github/workflows/playwright.yml`.
- **Required context:** Default.
- **Proposed approach:** After `npm ci`, add the steps `npm run check:css-vars`, `npm run lint` and `npm run typecheck`, before the build.
- **Scope:** The workflow file only.
- **Exclusions:** No matrix or e2e changes, no new tooling, no push.
- **Dependencies:** DOC-002.
- **Concurrent conflicts:** none.
- **Required tests:** The three commands pass locally. The owner observes CI after their own push.
- **Browser verification / Visual restrictions:** Default.
- **Acceptance criteria:**
  - The three steps are present, in order, before the build.
  - The known QA-009 risk (status of the `visual-home` snapshots in CI) is recorded, not fixed.
- **Rollback / Definition of Done:** Default.

### TEST-002 — UX-006 empty-state visibility (two stages)
- **Primary:** SP-13. **Supporting:** SP-09.
- **Audit IDs:** UX-006, QA-007. **MASTER:** MASTER-012 (shares its root cause with MASTER-014).
- **Classification:** VERIFICATION, with one new spec. **Priority:** P2. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** REQUIRES_REVALIDATION. 06C.2 and 07A read hidden DOM text, so a visible defect has not been proven.
- **Current implementation:**
  - [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) lines ~553–559 put the empty copy inside `SmoothCollapse open={renderedSelections.length === 0}`.
  - [`smooth-collapse.tsx`](../../src/components/ui/smooth-collapse.tsx) lines ~23–35: when closed, the content is `aria-hidden`, height 0 and opacity 0, but stays mounted.
- **Verification objective:** Establish what is actually **visible** before ACCESS-001 changes anything, and check focus separately.
- **Source paths:** New `tests/bet-slip-empty-state-visibility.spec.ts`. The `src/` files above are read only.
- **Required context:** Default, plus [06c2 UX-006 / A11Y-002](../audit/06c2-accessibility-ux.md).
- **Stage 1 — Baseline (PH-01, before ACCESS-001):**
  - With selections, the empty-state element is `toBeHidden()`. With an empty slip, it is `toBeVisible()`.
  - Record the closed-collapse **focus** behaviour separately: Tab into the closed region and capture `document.activeElement`. This is **evidence only**; no failing test is committed.
  - Set the UX-006 disposition: either "not a visible defect", or reopen it with a screenshot.
- **Stage 2 — Post-fix regression (run inside ACCESS-001):** The same spec runs again after the ACCESS-001 change and must stay green. This stage is ACCESS-001's acceptance check, not a separate dependency, so there is no cycle.
- **Scope:** One new spec file.
- **Exclusions:**
  - No text-presence or text-absence assertions; hidden DOM makes them invalid.
  - No `src/` changes.
  - Visibility and focus are never treated as the same thing.
- **Dependencies:** Stage 1 depends on TEST-001. Stage 2 runs within ACCESS-001.
- **Concurrent conflicts:** none.
- **Required tests:** The new spec on `desktop-reference`.
- **Browser verification:** A screenshot of the slip with selections, kept as evidence.
- **Visual restrictions:** Default.
- **Acceptance criteria:** Stage 1 is green, the focus evidence is recorded, and UX-006 has a disposition. Stage 2 is green after ACCESS-001.
- **Rollback / Definition of Done:** Default. After stage 1, the progress status is `VERIFICATION_PENDING` until stage 2 passes.

### DOC-001 — Step 08 erratum and traceability v2
- **Primary:** SP-15. **Supporting:** SP-01.
- **Audit IDs:** Step 08A/08B corrections C-01 to C-09 and R-01 to R-14. **MASTER:** introduces MASTER-154 to MASTER-157.
- **Classification:** IMPLEMENTATION (documentation tooling). **Priority:** P1. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_CURRENT. In `traceability.json`, MASTER-013 holds 21 IDs, and 46 findings have placeholder titles that show as 34 report rows.
- **Current implementation:** The generator (`scripts/generate-step08-roadmap.mjs`) starts single-finding numbering at 13, which overwrites the preserve bundle. 06c2 and 07 IDs get placeholder titles.
- **Verified problem:** See [audit-traceability.md §3](audit-traceability.md#3-reconciled-master-records).
- **Source paths:**
  - `scripts/generate-step08-roadmap.mjs` (tracked since commit `56e01ec`).
  - New `docs/audit/evidence/08/traceability.v2.json`.
  - Append-only errata section in `docs/audit/08-consolidated-remediation-roadmap.md`.
- **Required context:** Default, plus the register tables in `06c2-accessibility-ux.md` (~lines 307–343) and `07-testing-quality-assurance.md` (~lines 239–253).
- **Proposed approach:**
  - Number single-finding keys after the reserved keys.
  - Parse the 06c2 and 07 register tables to get the real titles.
  - Apply the MASTER-154 to MASTER-157 split exactly as recorded in [audit-traceability.md](audit-traceability.md).
  - Leave v1 untouched.
- **Scope:** The three paths above.
- **Exclusions:** Reports 01–07 are not edited. No silent renumbering of existing keys. The v1 JSON is not overwritten.
- **Dependencies:** DOC-002.
- **Concurrent conflicts:** none.
- **Required tests:** A read-only node check on v2: 191 original IDs plus S08A-001, 157 keys, 0 duplicates, 0 unmapped, 0 placeholders.
- **Browser verification / Visual restrictions:** Default.
- **Acceptance criteria:**
  - MASTER-013 contains only A11Y-001.
  - v2 dispositions equal [audit-traceability.md](audit-traceability.md).
  - The errata section is appended and nothing earlier is rewritten.
- **Rollback / Definition of Done:** Default.

### TEST-005 — `foundation.spec` project coverage
- **Primary:** SP-13. **Supporting:** none.
- **Audit IDs:** QA-015. **MASTER:** MASTER-127.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** `foundation.spec` runs under `chromium` only.
- **Verified problem:** The desktop-reference project is not covered. To be re-confirmed at the gate.
- **Source paths:** `playwright.config.ts` or `tests/foundation.spec.ts` (decide at the gate).
- **Required context:** Default.
- **Proposed approach:** Also run the spec under `desktop-reference`, or document `chromium`-only as intentional.
- **Scope / Exclusions:** That one spec or config entry. No other project changes.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** `npx playwright test tests/foundation.spec.ts --project=desktop-reference`.
- **Acceptance criteria:** The spec is green on `desktop-reference`, or the reason for `chromium`-only is recorded.
- **Browser / Visual / Rollback / DoD:** Default.

### UIUX-001 — Owner-decision evidence briefs
- **Primary:** SP-08. **Supporting:** SP-09, SP-06.
- **Audit IDs:** UX-001, UX-005, DATA-016, DATA-019, SEC-011, LAY-006, ARCH-012, A11Y-009, A11Y-010, A11Y-024. **MASTER:** MASTER-149, 153, 059, 062, 001 (SEC-011 only), 086, 038, 018, 019, 031.
- **Classification:** VERIFICATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL. The briefs refresh it with current CDP observations.
- **Current implementation:** n/a (behaviour as currently implemented).
- **Verification objective:** OD-03, OD-08, OD-09, OD-11, OD-12 and OD-13 cannot be decided without UX evidence.
- **Source paths:** Update the matching entries in [decisions.md](decisions.md), in their "Evidence brief" field.
- **Required context:** Default, plus the cited sections of 04a, 05 and 06c2.
- **Proposed approach:** For each decision, record the current behaviour (from CDP), the reference evidence, 2–3 options, the visual impact and a recommendation.
- **Scope:** [decisions.md](decisions.md) only.
- **Exclusions:** No code changes, and no decisions made on the owner's behalf.
- **Dependencies:** DOC-002.
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Browser verification:** CDP observation at 1920×1080.
- **Acceptance criteria:** 6 briefs, each with evidence and options.
- **Visual / Rollback / DoD:** Default.

---

## PH-02 — Shared-component accessibility correctness

### ACCESS-002 — `SbScrollSelect`: Escape closes and restores focus
- **Primary:** SP-09. **Supporting:** SP-03.
- **Audit IDs:** A11Y-003. **MASTER:** MASTER-015.
- **Classification:** IMPLEMENTATION. **Priority:** P1. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** [`sb-scroll-select.tsx`](../../src/components/ui/sb-scroll-select.tsx) lines ~252–266 have no keyboard handler.
- **Verified problem:** Escape does not close the list (06C.2).
- **Source paths:** `src/components/ui/sb-scroll-select.tsx`; `tests/registration-phone-form.spec.ts` (to extend).
- **Required context:** Default, plus 06c2 A11Y-003.
- **Proposed approach:** On Escape: `close()`, then focus the trigger. Stop propagation only while the list is open.
- **Scope / Exclusions:** That component and the one spec. No visual changes to the list.
- **Dependencies:** TEST-001.
- **Concurrent conflicts:** Consumers are the registration fields; grep at the gate. No active P8 work.
- **Required tests:** The extended registration spec; the registration specs.
- **Browser verification:** A keyboard pass in the registration widget.
- **Acceptance criteria:** Escape closes the list and focus lands on the trigger.
- **Visual / Rollback / DoD:** Default.

### ACCESS-003 — No focusable elements under `aria-hidden` in the market header
- **Primary:** SP-09. **Supporting:** SP-03.
- **Audit IDs:** A11Y-001. **MASTER:** MASTER-013.
- **Classification:** IMPLEMENTATION. **Priority:** P1. **Effort:** S. **Regression risk:** Low–Medium.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** [`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) has a header container marked `aria-hidden` that holds focusable children. Confirm the exact lines at the gate.
- **Verified problem:** Keyboard users reach controls that screen readers cannot see.
- **Source paths:** `src/components/dashboard/championship-group.tsx`; a match-listing spec (to extend).
- **Required context:** Default, plus 06c2 A11Y-001.
- **Proposed approach:** Apply `aria-hidden` only to the decorative part, or remove it from the interactive container. Choose after inspecting the markup.
- **Scope / Exclusions:** That component. The `lg` markets-head layout stays unchanged.
- **Dependencies:** TEST-001.
- **Concurrent conflicts:** Confirm at the gate that the file has no uncommitted changes, since it neighbours the P8 dashboard work.
- **Required tests:** An assertion that no `[aria-hidden=true]` element contains a tabbable descendant; run the `match-listing-*` specs.
- **Browser verification:** A visual check of the header at 1920.
- **Acceptance criteria:** 0 tabbable descendants under `aria-hidden` in the dashboard, and no layout shift.
- **Visual / Rollback / DoD:** Default.

### ACCESS-001 — `SmoothCollapse`: closed content is inert (shared component, high risk)
- **Primary:** SP-09. **Supporting:** SP-03, SP-13.
- **Audit IDs:** A11Y-002 (the root cause behind UX-006). **MASTER:** MASTER-014; related to MASTER-012.
- **Classification:** IMPLEMENTATION. **Priority:** P1. **Effort:** M. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_CURRENT (08A). 06C.2 recorded 17 controls focusable while closed, and the CDP check `closedSlipFocus.focused: true`.
- **Current implementation:** [`smooth-collapse.tsx`](../../src/components/ui/smooth-collapse.tsx) lines ~23–35. When `open` is false, the wrapper gets `aria-hidden`, `pointer-events-none`, `grid-rows-[0fr]` and `opacity-0`. Children stay mounted so the open/close animation can run.
- **Verified problem:** Focusable descendants are reachable with Tab while the panel is closed.
- **Source paths:** `src/components/ui/smooth-collapse.tsx`. All consumers to be grepped at the gate, including `bet-slip-panel.tsx` (~lines 299, 553, 573) and every other `SmoothCollapse` user.
- **Required context:** Default, plus 06c2 A11Y-002, the TEST-002 stage 1 evidence, and React 19 `inert` support.
- **Proposed approach:**
  - Set `inert` on the wrapper when `!open`, and keep `aria-hidden`.
  - Keep children mounted and the grid-rows animation unchanged.
  - If a panel closes while focus is inside it, move focus to its toggle.
- **Scope:** `smooth-collapse.tsx`, plus a new focus assertion in the spec added by TEST-002, or a new spec.
- **Exclusions:** No change to animation timing or easing, no unmounting, no consumer redesign.
- **Dependencies:** TEST-001 and **TEST-002 stage 1**.
- **Concurrent conflicts:** `bet-slip-panel.tsx` is shared with ACCESS-004 and THEME-002 batch B. Run this task alone.
- **Required tests:**
  - A new focus test that fails before the change and passes after it; log both runs.
  - **TEST-002 stage 2** (visibility regression).
  - `bet-slip-save-load`, `bet-slip-panel-chrome`, `test:integration`.
- **Browser verification:** A keyboard Tab pass on the right rail at 1920. The open/close animation must look identical.
- **Visual restrictions:** Default; the animation must be unchanged.
- **Acceptance criteria:**
  - 0 focusable descendants reachable while `open={false}`.
  - TEST-002 stage 2 is green.
  - No visual difference.
- **Rollback / Definition of Done:** Default. On completion, also set TEST-002 to COMPLETED if stage 2 passed.

### ACCESS-004 — Clear-slip dialog focus trap
- **Primary:** SP-09. **Supporting:** SP-08.
- **Audit IDs:** A11Y-004, QA-011. **MASTER:** MASTER-016, MASTER-123.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S–M. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** [`clear-bet-slip-dialog.tsx`](../../src/components/bet-slip/clear-bet-slip-dialog.tsx) lines ~51–130 have no focus trap, and the background stays interactive.
- **Verified problem:** Tab escapes the open dialog.
- **Source paths:** That dialog; `tests/bet-slip-save-load.spec.ts` (to extend).
- **Required context:** Default, plus 06c2 A11Y-004.
- **Proposed approach:** Make the background inert (the ACCESS-001 pattern), trap Tab inside the dialog, and return focus to the "Clear bet slip" trigger on close.
- **Scope / Exclusions:** The dialog only. No visual redesign.
- **Dependencies:** ACCESS-001.
- **Concurrent conflicts:** Shares the bet-slip area with THEME-002 batch B. Run sequentially.
- **Required tests:** The extended save-load spec.
- **Browser verification:** A visual and keyboard check of the dialog, including portal stacking.
- **Acceptance criteria:** Tab stays inside the dialog, Escape and Cancel return focus to the trigger, and there is no visual change.
- **Visual / Rollback / DoD:** Default.

### ACCESS-005 — Home page `h1`
- **Primary:** SP-09. **Supporting:** SP-12.
- **Audit IDs:** A11Y-005, SEO-003. **MASTER:** MASTER-007.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** The home page has no `h1`.
- **Verified problem:** Missing document heading (06C.2 / 06C.1).
- **Source paths:** `src/app/page.tsx` or the hero block; an additive key in `src/messages/en.json`.
- **Required context:** Default.
- **Proposed approach:** A screen-reader-only `h1` whose text comes from `messages`.
- **Scope / Exclusions:** Not in `sportbook-shell.tsx` or any other active-development file.
- **Dependencies:** none.
- **Concurrent conflicts:** `en.json` is shared with P8. Add only, and check at the gate that `en.json` has no uncommitted changes.
- **Required tests:** `getByRole('heading', { level: 1 })` count is 1.
- **Acceptance criteria:** Exactly 1 `h1`, with no visual change.
- **Browser / Visual / Rollback / DoD:** Default.

---

## PH-03 — Token hygiene and multi-brand readiness

### THEME-001 — html-level override proof and asset inventory
- **Primary:** SP-05. **Supporting:** SP-04.
- **Audit IDs:** DS-002, DS-003, DS-019. **MASTER:** MASTER-064, MASTER-065, MASTER-080.
- **Classification:** VERIFICATION (no source changes). **Priority:** P1. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** DS-002 is VERIFIED_CURRENT (`layout.tsx` line 19 sets `data-theme="default"`; `primitives.css` uses the selector `:root, [data-theme="default"]`). DS-003 and DS-019 are historical.
- **Current implementation:** Three token layers: `primitives.css`, then `tokens.css`, then `@theme inline` in `globals.css`.
- **Verification objective:** Prove at runtime that a `[data-theme="x"]` palette applied to `html` recolors the UI, including portals and overlays. Also prove that missing values fall back to the default.
- **Source paths:** none changed. Output goes to [implementation-progress.md](implementation-progress.md), or to `docs/remediation/evidence/theme-001.json` if that folder is created.
- **Required context:** Default, plus [decisions.md OD-10](decisions.md#od-10--brand-selection-mechanism).
- **Proposed approach:**
  1. In CDP `Runtime.evaluate` on the dev server, inject `[data-theme="probe"]{--palette-*: ...}` and set the attribute on `html`.
  2. Sample computed colors on the nav, tabs, bet slip, an open dropdown, the clear dialog and a tooltip.
  3. List every element that **did not** change.
  4. Leave one probe variable unset to confirm the fallback.
  5. Inventory the logo, favicon and brand-name sources.
- **Scope / Exclusions:** Measurement only. No theme files are created.
- **Dependencies:** DOC-002.
- **Concurrent conflicts:** none (read-only).
- **Required tests:** none. CDP evidence is the result.
- **Browser verification:** CDP at 1920×1080, with portals and dropdowns open.
- **Acceptance criteria:**
  - A pass/fail list per component group.
  - `@theme inline` utilities confirmed to resolve through `var()`.
  - The fallback confirmed.
  - The un-themed elements listed as THEME-002 / TOKEN-001 scope.
- **Visual / Rollback / DoD:** Default.

### TOKEN-002 — Extend `check-css-vars`
- **Primary:** SP-04. **Supporting:** SP-14.
- **Audit IDs:** DS-015. **MASTER:** MASTER-076.
- **Classification:** IMPLEMENTATION (tooling). **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** `scripts/check-css-vars.mjs` checks only for legacy palette references.
- **Verified problem:** It misses unresolved `@theme` `var()` targets and raw hex values in TSX.
- **Source paths:** `scripts/check-css-vars.mjs`.
- **Required context:** Default.
- **Proposed approach:** Report undefined `@theme` targets, and hex/rgb values in `src/components/**/*.tsx` outside an allow-list. Use **warn mode** until TOKEN-001 and TOKEN-003 are done.
- **Scope / Exclusions:** The script only. No token changes.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** `npm run check:css-vars`.
- **Acceptance criteria:** The current offenders are listed exactly, and warn mode does not fail CI.
- **Browser / Visual / Rollback / DoD:** Default.

### TOKEN-004 — Single source for the `#7599b8` raw value
- **Primary:** SP-04. **Supporting:** none.
- **Audit IDs:** S08A-001 (a Step 08A finding, not an original audit finding). **MASTER:** MASTER-157.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_CURRENT. `primitives.css` lines ~40, 44 and 47 define `--palette-reg-legal`, `--palette-scrollbar-thumb-hover` and `--palette-muted-text`, all as `#7599b8`.
- **Current implementation:** The same raw value is declared three times. `AGENTS.md` says "each raw color once".
- **Verified problem:** The raw value is duplicated at the primitive level only.
- **Source paths:** `src/styles/primitives.css`.
- **Required context:** Default, plus [README §10 token protections](README.md#10-technical-safeguards).
- **Proposed approach:**
  - **Keep all three primitive names.** Two of them alias the raw value held by the third (or by one neutral raw primitive). Each name stays independently overridable by a brand.
  - At the gate, confirm that USER-CORRECTIONS gives no reason to keep them separate. If it does, record an exception and stop.
- **Scope:** `primitives.css` only.
- **Exclusions:** No semantic tokens are merged, and no consumers change.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** `npm run test:token-baseline` (identical computed anchors); `check:css-vars`.
- **Acceptance criteria:** Computed colors are identical, and the three names can still be overridden one at a time.
- **Browser / Visual / Rollback / DoD:** Default.

### TOKEN-001 — Raw paint inventory and resolution
- **Primary:** SP-04. **Supporting:** SP-05.
- **Audit IDs:** DS-005, DS-014, DS-020. **MASTER:** MASTER-067, MASTER-075, MASTER-081.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** M. **Regression risk:** Medium.
- **Evidence status:** DS-005 and DS-014 are VERIFIED_CURRENT: 25 raw hex/rgba values in 11 component files (`game-cards-strip` 11, `hero-banner` 3), and raw shadows at `tokens.css` lines ~108 and ~199. DS-020 is historical.
- **Current implementation:** Gradient, illustration and shadow colors are hard-coded.
- **Verified problem:** A brand cannot recolor these without editing JSX.
- **Source paths:** The 11 component files (listed at the gate); `src/styles/tokens.css`; `primitives.css`; SVG fills.
- **Required context:** Default, plus [README §10](README.md#10-technical-safeguards) and the THEME-001 output.
- **Proposed approach:**
  - Map each value to a primitive or semantic token, **or** record it as a documented reference exception (illustration art, P8.33 modal, P8.32 divider).
  - Wire the existing `--hero-*` and `--game-*` tokens, or record why they are exceptions.
- **Scope:** The listed files only.
- **Exclusions:** Toolbar files (PH-05). No changes to the default appearance.
- **Dependencies:** THEME-001.
- **Concurrent conflicts:** Card components touched by P8; check at the gate.
- **Required tests:** `test:token-baseline`; `test:reference-compare` (no ratio increase above 0.005); CDP samples.
- **Browser verification:** A hero and game-strip visual check at 1920.
- **Acceptance criteria:** Pixel-identical within the comparison ceilings; every remaining raw value is listed as an exception.
- **Visual / Rollback / DoD:** Default.

### TOKEN-003 — Dead and unmapped token cleanup
- **Primary:** SP-04. **Supporting:** none.
- **Audit IDs:** DS-006, DS-012, DS-013, DS-021, DS-022, LAY-010. **MASTER:** MASTER-068, 073, 074, 082, 083, 090.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** Unmapped `@theme` targets, unused tokens and comment drift.
- **Verified problem:** As listed in 03 DS-006/012/013/021/022 and 04a LAY-010. Re-confirm with a usage grep.
- **Source paths:** `src/styles/tokens.css`; the `@theme` block in `src/app/globals.css`.
- **Required context:** Default.
- **Proposed approach:** Remove or define each item after a usage grep, and fix the comment drift.
- **Scope / Exclusions:** Tokens only; nothing still referenced is removed.
- **Dependencies:** TOKEN-002, TOKEN-001.
- **Concurrent conflicts:** none.
- **Required tests:** `check:css-vars` (extended); `test:token-baseline`.
- **Acceptance criteria:** TOKEN-002 reports 0 unresolved values, and computed anchors are identical.
- **Browser / Visual / Rollback / DoD:** Default.

### TOKEN-005 — `cn()` class-group verification
- **Primary:** SP-04. **Supporting:** SP-03.
- **Audit IDs:** DS-018. **MASTER:** MASTER-079.
- **Classification:** VERIFICATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** `src/lib/cn.ts` uses tailwind-merge without custom class groups.
- **Verification objective:** Check whether custom utilities (`h-control`, `text-2xs`, token colors) are wrongly de-duplicated by `cn()`.
- **Source paths:** `src/lib/cn.ts` (change only if a conflict is reproduced).
- **Required context:** Default.
- **Proposed approach:** Merge-case checks in a node one-off or a small spec.
- **Scope / Exclusions:** `cn.ts` only.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** The reproduction case, if any.
- **Acceptance criteria:** Either the conflict is reproduced and fixed with a test, or it is recorded as `NOT_APPLICABLE`.
- **Browser / Visual / Rollback / DoD:** Default.

### THEME-002 — Tokenize role-equivalent white utilities
- **Primary:** SP-05. **Supporting:** SP-04, SP-08.
- **Audit IDs:** DS-004. **MASTER:** MASTER-066.
- **Classification:** IMPLEMENTATION, done in 4 batches. **Priority:** P2. **Effort:** M. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_CURRENT. About 100 `bg-white`, `text-white` or `border-white` matches in 24 files (toolbar 15, bet-slip-panel 14, markets drawer 12, stream widget 10, left skeleton 10).
- **Current implementation:** Literal white utilities, which a brand palette cannot change.
- **Verified problem:** Blocks per-client theming of surfaces and on-nav text.
- **Source paths, by batch:**
  - **A:** sidebar and skeletons (card components excluded).
  - **B:** right rail and bet slip.
  - **C:** dashboard, excluding the toolbar.
  - **D:** toolbar family (PH-05).
- **Required context:** Default, plus the THEME-001 output and [README §10](README.md#10-technical-safeguards).
- **Proposed approach:**
  - Map `bg-white` to `bg-surface-main`, `text-white` to `text-text-on-nav`, and so on, **only where the role should follow the brand**.
  - Keep fixed whites (for example text over photos) and list them.
- **Scope:** One batch per approved change set.
- **Exclusions:** Batch D waits for P8 ACCEPTED. Card components wait until P8 settles.
- **Dependencies:** THEME-001. Batch B also needs ACCESS-004. Batch D needs ARC-001 and P8 ACCEPTED.
- **Concurrent conflicts:** `bet-slip-panel.tsx` (batch B); the toolbar family (batch D).
- **Required tests, per batch:** `test:token-baseline` (identical); `test:reference-compare`; THEME-001 probe re-run.
- **Browser verification:** Probe recolor plus a default-theme visual check for each batch.
- **Acceptance criteria:** The default theme has identical computed colors, and the probe recolors the whole batch.
- **Visual / Rollback / DoD:** Default. The task is COMPLETED only after batch D.

### THEME-003 — Single brand configuration source
- **Primary:** SP-05. **Supporting:** SP-02, SP-12.
- **Audit IDs:** SEO-001, SEO-006. **MASTER:** MASTER-140, MASTER-144.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_CURRENT for the layout facts: `layout.tsx` line ~13 has `title: "Sportbook"` and line ~19 has `data-theme="default"`. The route rendering mode (`/` Static, prerendered) is HISTORICAL from 06A.2.
- **Current implementation:** The brand name, theme attribute and favicon (`src/app/favicon.ico`) are hard-coded.
- **Verified problem:** There is no single brand source.
- **Source paths:** New `src/config/branding.ts`; `src/app/layout.tsx`.
- **Required context:** Default, plus [decisions.md OD-10](decisions.md#od-10--brand-selection-mechanism) and `node_modules/next/dist/docs/app/guides/environment-variables.md`.
- **Proposed approach (default recommendation, option 1):**
  - The brand ID comes from a server-only env value at build time, falling back to `default`.
  - `layout.tsx` reads `data-theme`, the title and description, and icons from `branding.ts`.
  - Client components receive the brand only as props, never through `NEXT_PUBLIC_*`.
- **Scope:** `branding.ts` and `layout.tsx`.
- **Exclusions:** No second brand, no palette, no runtime switcher.
- **Dependencies:** **OD-10** and THEME-001.
- **Concurrent conflicts:** none.
- **Required tests:** SSR HTML (inspected via CDP) has the same `data-theme` and title for `default`; no hydration warnings in the console.
- **Browser verification:** Default-theme visual check.
- **Acceptance criteria:** Default output equivalent to today's. If OD-10 picks option 2, a production-build spike is run only with the owner's yes.
- **Visual / Rollback / DoD:** Default.

### DOC-004 — Theme onboarding guide
- **Primary:** SP-15. **Supporting:** SP-05.
- **Audit IDs:** none. **MASTER:** none.
- **Classification:** IMPLEMENTATION (documentation). **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** n/a.
- **Current implementation:** none.
- **Verified problem:** There is no client onboarding procedure.
- **Source paths:** New `docs/remediation/theme-onboarding.md`.
- **Required context:** Default, plus the THEME-001 output and [decisions.md OD-01 and OD-10](decisions.md).
- **Proposed approach:** Document the steps: one brand CSS file, one config entry, assets in `public/assets/brands/<id>/`, a per-brand contrast check, and default-theme regression checks.
- **Scope / Exclusions:** Documentation only.
- **Dependencies:** THEME-001, TOKEN-001, THEME-003.
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Acceptance criteria:** A new brand needs only one CSS file, one config entry and its assets.
- **Browser / Visual / Rollback / DoD:** Default.

---

## PH-04 — Reliability and Next.js boundaries

### NEXT-002 — Hydration-safe storage reads
- **Primary:** SP-02. **Supporting:** SP-11.
- **Audit IDs:** ARCH-009, SEC-005, LAY-020, ARCH-010, SEC-013. **MASTER:** MASTER-003, MASTER-002.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Medium.
- **Evidence status:** ARCH-009 / SEC-005 are VERIFIED_CURRENT: [`right-rail-mobile-app-widget.tsx`](../../src/components/layout/right-rail-mobile-app-widget.tsx) line ~35 has `useState(() => readMobileAppPromoDismissed())`. ARCH-010 is historical.
- **Current implementation:** `localStorage` is read during the first render, which causes a hydration mismatch (reproduced in 04B).
- **Verified problem:** A console hydration warning after reload once the promo has been dismissed.
- **Source paths:** The promo widget; the coupon initializer in `bet-slip-provider.tsx`.
- **Required context:** Default, plus 04b ARCH-009 / LAY-020.
- **Proposed approach:** Start with a state equal to the server render, then read storage in a mount effect.
- **Scope / Exclusions:** These two initializers only.
- **Dependencies:** TEST-001.
- **Concurrent conflicts:** none known; check at the gate.
- **Required tests:** Extend `right-rail-mobile-app.spec` with a console-warning check; `bet-slip-save-load`.
- **Browser verification:** Reload with the promo dismissed and check for a promo flash.
- **Visual restrictions:** A brief flash must be measured and either accepted or masked.
- **Acceptance criteria:** No hydration warning, and save/load stays green.
- **Rollback / DoD:** Default.

### REL-001 — Coupon storage validation
- **Primary:** SP-11. **Supporting:** SP-07.
- **Audit IDs:** DATA-009, SEC-003, SEC-004, ARCH-018. **MASTER:** MASTER-001. SEC-011 is in the same MASTER cluster but is **not** part of this task (OD-12).
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** [`bet-slip-storage.ts`](../../src/lib/bet-slip-storage.ts) checks only `Array.isArray(selections)`, and writes are not wrapped in try/catch.
- **Verified problem:** Malformed stored items, and `setItem` throwing an error, are not handled.
- **Source paths:** `src/lib/bet-slip-storage.ts`; new edge-case specs.
- **Required context:** Default.
- **Proposed approach:** Validate each `BetSelection` field and drop invalid entries; wrap writes and clears in try/catch.
- **Scope / Exclusions:** The storage library only. No new schema library.
- **Dependencies:** NEXT-002.
- **Concurrent conflicts:** none.
- **Required tests:** Malformed JSON, invalid items and a throwing `setItem` (via `addInitScript`); `bet-slip-save-load`.
- **Acceptance criteria:** All edge cases are handled and save/load is green.
- **Browser / Visual / Rollback / DoD:** Default.

### REL-002 — Markets drawer storage key and validation
- **Primary:** SP-11. **Supporting:** none.
- **Audit IDs:** ARCH-011, SEC-009, SEC-010, SEC-014. **MASTER:** MASTER-004.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** `event-markets-drawer.tsx` uses a storage key without a prefix and does not validate what it reads.
- **Verified problem:** The key can collide with others, and stored data is trusted as-is.
- **Source paths:** `src/components/dashboard/event-markets-drawer.tsx`.
- **Required context:** Default.
- **Proposed approach:** Use a `sportbook:` key prefix, migrate the old key once, and validate the shape.
- **Scope / Exclusions:** Drawer storage only.
- **Dependencies:** none.
- **Concurrent conflicts:** none known.
- **Required tests:** The drawer specs, plus a migration case.
- **Acceptance criteria:** The old key migrates, and invalid data falls back to the default state.
- **Browser / Visual / Rollback / DoD:** Default.

### NEXT-001 — Error and not-found handling
- **Primary:** SP-02. **Supporting:** SP-11, SP-12.
- **Audit IDs:** SEC-006, ARCH-013, QA-006, SEC-019, LAY-013, LAY-014, SEO-005. **MASTER:** MASTER-008, 136, 093, 094, 143.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** M. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_HISTORICAL. In 08B, `src/app` contained only `layout.tsx`, `page.tsx`, `en/live/[matchId]/page.tsx`, `globals.css` and `favicon.ico`, so there is still no error, not-found or global-error file.
- **Current implementation:** No error boundaries. An unknown `matchId` is not a 404. The live route has a null Suspense fallback.
- **Verified problem:** Unhandled errors and wrong status codes.
- **Source paths:** New `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx`; `src/app/en/live/[matchId]/page.tsx`.
- **Required context:** Default, plus the Next 16 docs in `node_modules/next/dist/docs` for error and not-found handling.
- **Proposed approach:**
  - Build the new screens with the existing tokens and message keys.
  - Call `notFound()` for an unknown `matchId`.
  - Use the existing skeleton as the Suspense fallback.
- **Scope / Exclusions:** These routes only; the shell is not touched.
- **Dependencies:** none.
- **Concurrent conflicts:** `en.json` keys are additive only.
- **Required tests:** A 404 spec for an unknown match; a manual check of the error boundary.
- **Browser verification:** Visual check of the new screens.
- **Visual restrictions:** New screens only. Existing pages stay unchanged.
- **Acceptance criteria:** An unknown match returns 404, and the error boundary renders.
- **Rollback / DoD:** Default.

### I18N-001 — Move hard-coded English to messages
- **Primary:** SP-12. **Supporting:** SP-09.
- **Audit IDs:** A11Y-015, A11Y-016, UX-003, DATA-011. **MASTER:** MASTER-023, 024, 151, 054.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** Hard-coded strings: the `SbButton` loading label, the "Express day" `aria-label` and the live-route fallback copy.
- **Verified problem:** Strings bypass i18n.
- **Source paths:** `sb-button.tsx`; the express section; the live route; `src/messages/en.json` (additive).
- **Required context:** Default (the i18n lock `common.normal.*`).
- **Proposed approach:** Add keys only; shared labels go under `common.normal.*`.
- **Scope / Exclusions:** Only the listed strings; no rewording.
- **Dependencies:** none. Check that P8 is not editing `en.json`.
- **Concurrent conflicts:** `en.json` is shared with P8, and the express section is shared with P8.41. Confirm at the gate.
- **Required tests:** The affected specs.
- **Acceptance criteria:** The strings resolve through `t()` and the rendered copy is identical.
- **Browser / Visual / Rollback / DoD:** Default.

### OPT-001 — Hero image in the initial render with `priority`
- **Primary:** SP-10. **Supporting:** SP-02.
- **Audit IDs:** PERF-001. **MASTER:** MASTER-100.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL (06A.1 confirmed inefficiency).
- **Current implementation:** The first hero slide image is not server-rendered with `priority`.
- **Verified problem:** The LCP image is delayed.
- **Source paths:** The hero carousel and banner components.
- **Required context:** Default, plus 06a1 PERF-001.
- **Proposed approach:** Render the first slide on the server with `priority`.
- **Scope / Exclusions:** The first slide only; no carousel redesign.
- **Dependencies:** none. **Verification needs a production build, so the owner must say yes first.**
- **Concurrent conflicts:** none.
- **Required tests:** `main-hero-*` specs.
- **Browser verification:** CDP trace on a production build.
- **Acceptance criteria:** The LCP element is the preloaded hero image, with no visual change.
- **Visual / Rollback / DoD:** Default.

---

## PH-05 — Active feature closure (only after P8.37–P8.40 are ACCEPTED)

### ARC-001 — Toolbar component boundary review
- **Primary:** SP-01. **Supporting:** SP-03.
- **Audit IDs:** none (scope: toolbar family). It is a prerequisite for QA-005. **MASTER:** none (enables MASTER-119).
- **Classification:** VERIFICATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** Not yet assessed; under active development.
- **Current implementation:** `match-dashboard-toolbar.tsx` (866 lines on 2026-12-21), `toolbar-dropdown.tsx`, `toolbar-nested-flyout.tsx`, `SbScrollSelect`, `SbPopoverCard`.
- **Verification objective:** Find duplicated dropdown and flyout behaviour, and propose stable `data-ui` hooks for TEST-003.
- **Source paths:** read only.
- **Required context:** Default, plus the P8.37–P8.40 manifest entries.
- **Proposed approach:** Build a responsibility map. Recommend consolidation only where behaviour is duplicated.
- **Scope / Exclusions:** No code changes. No size-based splitting.
- **Dependencies:** **P8.37–P8.40 ACCEPTED**.
- **Concurrent conflicts:** The toolbar family; P8 turns only until then.
- **Required tests:** none.
- **Acceptance criteria:** A map with recommendations, recorded in progress.
- **Browser / Visual / Rollback / DoD:** Default.

### TEST-003 — Toolbar dropdown and flyout specs
- **Primary:** SP-13. **Supporting:** SP-08.
- **Audit IDs:** QA-005, QA-012. **MASTER:** MASTER-119, MASTER-124.
- **Classification:** IMPLEMENTATION (tests). **Priority:** P2. **Effort:** M. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** The toolbar has no dropdown or flyout specs.
- **Verified problem:** The newest UI has no regression protection.
- **Source paths:** New toolbar specs.
- **Required context:** Default, plus the ARC-001 output.
- **Proposed approach:** Cover open on hover and focus, flyout placement above/below with viewport clamping, Escape, the close timer (`page.clock`), and the all-sports menu.
- **Scope / Exclusions:** Tests only.
- **Dependencies:** ARC-001.
- **Concurrent conflicts:** Toolbar files (read only).
- **Required tests:** The new specs on `desktop-reference`.
- **Acceptance criteria:** The specs are green and use stable `data-ui` hooks.
- **Browser / Visual / Rollback / DoD:** Default.

---

## PH-06 — Data ownership and code hygiene

### FDATA-001 — Remove client JSON imports
- **Primary:** SP-07. **Supporting:** SP-02.
- **Audit IDs:** ARCH-002, DATA-007, DATA-002. **MASTER:** MASTER-009, MASTER-047.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** M. **Regression risk:** Medium.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** Some client modules import `src/data/**` directly, and the SPORTS count is hard-coded.
- **Verified problem:** Bypasses the service seam, which would complicate a later API swap.
- **Source paths:** The importer list is built at the gate; `src/services/home-page.service.ts`; the repositories.
- **Required context:** Default, plus 02 ARCH-002 and 05 DATA-007.
- **Proposed approach:** Pass data as props from the service. Move the count into data. **Preserve the existing repository seam.**
- **Scope:** The listed importers.
- **Exclusions:** No HTTP client, schemas, query library or adapters.
- **Dependencies:** P8 work on the data and shell files must be paused.
- **Concurrent conflicts:** `dashboard-feed.json`, `sports-menu.json` and the shells (active P8).
- **Required tests:** `test:layout`, `test:integration` and the section specs, all unchanged.
- **Acceptance criteria:** No `src/data` imports remain in client modules, and all specs are green.
- **Browser / Visual / Rollback / DoD:** Default.

### FDATA-002 — Single odds formatter
- **Primary:** SP-07. **Supporting:** SP-03.
- **Audit IDs:** DATA-005. **MASTER:** MASTER-050.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** Duplicated odds formatting.
- **Verified problem:** Formatting can drift between places.
- **Source paths:** A new function in `src/lib/`, and its call sites.
- **Required context:** Default.
- **Proposed approach:** One function; output identical for the existing values.
- **Scope / Exclusions:** Formatting only.
- **Dependencies:** none.
- **Concurrent conflicts:** The express panel (P8.41) may be a call site; check at the gate.
- **Required tests:** Text checks of rendered odds.
- **Acceptance criteria:** Identical rendered odds everywhere.
- **Browser / Visual / Rollback / DoD:** Default.

### FDATA-003 — Express outcome key
- **Primary:** SP-07. **Supporting:** SP-13.
- **Audit IDs:** DATA-017. **MASTER:** MASTER-060.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL. 08C confirmed that the selection `id` is `eventId-outcomeId`; the stored outcome-key field is not yet verified.
- **Current implementation:** The express add may store the market key as the outcome key.
- **Verified problem:** Pending the check at the gate.
- **Source paths:** `src/components/dashboard/express-day-panel.tsx`.
- **Required context:** Default.
- **Proposed approach:** Fix the key only if it affects identity or de-duplication, and extend the TEST-001 assertions.
- **Scope / Exclusions:** The add mapping only.
- **Dependencies:** TEST-001.
- **Concurrent conflicts:** P8.41 is editing the same file. Wait until it is committed or ACCEPTED.
- **Required tests:** TEST-001 specs plus a de-duplication case.
- **Acceptance criteria:** Identity and de-duplication are proven by tests.
- **Browser / Visual / Rollback / DoD:** Default.

### NEXT-003 — Remove unnecessary `"use client"`
- **Primary:** SP-02. **Supporting:** none.
- **Audit IDs:** ARCH-017. **MASTER:** MASTER-042.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** Some modules declare `"use client"` without needing to.
- **Verified problem:** Unneeded client boundaries.
- **Source paths:** The list from ARCH-017, re-verified at the gate.
- **Required context:** Default.
- **Proposed approach:** Remove the directive only where the module has no hooks, events or browser APIs and is not needed as a client boundary.
- **Scope / Exclusions:** Directives only, and not in files under active development.
- **Dependencies:** none.
- **Concurrent conflicts:** Skip active-P8 files.
- **Required tests:** typecheck; `test:layout`.
- **Acceptance criteria:** Specs green, with no runtime errors.
- **Browser / Visual / Rollback / DoD:** Default.

### REACT-001 — Dead code and type hygiene
- **Primary:** SP-03. **Supporting:** none.
- **Audit IDs:** ARCH-007, ARCH-016, QA-014. **MASTER:** MASTER-036, 041, 126.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL. Lint had 3 warnings in 07.
- **Current implementation:** A type lives in a client provider; the unused `ExpressDayBundle`; an unused `IconPlayerPlayFilled`; 2 `no-img-element` warnings.
- **Verified problem:** Code hygiene only.
- **Source paths:** The provider type file, `types/sportbook.ts`, `event-row.tsx`, `sidebar-sport-icon.tsx`.
- **Required context:** Default.
- **Proposed approach:** Move the type, remove dead code, and add justified suppressions per PERF-005.
- **Scope / Exclusions:** The listed items only.
- **Dependencies:** none.
- **Concurrent conflicts:** none known.
- **Required tests:** lint with 0 warnings; typecheck.
- **Acceptance criteria:** 0 lint warnings, with no behaviour change.
- **Browser / Visual / Rollback / DoD:** Default.

### OPT-003 — Unreferenced SVG cleanup
- **Primary:** SP-10. **Supporting:** SP-04.
- **Audit IDs:** PERF-003. **MASTER:** MASTER-102.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL (25 runtime SVGs with no literal reference).
- **Current implementation:** Unused assets in `public/`.
- **Verified problem:** Dead assets.
- **Source paths:** `public/assets/**`.
- **Required context:** Default.
- **Proposed approach:** Before deleting, check CSS `mask-image` uses and data-driven paths.
- **Scope / Exclusions:** Only assets confirmed unused. Nothing in `references/` is touched.
- **Dependencies:** none.
- **Concurrent conflicts:** P8 may add assets; re-scan at the gate.
- **Required tests:** No asset 404s in specs; visual spot check.
- **Acceptance criteria:** No missing assets.
- **Browser / Visual / Rollback / DoD:** Default.

---

## PH-07 — Revalidation, measurement and release readiness

### CSS-001 — Layout revalidation at the current tree
- **Primary:** SP-06. **Supporting:** SP-13.
- **Audit IDs:** LAY-002, DS-011, LAY-006, LAY-008, LAY-009, LAY-011, LAY-012, LAY-017, QA-009. **MASTER:** MASTER-010, 086, 088, 089, 091, 092, 097, 121.
- **Classification:** VERIFICATION. **Priority:** P2. **Effort:** M. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL (04B).
- **Current implementation:** n/a.
- **Verification objective:** Replay the 04B viewport matrix (1920, 1440, 1366, 1280, 1024, 768, 390, 360). The results feed OD-04 and OD-08.
- **Source paths:** read only.
- **Required context:** Default, plus 04b.
- **Proposed approach:** CDP measurement; `test:layout`; `test:reference-compare`.
- **Scope / Exclusions:** Measurement only.
- **Dependencies:** PH-03 complete, and P8 ACCEPTED.
- **Concurrent conflicts:** none.
- **Required tests:** As above.
- **Acceptance criteria:** Every listed ID gets a current status.
- **Browser / Visual / Rollback / DoD:** Default.

### OPT-002 — Performance re-baseline
- **Primary:** SP-10. **Supporting:** none.
- **Audit IDs:** PERF-002, 004, 006, 007, 008, 009, 010, 011, 013, 016, 017, 019; ARCH-020. **MASTER:** MASTER-101, 103–109, 111, 113–115, 044.
- **Classification:** VERIFICATION. **Priority:** P3. **Effort:** M. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL (06A.1 / 06A.2).
- **Current implementation:** n/a.
- **Verification objective:** Replay the 06A.2 method. An item becomes a task only if it is measured as significant.
- **Source paths:** read only.
- **Required context:** Default, plus 06a2.
- **Proposed approach:** Production build plus CDP traces.
- **Scope / Exclusions:** Measurement only.
- **Dependencies:** PH-06; the owner's build approval; a tree the owner has committed (the agent does not commit).
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Acceptance criteria:** A measured status for each ID.
- **Browser / Visual / Rollback / DoD:** Default.

### ACCESS-006 — Real-Chrome checks and conditional alt text
- **Primary:** SP-09. **Supporting:** SP-13.
- **Audit IDs:** A11Y-018, A11Y-019, A11Y-020, SEO-009. **MASTER:** MASTER-025, 026, 027, 147.
- **Classification:** VERIFICATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** n/a.
- **Verification objective:** Confirm:
  - The skip link is visible on focus.
  - The two-Escape odds-change case.
  - Every `alt=""` image has an adjacent accessible name.
- **Source paths:** read only.
- **Required context:** Default, plus 06c2 and 06c1 SEO-009.
- **Proposed approach:** Playwright Chromium with CDP.
- **Scope / Exclusions:** Verification only.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** none new.
- **Acceptance criteria:** Each ID is resolved, or reopened with evidence.
- **Browser / Visual / Rollback / DoD:** Default.

### ACCESS-007 — Small semantic fixes
- **Primary:** SP-09. **Supporting:** SP-03, SP-08.
- **Audit IDs:** A11Y-012, A11Y-013, A11Y-021. **MASTER:** MASTER-021, 022, 028.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** No `aria-pressed` on the LIVE All/stream controls; `blur()` after collapse; unnamed scroll areas.
- **Verified problem:** Minor semantic gaps.
- **Source paths:** The live menu header, the collapse button and the scroll area.
- **Required context:** Default.
- **Proposed approach:** Add `aria-pressed`, remove the `blur()`, and add accessible names.
- **Scope / Exclusions:** Attributes only.
- **Dependencies:** ACCESS-001.
- **Concurrent conflicts:** none known.
- **Required tests:** Left-sidebar specs.
- **Acceptance criteria:** Attributes present, with no visual change.
- **Browser / Visual / Rollback / DoD:** Default.

### TEST-004 — Calendar and time-filter UI smoke test
- **Primary:** SP-13. **Supporting:** SP-08.
- **Audit IDs:** QA-008. **MASTER:** MASTER-120.
- **Classification:** IMPLEMENTATION (tests). **Priority:** P3. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** The calendar and filter have no spec.
- **Verified problem:** No coverage.
- **Source paths:** A new spec.
- **Required context:** Default.
- **Proposed approach:** Open the filter, select a period, close it with Escape.
- **Scope / Exclusions:** UI only. Whether the filter affects data waits for OD-03.
- **Dependencies:** none (data part: OD-03).
- **Concurrent conflicts:** If the filter is inside the toolbar, wait for P8; check at the gate.
- **Required tests:** The new spec.
- **Acceptance criteria:** Green on `desktop-reference`.
- **Browser / Visual / Rollback / DoD:** Default.

### REL-003 — Dependency advisory snapshot
- **Primary:** SP-11. **Supporting:** SP-14.
- **Audit IDs:** SEC-008, SEC-016. **MASTER:** MASTER-130, MASTER-133.
- **Classification:** VERIFICATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** No advisory or update policy.
- **Verification objective:** Get a current advisory status.
- **Source paths:** none changed.
- **Required context:** Default.
- **Proposed approach:** Run `npm audit --omit=dev` read-only and record the result. The owner chooses Dependabot or Renovate.
- **Scope / Exclusions:** No installs and no lockfile changes.
- **Dependencies:** none.
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Acceptance criteria:** The result and the owner's choice are recorded.
- **Browser / Visual / Rollback / DoD:** Default.

### CI-002 — Pin the Node engine
- **Primary:** SP-14. **Supporting:** none.
- **Audit IDs:** SEC-015. **MASTER:** MASTER-132.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL.
- **Current implementation:** CI uses `lts/*`, and there is no `engines` field or `.nvmrc`.
- **Verified problem:** The Node version can drift.
- **Source paths:** The `engines` field in `package.json`; a new `.nvmrc`.
- **Required context:** Default.
- **Proposed approach:** Pin the version that matches CI.
- **Scope / Exclusions:** No dependency changes.
- **Dependencies:** CI-001.
- **Concurrent conflicts:** none.
- **Required tests:** `npm ci` dry check; CI observed by the owner.
- **Acceptance criteria:** Both files are consistent with CI.
- **Browser / Visual / Rollback / DoD:** Default.

### DOC-003 — `AGENTS.md` drift
- **Primary:** SP-15. **Supporting:** SP-04.
- **Audit IDs:** DS-007, DS-010. **MASTER:** MASTER-069, MASTER-072.
- **Classification:** IMPLEMENTATION (rules documentation). **Priority:** P2. **Effort:** S. **Regression risk:** Low.
- **Evidence status:** VERIFIED_HISTORICAL. The Git boundaries text is now known to be outdated: the project is tracked and HEAD is `56e01ec`.
- **Current implementation:** `AGENTS.md` sections on Git boundaries, the P8 checkpoint, the primary-emphasis hex and the header figures.
- **Verified problem:** Documentation drift.
- **Source paths:** `AGENTS.md`.
- **Required context:** Default, plus [decisions.md OD-07](decisions.md).
- **Proposed approach:** Targeted corrections only.
- **Scope / Exclusions:** No rule changes beyond the corrections.
- **Dependencies:** **OD-07**, plus the owner's approval because this is a rules file.
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Acceptance criteria:** Facts match the current tree.
- **Browser / Visual / Rollback / DoD:** Default.

### DOC-005 — Step 08 generator tooling disposition
- **Primary:** SP-15. **Supporting:** none.
- **Audit IDs:** none. **MASTER:** none.
- **Classification:** IMPLEMENTATION. **Priority:** P3. **Effort:** XS. **Regression risk:** Low.
- **Evidence status:** VERIFIED_CURRENT. `scripts/generate-step08-roadmap.mjs` and `scripts/step08-roadmap-template.md` are tracked as of `56e01ec`.
- **Current implementation:** One-off generator tooling in `scripts/`.
- **Verified problem:** Unclear ownership of these files.
- **Source paths:** The two script files.
- **Required context:** Default.
- **Proposed approach:** Move them to `scripts/audit/` with a README, or delete them, as the owner chooses.
- **Scope / Exclusions:** These files only.
- **Dependencies:** DOC-001.
- **Concurrent conflicts:** none.
- **Required tests:** none.
- **Acceptance criteria:** The owner's choice is applied.
- **Browser / Visual / Rollback / DoD:** Default.

---

## Follow-up tasks (outside the 44-task baseline)

These items are **approved remediation work** discovered after PH-02 closure. They are **not** counted in the phase totals or priority rollup below. IDs are stable; do not renumber canonical tasks.

### FOLLOWUP-001 — Bet-slip last selection remove control pointer obstruction
- **Primary:** SP-06. **Supporting:** SP-08, SP-09, SP-13.
- **Audit IDs:** S-006 session finding (post ACCESS-001). **MASTER:** none.
- **Classification:** IMPLEMENTATION. **Priority:** P2. **Effort:** XS. **Regression risk:** Low (bet-slip panel layout gate only).
- **Evidence status:** VERIFIED_CURRENT (2026-12-21, Playwright pointer + hit-test).
- **Verified problem:** With one logical selection but two painted slip rows during leave animation, `open={!hasTicket}` expanded the embedded favorite band and blocked pointer hits on the remaining remove control (`elementFromPoint` → `div.pt-2`); keyboard remove still worked.
- **Source paths:** [`src/components/bet-slip/bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx); [`tests/bet-slip-empty-state-visibility.spec.ts`](../../tests/bet-slip-empty-state-visibility.spec.ts) (FOLLOWUP-001 describe).
- **Proposed approach:** Gate embedded favorite visibility on active + rendered selection counts and `leavingIds`; minor slip tabpanel spacing; pointer regression spec (no `force`, no JS click forwarding).
- **Scope / Exclusions:** No `SmoothCollapse` inert changes; no z-index escalation; no hiding favorite widget; mobile/tablet sheets without `favoriteBetsFeed` — pointer remove only there.
- **Dependencies:** ACCESS-001 ✔, TEST-002 ✔ (stage 1 baseline preserved).
- **Required tests:** `bet-slip-empty-state-visibility` FOLLOWUP-001 @ desktop / tablet / mobile-reference; scenario E pointer path @ desktop.
- **Browser verification:** 1920×1080 (favorite band + pointer); 768×1024 and 390×844 sheet remove path; normal motion in FOLLOWUP describe; reduced motion covered by TEST-002 serial suite.
- **Acceptance criteria:** Last selection removable via normal Playwright `click()` with favorite band visible on desktop; two-remove flow stable; keyboard remove preserved; no unrelated visual/token changes.
- **Rollback / Definition of Done:** Default.

---

## Register summary

- **Phases:** PH-01 7 · PH-02 5 · PH-03 9 · PH-04 6 · PH-05 2 · PH-06 6 · PH-07 9 · **total 44**.
- **Follow-up (additive):** FOLLOWUP-001 (see above; **not** included in 44).
- **Priority:** P0 0 · P1 8 · P2 21 · P3 15.
- **Classification:** 35 IMPLEMENTATION · 9 VERIFICATION. The verification tasks are TEST-002, UIUX-001, THEME-001, TOKEN-005, ARC-001, CSS-001, OPT-002, ACCESS-006 and REL-003.
