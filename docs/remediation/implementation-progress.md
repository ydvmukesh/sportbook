# Implementation Progress

This is the central status tracker. Task definitions are in [master-task-register.md](master-task-register.md); dependencies are in [dependency-matrix.md](dependency-matrix.md). This file records only work that has actually been done.

## Dashboard

| Metric | Value |
|---|---|
| Total tasks | 44 |
| Completed | 1 (DOC-002) |
| Ready | 21 |
| In progress | 0 |
| Blocked | 6 |
| Not started (waiting on predecessor tasks) | 16 |
| Deferred | 0 |
| Verification pending | 0 |
| Already resolved / Not applicable | 0 / 0 |

_Last updated: 2026-12-21, Step 08C (documentation materialization). No application code has been changed by remediation work._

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

## Task tracking

| Task ID | Specialist | Phase | Priority | Status | Dependencies | Last Verified | Evidence |
|---|---|---|---|---|---|---|---|
| DOC-002 | SP-15 | PH-01 | P1 | COMPLETED | — | 2026-12-21 | Session S-001 below |
| TEST-001 | SP-13 | PH-01 | P1 | READY | DOC-002 ✔ | — | — (concurrent: P8.41, re-check at the gate) |
| CI-001 | SP-14 | PH-01 | P1 | READY | DOC-002 ✔ | — | — |
| TEST-002 | SP-13 | PH-01 / PH-02 | P2 | NOT_STARTED | TEST-001 (stage 1); stage 2 runs inside ACCESS-001 | — | — |
| DOC-001 | SP-15 | PH-01 | P1 | READY | DOC-002 ✔ | — | — (generator and errata **not** executed) |
| TEST-005 | SP-13 | PH-01 | P3 | READY | — | — | — |
| UIUX-001 | SP-08 | PH-01 | P2 | READY | DOC-002 ✔ | — | — |
| ACCESS-002 | SP-09 | PH-02 | P1 | NOT_STARTED | TEST-001 | — | — |
| ACCESS-003 | SP-09 | PH-02 | P1 | NOT_STARTED | TEST-001 | — | — |
| ACCESS-001 | SP-09 | PH-02 | P1 | NOT_STARTED | TEST-001, TEST-002 stage 1 | — | — |
| ACCESS-004 | SP-09 | PH-02 | P2 | NOT_STARTED | ACCESS-001 | — | — |
| ACCESS-005 | SP-09 | PH-02 | P2 | READY | — (`en.json` additive; check at the gate) | — | — |
| THEME-001 | SP-05 | PH-03 | P1 | READY | DOC-002 ✔ | — | — |
| TOKEN-002 | SP-04 | PH-03 | P2 | READY | — | — | — |
| TOKEN-004 | SP-04 | PH-03 | P3 | READY | — | — | — |
| TOKEN-001 | SP-04 | PH-03 | P2 | NOT_STARTED | THEME-001 | — | — |
| TOKEN-003 | SP-04 | PH-03 | P3 | NOT_STARTED | TOKEN-002, TOKEN-001 | — | — |
| TOKEN-005 | SP-04 | PH-03 | P3 | READY | — | — | — |
| THEME-002 | SP-05 | PH-03 / PH-05 | P2 | NOT_STARTED | THEME-001; batch B: ACCESS-004; batch D: ARC-001 + P8 ACCEPTED | — | — |
| THEME-003 | SP-05 | PH-03 | P2 | BLOCKED | **OD-10** (RECOMMENDED, not approved), THEME-001 | — | — |
| DOC-004 | SP-15 | PH-03 | P2 | NOT_STARTED | THEME-001, TOKEN-001, THEME-003 | — | — |
| NEXT-002 | SP-02 | PH-04 | P2 | NOT_STARTED | TEST-001 | — | — |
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
| ACCESS-007 | SP-09 | PH-07 | P3 | NOT_STARTED | ACCESS-001 | — | — |
| TEST-004 | SP-13 | PH-07 | P3 | READY | — (data part: OD-03) | — | — |
| REL-003 | SP-11 | PH-07 | P3 | READY | — | — | — |
| CI-002 | SP-14 | PH-07 | P3 | NOT_STARTED | CI-001 | — | — |
| DOC-003 | SP-15 | PH-07 | P2 | BLOCKED | **OD-07**; owner approval for `AGENTS.md` | — | — |
| DOC-005 | SP-15 | PH-07 | P3 | NOT_STARTED | DOC-001 | — | — |

**Note:** READY does not override phase order. Pick tasks in the phase order given in [dependency-matrix.md §1](dependency-matrix.md#1-phases), unless the owner says otherwise.

## Current Active Task

None. No task is IN_PROGRESS.

## Recommended Next Task

**TEST-001** (SP-13, PH-01, P1). Its dependency, DOC-002, is COMPLETED.
- **Condition:** at gate step 7, re-check the uncommitted P8.41 changes in `express-day-panel.tsx` and `express-day-section.tsx`. On 2026-12-21 they changed visual classes only; selection IDs, the add logic and `data-kind` were unchanged.
- If those files change semantically before TEST-001 starts, stop and ask the owner.
- **It will not start automatically.**
- After TEST-001, the PH-01 order is: CI-001, then TEST-002 stage 1, then DOC-001, then TEST-005 and UIUX-001. THEME-001 may be interleaved.

## Recently Completed Tasks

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
