# Sportbook Remediation — Entry Point

This folder is the source of truth for specialist-wise remediation after the audit series (01–08). Start every remediation session here. Do **not** reload all 13 audit reports. Open an audit only at the section a task cites.

For day-to-day architecture orientation (layers, routes, data flow), read [`../architecture-blueprint.md`](../architecture-blueprint.md) first.

Created in Step 08C on 2026-12-21 from the approved Step 08B plan. It covers **documentation only**: no application changes were made when it was created.

---

## 1. Objective

The goal is to remediate the verified audit findings for the Sportbook reference clone in small, verifiable tasks. Each task must:
- keep the reference-based design;
- make client-specific themes possible later;
- keep the project free of unnecessary architecture.

The roadmap these tasks come from is the [Step 08 consolidated roadmap](../audit/08-consolidated-remediation-roadmap.md). The reconciled backlog is the [master task register](master-task-register.md).

**Execution strategy (Step 08D):** Specialist workstreams, batches, and ordering corrections are in [execution-strategy-08d.md](execution-strategy-08d.md). Status remains in [implementation-progress.md](implementation-progress.md).

## 2. Project requirements and constraints

- **Preserve the existing reference-based design.** `references/USER-CORRECTIONS.md` and the P8 locks always win.
- **Preserve how the default theme looks.** Token and theme work must be pixel-identical for the default brand.
- **Support future client-specific themes.** They select the brand at the html level by overriding `--palette-*` values. Recommended mechanism: one build per client, pending [OD-10](decisions.md#od-10--brand-selection-mechanism).
- **Avoid unnecessary architecture changes.** Do not move working code. Do not add state libraries, API clients or runtime theme switchers.
- **Keep backend integration out of scope.** That excludes APIs, auth, payments, realtime updates and caching.
- **Keep future data sources possible.** Preserve the page → service → repository → JSON seam.
- **Protect concurrent feature development.** P8 visual work, currently the toolbar (P8.37–P8.40) and the express panels (P8.41), takes priority over remediation in the same files.
- **No automatic Git commits or pushes.**
- **No automatic start of the next task.**
- Run a production build (`npm run build`, or the build step of `npm run check` / `verify`) only after the owner says yes on that turn.

## 3. Current Git baseline (recorded 2026-12-21, Step 08C)

- Branch `main`, HEAD `56e01ecb4891db4726550deeb77f77ca8a3a9145`. The Step 08B baseline was `9a01362`.
- No staged changes.
- Unstaged changes: `references/user-intake/manifest.json`, `src/components/dashboard/express-day-panel.tsx`, `src/components/dashboard/express-day-section.tsx` (P8.41).
- Untracked: `references/user-intake/p8-41-express-panels.png`, plus this folder.
- Always re-record the baseline at gate step 4. Never rely on this snapshot.

## 4. Step 08B reconciliation summary

| Item | Value |
|---|---|
| Original audit findings | 191 (0 duplicates, 0 unmapped) |
| Additional reconciliation findings | 1 (S08A-001) |
| MASTER records | 157 proposed (v2); 153 in v1 `traceability.json` |
| Engineering tasks | 44 (35 implementation, 9 verification) |
| Priorities | P0 0 · P1 8 · P2 21 · P3 15 |
| Specialist roles | 15 |
| Phases | 7 |
| Dispositions | TASK 102 · PRESERVE 21 · MOCK 3 · OWNER_DECISION 21 · DEFERRED 42 · N/A 2 |
| Owner decisions | 13 (OD-01 … OD-13) |

**Key corrections**
- MASTER-013 now means A11Y-001 only. A11Y-002 is MASTER-014.
- MASTER-154 to MASTER-157 are new keys.
- DATA-022 and SEC-021 are deferred by design.
- UX-006 must be revalidated through visibility, not hidden text.
- TEST-002 has two stages around ACCESS-001.
- Git protection replaces the earlier "one commit per task" approach.

All corrections are listed in [audit-traceability.md](audit-traceability.md#4-specific-reconciliations). v1 audit artifacts stay historical; [DOC-001](master-task-register.md#doc-001--step-08-erratum-and-traceability-v2) adds [`traceability.v2.json`](../audit/evidence/08/traceability.v2.json) and Step 08 §26 errata (complete 2026-12-22).

## 5. Specialists and phases

**Specialists** (details in [specialist-ownership.md](specialist-ownership.md))

| ID | Role |
|---|---|
| SP-01 | Frontend Architect |
| SP-02 | Next.js Specialist |
| SP-03 | React Engineer |
| SP-04 | Design System Engineer |
| SP-05 | Theming Specialist |
| SP-06 | CSS / Layout Engineer |
| SP-07 | Frontend Data Architect |
| SP-08 | UI/UX Specialist |
| SP-09 | Accessibility Specialist |
| SP-10 | Performance Engineer |
| SP-11 | Security & Reliability Engineer |
| SP-12 | SEO & i18n Specialist |
| SP-13 | QA Automation Engineer |
| SP-14 | CI/CD Engineer |
| SP-15 | Documentation & DX |

**Phases** (details in [dependency-matrix.md](dependency-matrix.md#1-phases))

| Phase | Focus | Tasks |
|---|---|---|
| PH-01 | Baseline, tracking, regression signal | 7 |
| PH-02 | Shared-component accessibility | 5 |
| PH-03 | Tokens and multi-brand readiness | 9 |
| PH-04 | Reliability and Next.js boundaries | 6 |
| PH-05 | Toolbar closure (after P8 ACCEPTED) | 2 (+ THEME-002 batch D) |
| PH-06 | Data ownership and hygiene | 6 |
| PH-07 | Revalidation and release readiness | 9 |

## 6. Task execution workflow

1. The owner names **one** task ID (see the prompt template in §13).
2. The agent takes the role of that task's primary specialist and loads only the context listed for the task.
3. The agent runs the verification protocol in §7 and records the evidence in [implementation-progress.md](implementation-progress.md) **before** editing anything.
4. The agent implements within the task's scope.
5. The agent verifies, records the results, updates progress, writes a completion report, then **stops**.

The owner reviews, and only the owner commits or pushes.

## 7. Mandatory Per-Task Verification Protocol

**Before implementation**
1. Read the applicable project rules: `AGENTS.md`, `references/USER-CORRECTIONS.md`, and the `.cursor/rules` that apply.
2. Read this README.
3. Read the task definition in [master-task-register.md](master-task-register.md) and its row in [implementation-progress.md](implementation-progress.md).
4. Check the current Git baseline and working tree: `git rev-parse HEAD`, `git status --porcelain`, `git diff --stat -- <target paths>`.
5. Inspect the current source files and their consumers (grep imports and `data-ui` users). Line numbers in the register are hints only.
6. Confirm the issue still exists, using the cheapest evidence: a grep, a CDP check, or one focused spec.
7. Check the dependencies (in [dependency-matrix.md](dependency-matrix.md)) and look for concurrent-development conflicts.
   - If a target file has uncommitted changes, is untracked, or is in an active P8 area, **stop and ask**.
   - Exception: new files the task itself creates.
8. Confirm the proposed solution still fits. Record the evidence from steps 4–8 in progress.

**If the issue is obsolete or already resolved:** do not implement anything. Record the current evidence, set the status to `ALREADY_RESOLVED` or `NOT_APPLICABLE` (or record a scope change), report, and stop.

**During implementation**
- Stay within the assigned task scope.
- Preserve unrelated user changes.
- Do no unrelated refactoring.
- Respect the reference visual restrictions.
- Add no dependency unless it has a written justification and owner approval.

**After implementation**
- Run proportionate verification: the task's required tests plus the baseline checks (lint, typecheck, `check:css-vars`).
- Record the actual results, review the task's Git diff, and update progress.
- Record the limitations that remain.
- Give a completion report, then stop. **Do not start another task automatically.**

## 8. Git and change protection

- No commits, pushes or stashes unless the owner instructs it on that turn.
- Never run `git restore`, `checkout`, `reset`, `clean` or `stash` on files the task did not create or cleanly own.
- **Rollback:**
  - A tracked file that was clean before the task: `git restore -- <file>`, on that file only.
  - A file the task created: delete it.
  - A file that was dirty or untracked before the task: restore it from a pre-task copy kept outside the repository, with its sha256 recorded in progress. This requires owner approval beforehand (gate step 7).
- Do not change screenshot baselines (`tests/__snapshots__`, `references/**`) or reference visual appearance without approval.
- **Completion report:**
  - task ID
  - gate evidence
  - files changed
  - commands and their results
  - acceptance status
  - limitations
  - suggested commit message (not executed)

## 9. Status definitions and evidence requirements

Status definitions and transition rules are in [implementation-progress.md](implementation-progress.md#status-definitions-and-transition-rules). The key rule: **COMPLETED** needs acceptance met, verification run, regression checks recorded, limitations documented, and progress updated. Having written the change is not enough.

**Evidence vocabulary:** `VERIFIED_CURRENT` (re-checked against current source), `VERIFIED_HISTORICAL` (from an audit only), `REQUIRES_REVALIDATION`. Historical evidence is never presented as current.

**What evidence looks like:**
- Exact commands with their pass/fail counts.
- CDP values: computed style, focus target, bounding box.
- File:line references at the current HEAD.
- Screenshots, only where a visual check is required.

## 10. Technical Safeguards

**TEST-001**
- Derive the expected selection IDs from the verified fixture: `${eventId}-${outcomeId}`.
- Derive the expected count as the initial selections plus the expected **unique** additions. Do not hard-code 5.
- Check both the observable UI and the identity: count the remove-selection controls and the visible legs, and check the saved coupon IDs. Storage checks supplement the UI checks; they never replace them.
- Check that save → clear → load really restores the selections.
- Never weaken existing regression protection.

**UX-006 / TEST-002**
- Establish baseline visibility **before** ACCESS-001.
- Use `toBeHidden` / `toBeVisible`, never text presence. Hidden DOM text is not visible content.
- Check keyboard focus **separately** from visibility.
- Verify post-fix behaviour independently (stage 2).

**Design tokens**
- Keep semantic tokens distinct, even when two of them resolve to the same value.
- Deduplicate raw values only where it is justified, and keep each primitive name independently overridable.
- **Never merge tokens just because their hex values match.**
- Keep the default theme pixel-identical: run `token-computed-baseline` and `test:reference-compare`, and never refresh baselines.
- Document legitimate reference-specific exceptions (illustration art, the P8.33 modal colours, the P8.32 divider).

**Multi-brand**
- Verify actual CSS-variable inheritance at runtime (THEME-001).
- Verify portals and overlays: tooltips, dialogs and dropdowns render into `body`.
- Verify the fallback to default primitives.
- Check contrast for each theme (OD-01).
- Do not introduce runtime switching.
- Remember that `NEXT_PUBLIC_*` values are inlined at build time, and `/` is statically prerendered. See [OD-10](decisions.md#od-10--brand-selection-mechanism).

**Frontend data**
- Preserve the repository and service boundaries.
- Do not implement actual APIs.
- Add no speculative backend infrastructure: no HTTP client, no schemas for unknown contracts, no query library, no realtime.

## 11. Documentation navigation

| Document | Purpose |
|---|---|
| [master-task-register.md](master-task-register.md) | **The canonical task definitions** (44) |
| [implementation-progress.md](implementation-progress.md) | Status, next task, blocked tasks, session history |
| [dependency-matrix.md](dependency-matrix.md) | Phases, dependencies, conflicts, parallel safety |
| [specialist-ownership.md](specialist-ownership.md) | 15 roles: primary and supporting tasks |
| [audit-traceability.md](audit-traceability.md) | 191 findings mapped to MASTER, task and disposition |
| [decisions.md](decisions.md) | OD-01 … OD-13 and owner requirements |
| [../audit/08-consolidated-remediation-roadmap.md](../audit/08-consolidated-remediation-roadmap.md) | Step 08 roadmap (§1–25 historical v1; §26 DOC-001 errata + v2 pointer) |
| [../audit/evidence/08/traceability.json](../audit/evidence/08/traceability.json) | Historical v1 traceability (do not edit) |

## 12. How to resume work in a new Cursor session

1. Open this README.
2. Open [implementation-progress.md](implementation-progress.md). Read **Current Active Task**, then **Recommended Next Task**, then the latest session in the history.
   - If a task is `IN_PROGRESS` or `VERIFICATION_PENDING`, resume it.
   - Otherwise, wait for the owner to name a task.
3. Open only that task's entry in [master-task-register.md](master-task-register.md) and the context documents it lists.
4. Run the protocol in §7. Re-record the Git baseline, because the working tree may have changed since the last session.
5. Do not rely on earlier chat memory for ownership, scope or status. These files are authoritative.

## 13. Specialist execution prompt template

Copy this prompt and replace `<TASK-ID>`:

```text
Execute <TASK-ID> using docs/remediation as the source of truth.

1. Read docs/remediation/README.md, then the <TASK-ID> entry in
   docs/remediation/master-task-register.md and its row in
   docs/remediation/implementation-progress.md.
2. Act as the task's primary specialist (see specialist-ownership.md).
   Load ONLY the context documents listed for the task. Do not load
   all audit reports; open an audit report only at the cited section.
3. Run the Mandatory Per-Task Verification Protocol (README §7) and
   record the evidence in implementation-progress.md BEFORE editing.
   If the issue is already resolved or obsolete, record evidence,
   set the status accordingly and stop.
4. Implement only the task scope. Respect dependencies, concurrent-work
   conflicts, visual restrictions and the technical safeguards (README §10).
5. Run the task's required verification. Ask before any production build.
   Record actual results.
6. Update implementation-progress.md and give the completion report.
   No git commit or push. Do not start another task. Stop.
```

Short form: *"Execute TEST-001 using the remediation documentation. Follow the assigned specialist role, task scope, dependencies, evidence requirements and acceptance criteria. Stop after completing this task."*

## 14. Explicit implementation restrictions

Apart from what a named task explicitly scopes, **do not**:
- Modify application source, components, styles, tokens, mock data, tests, CI, `package.json`, lockfiles, project rules or `AGENTS.md`.
- Edit existing audit reports or audit evidence. DOC-001 is the only exception, and it may only add errata and a v2 file.
- Install dependencies.
- Update screenshot baselines.
- Run production builds without the owner's yes on that turn.
- Commit or push.
- Start the next task automatically.
