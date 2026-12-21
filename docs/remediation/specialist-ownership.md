# Specialist Ownership Register

This file lists the 15 specialist roles from Step 08B and the tasks each one owns or supports. Task definitions are not repeated here; they live only in [master-task-register.md](master-task-register.md). Every task has **exactly one** primary owner. No task was added to even out workloads; the only new task, UIUX-001, was added in Step 08B because six owner decisions had no evidence owner.

## Matrix

| Specialist | Primary Tasks | Supporting Tasks | Phases | Dependencies |
|---|---|---|---|---|
| SP-01 Frontend Architect | ARC-001 | DOC-001 | PH-05 | P8.37–P8.40 ACCEPTED |
| SP-02 Next.js Specialist | NEXT-001, NEXT-002, NEXT-003 | THEME-003, OPT-001, FDATA-001 | PH-04, PH-06 | TEST-001 (NEXT-002) |
| SP-03 React Engineer | REACT-001 | ACCESS-001, ACCESS-002, ACCESS-003, ACCESS-007, TOKEN-005, ARC-001, FDATA-002 | PH-06 | none |
| SP-04 Design System Engineer | TOKEN-001, TOKEN-002, TOKEN-003, TOKEN-004, TOKEN-005 | THEME-001, THEME-002, OPT-003, DOC-003 | PH-03 | THEME-001 (TOKEN-001); TOKEN-002 + TOKEN-001 (TOKEN-003) |
| SP-05 Theming Specialist | THEME-001, THEME-002, THEME-003 | TOKEN-001, DOC-004 | PH-03, PH-05 (batch D) | OD-10 (THEME-003); ACCESS-004 (batch B); ARC-001 (batch D) |
| SP-06 CSS / Layout Engineer | CSS-001 | UIUX-001 | PH-07 | PH-03 complete, P8 ACCEPTED |
| SP-07 Frontend Data Architect | FDATA-001, FDATA-002, FDATA-003 | TEST-001, REL-001 | PH-06 | P8 data files paused (FDATA-001); TEST-001 (FDATA-003) |
| SP-08 UI/UX Specialist | UIUX-001 | ACCESS-004, ACCESS-007, THEME-002, TEST-003, TEST-004 | PH-01 | DOC-002 |
| SP-09 Accessibility Specialist | ACCESS-001, ACCESS-002, ACCESS-003, ACCESS-004, ACCESS-005, ACCESS-006, ACCESS-007 | TEST-002, UIUX-001, I18N-001 | PH-02, PH-07 | TEST-001, TEST-002 stage 1 |
| SP-10 Performance Engineer | OPT-001, OPT-002, OPT-003 | none | PH-04, PH-06, PH-07 | Owner build approval (OPT-001, OPT-002) |
| SP-11 Security & Reliability Engineer | REL-001, REL-002, REL-003 | NEXT-001, NEXT-002 | PH-04, PH-07 | NEXT-002 (REL-001) |
| SP-12 SEO & i18n Specialist | I18N-001 | ACCESS-005, THEME-003, NEXT-001 | PH-04 | `en.json` not being edited by P8 |
| SP-13 QA Automation Engineer | TEST-001, TEST-002, TEST-003, TEST-004, TEST-005 | CI-001, ACCESS-001, FDATA-003, CSS-001, ACCESS-006 | PH-01, PH-05, PH-07 | DOC-002; ARC-001 (TEST-003) |
| SP-14 CI/CD Engineer | CI-001, CI-002 | TOKEN-002, REL-003 | PH-01, PH-07 | CI-001 (CI-002) |
| SP-15 Documentation & DX | DOC-001, DOC-002, DOC-003, DOC-004, DOC-005 | DOC-002 review by all roles | PH-01, PH-03, PH-07 | OD-07 (DOC-003); THEME-003 (DOC-004); DOC-001 (DOC-005) |

**Primary-task count:** 1 + 3 + 1 + 5 + 3 + 1 + 3 + 1 + 7 + 3 + 3 + 1 + 5 + 2 + 5 = **44**.

---

## Role details

Every role shares these responsibilities:
- **Completion:** run the gate, verification and progress update from [README.md §7](README.md#7-mandatory-per-task-verification-protocol), then stop.
- **Review:** when supporting a task, review only that task's change set, as described below.

### SP-01 — Frontend Architect
- **Responsibilities:** module boundaries; deciding which complexity is justified; component-family reviews.
- **Primary:** [ARC-001](master-task-register.md#arc-001--toolbar-component-boundary-review).
- **Supporting:** [DOC-001](master-task-register.md#doc-001--step-08-erratum-and-traceability-v2).
- **Audit categories:** ARCH (structure), toolbar family.
- **Technical context:** `src/components/dashboard/*toolbar*`, `src/components/ui/*`, 02 report.
- **Shared-file risks:** the toolbar family is under active P8 development.
- **Review:** MASTER grouping in DOC-001; consolidation proposals.

### SP-02 — Next.js Specialist
- **Responsibilities:** App Router boundaries; rendering mode; hydration; error routes.
- **Primary:** NEXT-001, NEXT-002, NEXT-003.
- **Supporting:** THEME-003 (rendering mode for OD-10), OPT-001, FDATA-001.
- **Audit categories:** ARCH, SEC (routing and hydration), LAY-013/014/020, SEO-005.
- **Technical context:** `src/app/*`, `next.config.ts` (`cacheComponents: true`), `node_modules/next/dist/docs`.
- **Shared-file risks:** `layout.tsx` is shared with THEME-003. Do not touch `sportbook-shell.tsx`.
- **Review:** server/client boundaries in FDATA-001; static vs dynamic rendering impact in THEME-003.

### SP-03 — React Engineer
- **Responsibilities:** component state; React 19 semantics such as `inert`; code hygiene.
- **Primary:** REACT-001.
- **Supporting:** ACCESS-001, ACCESS-002, ACCESS-003, ACCESS-007, TOKEN-005, ARC-001, FDATA-002.
- **Audit categories:** ARCH-007/016, QA-014.
- **Technical context:** `src/components/ui/*`, providers.
- **Shared-file risks:** `smooth-collapse.tsx` is used by many consumers.
- **Review:** the focus-management code in the ACCESS-* tasks.

### SP-04 — Design System Engineer
- **Responsibilities:** owns the primitive and semantic token layers; token tooling; protecting the default theme.
- **Primary:** TOKEN-001 to TOKEN-005.
- **Supporting:** THEME-001, THEME-002, OPT-003, DOC-003.
- **Audit categories:** DS, LAY-010.
- **Technical context:** `src/styles/primitives.css`, `tokens.css`, `src/app/globals.css`, `scripts/check-css-vars.mjs`, [README §10](README.md#10-technical-safeguards).
- **Shared-file risks:** token files affect every component. Always run the token-baseline and reference-compare checks.
- **Review:** every token mapping inside a THEME-* change set.

### SP-05 — Theming Specialist
- **Responsibilities:** multi-brand readiness; html-level theme selection; brand configuration.
- **Primary:** THEME-001, THEME-002, THEME-003.
- **Supporting:** TOKEN-001, DOC-004.
- **Audit categories:** DS-002/003/004/019, SEO-001/006.
- **Technical context:** [decisions.md OD-10](decisions.md#od-10--brand-selection-mechanism), `src/app/layout.tsx`.
- **Shared-file risks:** `bet-slip-panel.tsx` (batch B); toolbar files (batch D).
- **Review:** per-brand contrast policy together with SP-09.

### SP-06 — CSS / Layout Engineer
- **Responsibilities:** layout geometry; scroll behaviour; collapse behaviour; responsive verification.
- **Follow-up (outside 44-task baseline):** primary owner of **FOLLOWUP-001** (bet-slip favorite-band vs slip-list pointer gate).
- **Primary:** CSS-001.
- **Supporting:** UIUX-001 (evidence for the collapse-precedence decision).
- **Audit categories:** LAY, DS-011, QA-009.
- **Technical context:** 04a/04b reports, `sportbook-shell.tsx` (read only), the layout specs.
- **Shared-file risks:** shells are under active development; measure only.
- **Review:** layout impact of the THEME-002 batches.

### SP-07 — Frontend Data Architect
- **Responsibilities:** keeping the repository/service seam; data ownership on the client side. Backend work is excluded.
- **Primary:** FDATA-001, FDATA-002, FDATA-003.
- **Supporting:** TEST-001 (fixture-derived expectations), REL-001.
- **Audit categories:** DATA (non-deferred), ARCH-002.
- **Technical context:** `src/repositories/*`, `src/services/*`, `src/data/en/*`, the 05 report, [README §10](README.md#10-technical-safeguards).
- **Shared-file risks:** `dashboard-feed.json` and `sports-menu.json` are being edited by P8.
- **Review:** fixture use in TEST-001; the validation shape in REL-001.

### SP-08 — UI/UX Specialist
- **Responsibilities:** UX evidence for owner decisions; visual-parity review; interaction review.
- **Primary:** [UIUX-001](master-task-register.md#uiux-001--owner-decision-evidence-briefs).
- **Supporting:** ACCESS-004, ACCESS-007, THEME-002, TEST-003, TEST-004.
- **Owner-decision liaison:** OD-03, OD-08, OD-09, OD-11, OD-12, OD-13.
- **Audit categories:** UX, A11Y-009/010/024, DATA-016/019, LAY-006, ARCH-012.
- **Technical context:** `references/desktop.png`, `references/USER-CORRECTIONS.md`, the P8 manifest.
- **Shared-file risks:** none (evidence only).
- **Review:** that the default-theme appearance is unchanged in the THEME-002 batches.

### SP-09 — Accessibility Specialist
- **Responsibilities:** keyboard access, focus and semantics; the per-theme contrast policy.
- **Primary:** ACCESS-001 to ACCESS-007.
- **Supporting:** TEST-002, UIUX-001, I18N-001.
- **Audit categories:** A11Y, SEO-003/009, UX-006, QA-011.
- **Technical context:** the 06c2 report, `smooth-collapse.tsx`, `sb-scroll-select.tsx`, the dialogs.
- **Shared-file risks:** `smooth-collapse.tsx` and `bet-slip-panel.tsx`.
- **Review:** contrast for every brand palette (OD-01).

### SP-10 — Performance Engineer
- **Responsibilities:** measured optimizations only.
- **Primary:** OPT-001, OPT-002, OPT-003.
- **Supporting:** none.
- **Audit categories:** PERF, ARCH-020.
- **Technical context:** the 06a1/06a2 reports. Production builds only with the owner's yes.
- **Shared-file risks:** hero components.
- **Review:** performance claims in other tasks.

### SP-11 — Security & Reliability Engineer
- **Responsibilities:** storage integrity; error resilience; dependency policy.
- **Primary:** REL-001, REL-002, REL-003.
- **Supporting:** NEXT-001, NEXT-002.
- **Audit categories:** SEC (non-deferred), DATA-009, ARCH-011/018.
- **Technical context:** `src/lib/*storage*`, the 06b report.
- **Shared-file risks:** the bet-slip storage library is shared with save/load.
- **Review:** error handling in NEXT-001.

### SP-12 — SEO & i18n Specialist
- **Responsibilities:** message catalog; metadata; headings.
- **Primary:** I18N-001.
- **Supporting:** ACCESS-005, THEME-003 (metadata), NEXT-001 (not-found copy).
- **Audit categories:** SEO, A11Y-015/016, UX-003, DATA-011.
- **Technical context:** `src/messages/en.json` (the `common.normal.*` lock), the 06c1 report.
- **Shared-file risks:** `en.json` is shared with P8; additions only.
- **Review:** every new message key.

### SP-13 — QA Automation Engineer
- **Responsibilities:** regression signal; test integrity; the visibility vs focus distinction.
- **Primary:** TEST-001 to TEST-005.
- **Supporting:** CI-001, ACCESS-001, FDATA-003, CSS-001, ACCESS-006.
- **Audit categories:** QA, UX-006.
- **Technical context:** `playwright.config.ts`, `tests/*`, the 07 report.
- **Shared-file risks:** none in `src/`.
- **Review:** the tests every task adds; snapshot baselines are never refreshed.

### SP-14 — CI/CD Engineer
- **Responsibilities:** CI gates; runtime pinning.
- **Primary:** CI-001, CI-002.
- **Supporting:** TOKEN-002, REL-003.
- **Audit categories:** SEC-007/015, QA-002.
- **Technical context:** `.github/workflows/playwright.yml`.
- **Shared-file risks:** none.
- **Review:** CI implications of new scripts.

### SP-15 — Documentation & DX
- **Responsibilities:** remediation documentation; Step 08 errata; `AGENTS.md` drift.
- **Primary:** DOC-001 to DOC-005.
- **Supporting:** none (DOC-002 is reviewed by all roles).
- **Audit categories:** DS-007/010, Step 08 corrections.
- **Technical context:** this folder, `docs/audit/08-*`, `docs/audit/evidence/08/*`.
- **Shared-file risks:** `AGENTS.md` is a rules file, so changes need the owner's approval.
- **Review:** that the progress log stays consistent.
