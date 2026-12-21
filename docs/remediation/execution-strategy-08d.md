# Step 08D — Hybrid Specialist-Wise Execution Strategy

**Status:** Materialized 2026-12-21 (Step 08D). This is an **execution view** of the existing backlog—not a second register.

**Canonical task definitions:** [master-task-register.md](master-task-register.md) (44 tasks + [follow-up FOLLOWUP-001](master-task-register.md#follow-up-tasks-outside-the-44-task-baseline)).

**Live status:** [implementation-progress.md](implementation-progress.md).

**Dependencies:** [dependency-matrix.md](dependency-matrix.md).

**Specialists:** [specialist-ownership.md](specialist-ownership.md).

---

## 1. Purpose

Reorganize remediation execution by **specialist workstreams** and **reviewable batches** while respecting:

- Hard technical dependencies and shared-file conflicts (P8 toolbar, express, bet-slip).
- Owner objectives: maintainable architecture, tokens/multi-brand, reference UI preservation, regression protection.
- **One task IN_PROGRESS per session** ([README §6](README.md#6-task-execution-workflow)).

Do not reload all 13 audit reports; cite register rows and open audits only when a task names them.

---

## 2. Verified baseline (2026-12-21)

| Metric | Value |
|--------|--------|
| Canonical tasks | 44 |
| Completed (canonical) | DOC-002, TEST-001, CI-001, ACCESS-001, TEST-002 |
| Follow-up | FOLLOWUP-001 **COMPLETED** (additive, not in 44) |
| READY / NOT_STARTED / BLOCKED | See progress dashboard |

**Adopted execution tracks (Step 08D):**

1. **Parallel now:** PH-02 completion (ACCESS-004 → ACCESS-002/003) **and** THEME-001 (read-only CDP).
2. **Git gate:** Record `git rev-parse HEAD` and `git status` at every task gate; resolve dirty `bet-slip-panel.tsx` / `smooth-collapse.tsx` before ACCESS-004 when those changes belong to completed FOLLOWUP-001 + ACCESS-001 work.

---

## 3. Specialist workstreams

| ID | Specialists | Focus | Start when |
|----|-------------|-------|------------|
| WS-01 | SP-13, SP-14, SP-15 | QA, CI, traceability docs | DOC-001, TEST-005 parallel |
| WS-02 | SP-01, SP-02, SP-03 | Next boundaries, hygiene, toolbar | ARC-001 after P8 toolbar ACCEPTED |
| WS-03 | SP-05, SP-04 | Theme probe + token hygiene | **THEME-001 now**; TOKEN-001 after probe |
| WS-04 | SP-06, SP-08, SP-09 | Layout, UX evidence, a11y | **ACCESS-004 now** |
| WS-05 | SP-07 | Data seam hygiene | FDATA-002 when clean; FDATA-001/003 after P8 |
| WS-06 | SP-10, SP-11 | Perf, storage, security | REL-002, NEXT-001 parallel |
| WS-07 | SP-12, SP-13, SP-14, SP-15 | i18n, release QA | PH-07 tail |

---

## 4. Implementation batches

| Batch | Owner | Tasks | Notes |
|-------|--------|-------|-------|
| **B-09D-01** | SP-09 | ACCESS-004, ACCESS-002, ACCESS-003 | Slip dialog trap; scroll-select Escape; champ `aria-hidden` |
| **B-09D-02** | SP-05 | THEME-001 | CDP only → [evidence/theme-001.json](evidence/theme-001.json) |
| **B-09D-03** | SP-04 | TOKEN-002, TOKEN-004 | Parallel with WS-03/04 |
| **B-09D-04** | SP-09, SP-08 | ACCESS-005, ACCESS-007, UIUX-001 | Skip link may need owner OK |
| **B-09D-05** | SP-04, SP-05 | TOKEN-001, TOKEN-003, THEME-002 A–C | After THEME-001; batch B after ACCESS-004 |
| **B-09D-06** | SP-01, SP-13 | ARC-001, TEST-003, THEME-002 D | Blocked: P8 toolbar ACCEPTED |

---

## 5. Recommended next tasks

1. ACCESS-004 (unblocks THEME-002 batch B)  
2. THEME-001 (unblocks TOKEN-001)  
3. ACCESS-002 or ACCESS-003 (parallel PH-02, separate files)

**Full ordered table (39 remaining canonical tasks):** see Step 08D plan §13 in project records; order column in [dependency-matrix §2](dependency-matrix.md#2-task-dependency-table).

---

## 6. Ordering corrections (vs phase-only waterfall)

| Change | Rationale |
|--------|-----------|
| THEME-001 ∥ PH-02 | Only depends DOC-002 ✔; verification-only |
| Interleave PH-04/06 READY hygiene | Parallel-safe per matrix §6 |
| THEME-002 batch B after ACCESS-004 | Hard edge (bet-slip area) |
| ARC-001 / FDATA-001 after P8 | Active development conflict |

---

## 7. Owner decision checkpoints

| ID | Blocks | Action |
|----|--------|--------|
| **[OD-10](decisions.md#od-10--brand-selection-mechanism)** | THEME-003, DOC-004 | Approve **one build per client** (recommended) before brand config code |
| **[OD-07](decisions.md)** | DOC-003 | Approve `AGENTS.md` edits |
| **Build approval** | OPT-001, OPT-002, `check` build | Per turn, owner says yes |

UIUX-001 supplies evidence briefs for OD-03, OD-08, OD-09, OD-11–13—does not replace owner sign-off.

---

## 8. Tracked findings (not backlog tasks)

| Finding | Status |
|---------|--------|
| Tooltip-on-focus flake (`bet-slip-panel-chrome`) | Intermittent; root cause unconfirmed |
| FOLLOWUP-001 pointer obstruction | **COMPLETED** |

---

## 9. Reusable execution prompt

```text
Remediation execute — [TASK_ID or Batch B-09D-XX]
Role: [Primary SP-XX per specialist-ownership.md]
Read only: AGENTS.md, references/USER-CORRECTIONS.md, docs/remediation/README.md §7,
  master-task-register entry for [TASK_ID], implementation-progress row,
  dependency-matrix rows for [TASK_ID], listed source files.
Gate: git rev-parse HEAD; git status/diff on target paths; confirm issue exists;
  check P8 conflicts — stop if target files dirty unless this task owns them.
Implement: scope in register only. No next task. No build unless owner says yes.
Verify: [task required tests] + lint + typecheck + check:css-vars; record counts in progress.
Stop: completion report; suggest commit message; do not commit.
```

---

## 10. Regression protection

Per task: `npm run lint`, `npm run typecheck`, `npm run check:css-vars`; named specs; `npm run test:integration` when shell/slip changes; `test:token-baseline` / `test:reference-compare` for token work (ceilings only). No screenshot baseline updates to hide regressions.