# Dependency Matrix

This file records the dependencies between phases and tasks. Task scope lives in [master-task-register.md](master-task-register.md); current status lives in [implementation-progress.md](implementation-progress.md).

**Dependency types**
- **Blocking:** a task dependency that must be COMPLETED first.
- **Stage:** must reach a named stage first (for example TEST-002 stage 1).
- **Decision:** an owner decision must be APPROVED first (see [decisions.md](decisions.md)).
- **External:** P8 `ACCEPTED`, a pause in active development, or owner approval for a build.
- **Supporting:** an ordering preference that does not block.

## 1. Phases

| Phase | Tasks | Prerequisites | Exit gate |
|---|---|---|---|
| PH-01 Baseline and tracking | DOC-002, TEST-001, CI-001, TEST-002 (stage 1), DOC-001, TEST-005, UIUX-001 | none | lint, typecheck and css-vars green; `test:integration` 4/4; CI steps present; UX-006 disposition recorded |
| PH-02 Shared-component a11y | ACCESS-002, ACCESS-003, ACCESS-001 (+ TEST-002 stage 2), ACCESS-004, ACCESS-005 | TEST-001; TEST-002 stage 1 | PH-01 gate, plus bet-slip, registration and match-listing specs, plus a keyboard pass at 1920 |
| PH-03 Tokens and multi-brand | THEME-001, TOKEN-002, TOKEN-004, TOKEN-001, TOKEN-003, TOKEN-005, THEME-002 (A–C), THEME-003, DOC-004 | THEME-001 may start after DOC-002; THEME-003 needs OD-10 | `token-computed-baseline` identical; reference-compare within ceilings; probe re-run |
| PH-04 Reliability and Next.js | NEXT-002, REL-001, REL-002, NEXT-001, I18N-001, OPT-001 | TEST-001 (NEXT-002) | no hydration warnings; storage edge specs; 404 spec; builds only with the owner's yes |
| PH-05 Toolbar closure | ARC-001, TEST-003, THEME-002 batch D | **P8.37–P8.40 ACCEPTED** | toolbar specs green |
| PH-06 Data and hygiene | FDATA-001, FDATA-002, FDATA-003, NEXT-003, REACT-001, OPT-003 | P8 data files paused (FDATA-001); TEST-001 (FDATA-003) | `test:layout` and `test:integration` |
| PH-07 Revalidation and release | CSS-001, OPT-002, ACCESS-006, ACCESS-007, TEST-004, REL-003, CI-002, DOC-003, DOC-005 | PH-03 complete and P8 ACCEPTED (CSS-001); PH-06 (OPT-002); OD-07 (DOC-003) | `npm run verify`, with the owner approving the build |

Phase order is PH-01, PH-02, PH-03, PH-04, PH-06, PH-07. PH-05 slots in whenever the P8 toolbar work is ACCEPTED. THEME-001 can run in parallel from PH-01 onward because it only measures.

## 2. Task dependency table

| Task | Depends On | Blocks | Shared Files | Parallel Safe | Reason |
|---|---|---|---|---|---|
| DOC-002 | — | TEST-001, CI-001, DOC-001, UIUX-001, THEME-001 | `docs/remediation/*` | Yes | Provides the evidence and progress location every gate needs |
| TEST-001 | DOC-002 | TEST-002 (stage 1), ACCESS-001, ACCESS-002, ACCESS-003, NEXT-002, FDATA-003 | 2 spec files | Yes (with CI-001, DOC-001, UIUX-001, THEME-001) | Restores the regression signal that bet-slip changes rely on |
| CI-001 | DOC-002 | CI-002 | `playwright.yml` | Yes | Independent CI gate |
| TEST-002 stage 1 | TEST-001 | ACCESS-001 | new spec | Yes | Baseline before the fix |
| TEST-002 stage 2 | runs inside ACCESS-001 | — (completes TEST-002) | same spec | No | Post-fix regression check; an acceptance step of ACCESS-001, not a dependency edge, so there is no cycle |
| DOC-001 | DOC-002 | DOC-005 | generator script, `evidence/08`, 08 report (append) | Yes | Corrects historical traceability |
| TEST-005 | — | — | `foundation.spec` / config | Yes | Independent |
| UIUX-001 | DOC-002 | informs OD-03, OD-08, OD-09, OD-11, OD-12, OD-13 | `decisions.md` | Yes | Evidence for owner decisions |
| ACCESS-002 | TEST-001 | — | `sb-scroll-select.tsx` | Yes (with ACCESS-003) | Local component |
| ACCESS-003 | TEST-001 | — | `championship-group.tsx` | Yes (with ACCESS-002) | Local component |
| ACCESS-001 | TEST-001, TEST-002 stage 1 | ACCESS-004, ACCESS-007 | `smooth-collapse.tsx`, bet-slip consumers | **No** (run alone) | Shared component |
| ACCESS-004 | ACCESS-001 | THEME-002 batch B | clear dialog, bet-slip area | No | Reuses the inert pattern; shares the bet-slip area |
| ACCESS-005 | — | — | `page.tsx`, `en.json` | Yes (if `en.json` is clean) | Additive |
| THEME-001 | DOC-002 | TOKEN-001, THEME-002, THEME-003, DOC-004 | none (CDP) | Yes | Proves the override mechanism |
| TOKEN-002 | — | TOKEN-003 | `check-css-vars.mjs` | Yes | Tooling; warn mode first |
| TOKEN-004 | — | — | `primitives.css` | Yes (not with other token edits) | Alias-only change |
| TOKEN-001 | THEME-001 | TOKEN-003, DOC-004 | component files with raw paint, `tokens.css` | No (with other token edits) | Needs the probe's list of un-themed elements |
| TOKEN-003 | TOKEN-002, TOKEN-001 | — | `tokens.css`, `globals.css` | No | Needs the wired/unwired results |
| TOKEN-005 | — | — | `cn.ts` | Yes | Verification |
| THEME-002 | THEME-001; batch B: ACCESS-004; batch D: ARC-001 + P8 ACCEPTED | — | sidebar, right rail, bet slip, dashboard, toolbar | No (batch by batch) | Default theme must stay identical |
| THEME-003 | **OD-10**, THEME-001 | DOC-004 | `layout.tsx`, new `branding.ts` | Yes once unblocked | The mechanism needs an owner decision |
| DOC-004 | THEME-001, TOKEN-001, THEME-003 | — | new guide | Yes | Documents the proven process |
| NEXT-002 | TEST-001 | REL-001 | promo widget, bet-slip provider | No (with REL-001) | Hydration-safe reads |
| REL-001 | NEXT-002 | — | `bet-slip-storage.ts` | No | Same file family as NEXT-002 |
| REL-002 | — | — | markets drawer | Yes | Independent |
| NEXT-001 | — | — | new `src/app` files, live route | Yes | Independent |
| I18N-001 | external: `en.json` not edited by P8 | — | `en.json`, express section | Only during a P8 pause | Shared catalog |
| OPT-001 | external: owner approves the build | — | hero components | Yes | Needs a production build to verify |
| ARC-001 | external: **P8.37–P8.40 ACCEPTED** | TEST-003, THEME-002 batch D | toolbar family (read only) | Yes | Avoids judging work in progress |
| TEST-003 | ARC-001 | — | new specs | Yes | Needs stable hooks |
| FDATA-001 | external: P8 data and shell files paused | — | importers, service | No | Active-development files |
| FDATA-002 | — | — | formatter call sites | Yes | Local |
| FDATA-003 | TEST-001; external: P8.41 settled | — | `express-day-panel.tsx` | No | Same file as P8.41 |
| NEXT-003 | — | — | various client modules | Yes (skip active files) | Local |
| REACT-001 | — | — | provider, types, `event-row`, sidebar icon | Yes | Hygiene |
| OPT-003 | — | — | `public/assets` | Yes | Hygiene |
| CSS-001 | PH-03 complete; external: P8 ACCEPTED | informs OD-04, OD-08 | none (measurement) | Yes | Re-measures layout |
| OPT-002 | PH-06; external: owner build approval and owner commit | — | none | Yes | Clean-tree measurement |
| ACCESS-006 | — | — | none | Yes | Verification |
| ACCESS-007 | ACCESS-001 | — | live header, collapse button, scroll area | Yes | Small fixes |
| TEST-004 | — (data part: OD-03) | — | new spec | Yes | UI smoke test |
| REL-003 | — | — | none | Yes | Read-only audit |
| CI-002 | CI-001 | — | `package.json` engines, `.nvmrc` | Yes | Same CI area |
| DOC-003 | **OD-07**; owner approval | — | `AGENTS.md` | Yes | Rules file |
| DOC-005 | DOC-001 | — | `scripts/` generator | Yes | Tooling disposition |

## 3. Dependency diagram

```mermaid
flowchart TD
  DOC002[DOC_002] --> TEST001[TEST_001]
  DOC002 --> CI001[CI_001]
  DOC002 --> DOC001[DOC_001]
  DOC002 --> UIUX001[UIUX_001]
  DOC002 --> THEME001[THEME_001]
  TEST001 --> TEST002s1[TEST_002_stage1_baseline]
  TEST002s1 --> ACCESS001[ACCESS_001_incl_TEST_002_stage2]
  TEST001 --> ACCESS001
  TEST001 --> ACCESS002[ACCESS_002]
  TEST001 --> ACCESS003[ACCESS_003]
  ACCESS001 --> ACCESS004[ACCESS_004]
  ACCESS001 --> ACCESS007[ACCESS_007]
  THEME001 --> TOKEN001[TOKEN_001]
  TOKEN002[TOKEN_002] --> TOKEN003[TOKEN_003]
  TOKEN001 --> TOKEN003
  THEME001 --> THEME002[THEME_002]
  ACCESS004 --> THEME002
  OD10{OD_10} --> THEME003[THEME_003]
  THEME001 --> THEME003
  THEME003 --> DOC004[DOC_004]
  TOKEN001 --> DOC004
  TEST001 --> NEXT002[NEXT_002]
  NEXT002 --> REL001[REL_001]
  TEST001 --> FDATA003[FDATA_003]
  P8acc{P8_ACCEPTED} --> ARC001[ARC_001]
  ARC001 --> TEST003[TEST_003]
  ARC001 --> THEME002
  P8acc --> CSS001[CSS_001]
  P8acc --> FDATA001[FDATA_001]
  CI001 --> CI002[CI_002]
  DOC001 --> DOC005[DOC_005]
  OD07{OD_07} --> DOC003[DOC_003]
```

**Validated orderings**
- DOC-002 has no predecessors and is the root of PH-01.
- TEST-001 comes before TEST-002 stage 1, ACCESS-001, ACCESS-002, ACCESS-003, NEXT-002 and FDATA-003.
- TEST-002 stage 1 comes before ACCESS-001. Stage 2 runs inside ACCESS-001's acceptance, so there is **no** edge from ACCESS-001 back to TEST-002 and no cycle.
- THEME-001 comes before TOKEN-001, THEME-002 and THEME-003.
- THEME-003 is blocked by OD-10.
- Toolbar work (ARC-001, TEST-003, THEME-002 batch D) waits for P8 ACCEPTED.
- The graph is acyclic. This was checked in memory with a topological sort over all task and decision nodes when Step 08C was created.

## 4. Owner-decision dependencies

- **OD-10** blocks THEME-003, which in turn blocks DOC-004.
- **OD-07** blocks DOC-003.
- **OD-03** limits TEST-004 to UI-only checks.
- **OD-04 and OD-08** consume CSS-001 results; they do not block any task.
- **OD-01** governs the per-brand contrast check in DOC-004 and future brands.
- OD-02, OD-05, OD-06, OD-09, OD-11, OD-12 and OD-13 block no task. Their findings stay as owner decisions.

## 5. Active-development conflicts (re-verified 2026-12-21)

- **P8.37–P8.40 toolbar (IN_PROGRESS):** `match-dashboard-toolbar.tsx`, `toolbar-dropdown.tsx`, `toolbar-nested-flyout.tsx`, `match-dashboard-shell.tsx`, `filtered-betting-dashboard.tsx`. Affects ARC-001, TEST-003, THEME-002 batch D and FDATA-001.
- **P8.41 express panels (IN_PROGRESS):** uncommitted changes in `express-day-panel.tsx` and `express-day-section.tsx`. They are visual classes only; selection IDs and the add logic are unchanged. TEST-001 must re-check at its gate. FDATA-003 and I18N-001 must wait.
- **Shared catalogs and data:** `en.json`, `dashboard-feed.json`, `sports-menu.json`. Affects ACCESS-005, I18N-001 and FDATA-001; changes must be additive and checked at the gate.
- **Card components:** `compact-match-card.tsx`, `sport-championship-match-card.tsx`, `sidebar-deck-match-card.tsx`. Excluded from THEME-002 batch A and from TOKEN-001 until P8 settles.

## 6. Parallel-safe workstreams

- **Q (QA, CI, docs):** TEST-001, CI-001, DOC-001, TEST-005, UIUX-001. No `src/` edits.
- **T (theme verification):** THEME-001, TOKEN-002, TOKEN-005.
- **A (accessibility, after TEST-001):** ACCESS-002 and ACCESS-003 in parallel. ACCESS-001 runs alone, followed by ACCESS-004.
- **R (reliability):** NEXT-001, REL-002 and OPT-001 are independent of the bet-slip files.
- **Never in parallel:**
  - Anything touching `bet-slip-panel.tsx` or `smooth-collapse.tsx` (ACCESS-001, ACCESS-004, THEME-002 batch B, NEXT-002 / REL-001).
  - Token edits to the same file.
  - Anything touching the toolbar family or `en.json` while P8 is active.

Even within a parallel-safe stream, tasks are **executed one at a time per session**, per the [README](README.md) rule against automatically starting the next task. "Parallel safe" only means the order between them does not matter.

## 7. Verification dependencies

- TEST-002 stage 2 is an acceptance criterion of ACCESS-001.
- **FOLLOWUP-001** (post-backlog): depends on ACCESS-001 + TEST-002 stage 1 only for sequencing; does not block any of the 44 canonical tasks. Regression: FOLLOWUP-001 describe in `bet-slip-empty-state-visibility.spec.ts`.
- The THEME-001 probe is re-run as the acceptance check of each THEME-002 batch.
- `token-computed-baseline` and `test:reference-compare` are acceptance checks for TOKEN-001, TOKEN-003, TOKEN-004 and THEME-002.
- OPT-001 and OPT-002 can only be verified with a production build after the owner says yes.
- CI-001 and CI-002 are verified in CI by the owner after their own push.
