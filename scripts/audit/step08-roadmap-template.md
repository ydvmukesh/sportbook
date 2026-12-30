# Step 08 — Consolidated Audit Findings, Technical Debt & Remediation Roadmap

**Report date:** 2026-12-21  
**Repository:** `D:\Work\office\sportbook`  
**Git commit:** `9a01362464f4eef7269f153aaa80121c1fe49f82`  
**Branch:** `main`  
**Stage:** consolidation and planning only — no application changes in Step 08

**Inputs:** Audit reports Steps 01, 02–04B, 05, 06A.1–06C.2A, 07–07A ([`docs/audit/`](.)).

**Traceability artifact:** [`evidence/08/traceability.json`](evidence/08/traceability.json) — every original finding ID → MASTER mapping.

---

## 1. Executive summary

Steps **01–07** and revalidations **06C.2A** / **07A** are **complete for planning purposes**. This document consolidates **{{ORIGINAL_COUNT}}** audit finding IDs into **{{MASTER_COUNT}}** MASTER remediation records with an **11-phase** implementation sequence.

| Readiness | Status |
|-----------|--------|
| **Audit chain** | **Complete** (12 reports on disk) |
| **Application (mock clone)** | **Not production-ready** |
| **Implementation** | **Ready to start Phase P1** without freezing P8 feature work |
| **Production release** | **Blocked** on error routes, headers/deploy policy, a11y/UX P1 items, API boundary hardening |

**No genuine P0** end-user catastrophe was evidenced for the current mock-only scope. **P1 engineering blockers** include **QA-004** (stale Playwright assertions), **SEC-007** (CI static gates), **UX-006**, and **A11Y-001–004**.

**Recommended first implementation phase:** **P1 — Baseline stabilization & regression protection** (tests + CI only).

---

## 2. Project baseline

| Item | Value |
|------|--------|
| HEAD | `9a01362464f4eef7269f153aaa80121c1fe49f82` |
| Prior audit anchor | Same commit (07/07A); discovery **54a1ae5** superseded for Git facts |
| Stack | Next.js 16.5.1, React 19.3.1, TS strict, Tailwind 4.3.3, Playwright 1.65.x |
| Routes | `/`, `/en/live/[matchId]` |
| Data | JSON repositories → `getHomePageData` — **no HTTP API** |

### Concurrent development (recorded 2026-12-21)

| Path | Note |
|------|------|
| `match-dashboard-toolbar.tsx`, `match-dashboard-shell.tsx` | P8.37–P8.39 toolbar / flyout WIP |
| `toolbar-dropdown.tsx`, `toolbar-nested-flyout.tsx` | New UI primitives |
| `compact-match-card.tsx`, `dashboard-feed.json`, `messages/en.json` | Main column WIP |
| `docs/audit/06c2`, `07`, `evidence/*` | Audit deliverables staged/untracked |
| P8 intake | **P8.37**, **P8.38** `IN_PROGRESS`; **P8.39** deep nesting asset |

Preserve this WIP; remediation phases must not assume a clean tree unless noted.

---

## 3. Previous audit coverage

| Step | Report | Primary IDs | Role in consolidation |
|------|--------|-------------|------------------------|
| 01 | [`01-project-discovery.md`](01-project-discovery.md) | Narrative | Git/stack baseline; no numbered register |
| 02 | [`02-frontend-architecture.md`](02-frontend-architecture.md) | ARCH-001–022 | Architecture debt & preserve |
| 03 | [`03-design-system.md`](03-design-system.md) | DS-001–022 | Token strategy |
| 04A | [`04a-layout-architecture.md`](04a-layout-architecture.md) | LAY-001–020 | Layout roadmap |
| 04B | [`04b-browser-verification.md`](04b-browser-verification.md) | Runtime | **@ 54a1ae5 / port 3001** — revalidate in P5 |
| 05 | [`05-data-api-readiness.md`](05-data-api-readiness.md) | DATA-001–023 | API prep |
| 06A.1 | [`06a1-static-performance.md`](06a1-static-performance.md) | PERF-001–020 | Static perf |
| 06A.2 | [`06a2-runtime-performance.md`](06a2-runtime-performance.md) | Lab | **Dirty tree** metrics — rebaseline in P8 |
| 06B | [`06b-security-production-readiness.md`](06b-security-production-readiness.md) | SEC-001–027 | Production shell |
| 06C.1 | [`06c1-seo-internationalization.md`](06c1-seo-internationalization.md) | SEO-001–010 | SEO/i18n |
| 06C.2/A | [`06c2-accessibility-ux.md`](06c2-accessibility-ux.md) | A11Y-001–024, UX-001–008 | A11y/UX |
| 07/A | [`07-testing-quality-assurance.md`](07-testing-quality-assurance.md) | QA-001–015 | QA & CI |

---

## 4. Audit limitations and evidence validity

| Tag | Meaning | Examples |
|-----|---------|----------|
| **VERIFIED_CURRENT** | Still applies @ HEAD + WIP evidence | UX-006, QA-004, A11Y-001–004 |
| **HISTORICAL_STILL_RELEVANT** | Not re-run on WIP; code paths likely unchanged | Most ARCH/DATA structural items |
| **REQUIRES_REVALIDATION** | Runtime may have shifted | LAY-002 scrollbar gap (04B @ 3001), grid widths |
| **PARTIALLY_RESOLVED** | Fix in progress, not ACCEPTED | P8.37/P8.38 toolbar (QA-005) |
| **INSUFFICIENT_EVIDENCE** | Audit could not close | A11Y-019 skip-link in Electron CDP, A11Y-018 |
| **INTENTIONAL_BEHAVIOUR** | Mock scope | SEC-021, UX-008, DATA-023 |

**07 limitations carried forward:** full `test:e2e`, `verify`, `build`, and reference-compare not executed in Step 07 (permission lock). **07A** root-caused **QA-004** as stale tests, not product failure.

---

## 5. Consolidated findings register (MASTER)

Compact register. Full original-ID traceability: [`evidence/08/traceability.json`](evidence/08/traceability.json).

| Master ID | Original IDs | Category | Finding (concise) | Validity | Pri | Decision | Phase |
|-----------|--------------|----------|-------------------|----------|-----|----------|-------|
{{MASTER_TABLE}}

---

## 6. Duplicate findings and root causes

| Master ID | Original IDs | Relationship | Root cause | Decision |
|-----------|--------------|--------------|------------|----------|
| MASTER-001 | DATA-009, SEC-003, SEC-004, SEC-011, ARCH-018 | SAME_ROOT_CAUSE | Coupon parse/write trusts array shape; no try/catch | FIX_BEFORE_PRODUCTION |
| MASTER-002 | ARCH-010, SEC-013 | SAME_ROOT_CAUSE | Client init reads localStorage before hydrate | FIX_AFTER_ACTIVE_FEATURE |
| MASTER-003 | ARCH-009, SEC-005, LAY-020 | SAME_ROOT_CAUSE | Promo `useState(() => readStorage())` vs SSR false | FIX_BEFORE_PRODUCTION |
| MASTER-004 | ARCH-011, SEC-009, SEC-010, SEC-014 | SAME_ROOT_CAUSE | Drawer persistence key + partial validation | REFACTOR |
| MASTER-005 | SEC-007, QA-002 | DUPLICATE | CI workflow scope | FIX_NOW |
| MASTER-006 | QA-004 | INDEPENDENT | Test expects Lakers; `express-day.json` does not | FIX_NOW |
| MASTER-007 | SEO-003, A11Y-005 | SAME_ROOT_CAUSE | No home `h1` | FIX_BEFORE_PRODUCTION |
| MASTER-008 | SEC-006, ARCH-013, QA-006 | SAME_ROOT_CAUSE | Missing `error.tsx` / `not-found.tsx` / `loading.tsx` | FIX_BEFORE_PRODUCTION |
| MASTER-009 | ARCH-002, DATA-007 | SAME_ROOT_CAUSE | Client bundles import JSON directly | FIX_BEFORE_API_INTEGRATION |
| MASTER-010 | LAY-002, DS-011 | RELATED | Scrollbar gap spec vs `--scrollbar-gap` | REVALIDATE |
| MASTER-011 | A11Y-006, A11Y-007 | RELATED | Reference greens/muted vs WCAG 4.5:1 | REQUIRES_OWNER_DECISION |
| MASTER-012 | UX-006, QA-007 | SAME_ROOT_CAUSE | Empty slip copy not gated | FIX_NOW |
| MASTER-013 | ARCH-001, DATA-020, DS-001, … | INTENTIONAL_BEHAVIOUR | Suitable mock architecture / patterns | PRESERVE |

**QA-004 correction spec (implementation P1, from 07A):**

1. After `[data-kind="sports"]` **Add to bet slip**, assert **current** express leg labels from [`express-day.json`](../src/data/en/express-day.json) / i18n — not **Lakers**.
2. Optionally assert slip selection count or combined odds string.
3. Update [`tests/phase3-interactions.spec.ts`](../tests/phase3-interactions.spec.ts) identically.
4. Add assertion: empty-state string **absent** when selections exist (**UX-006** guard).
5. No `test.skip`; do not revert mock data to satisfy tests.

---

## 7. Technical debt assessment

| Debt class | Representative MASTER / IDs | Current cost | If unresolved | Remediation phase |
|------------|------------------------------|--------------|---------------|-------------------|
| **TESTING_DEBT** | MASTER-005, 006, QA-005–008 | Red CI / false confidence | Regressions slip | P1, P6, P11 |
| **ACCESSIBILITY_DEBT** | A11Y-001–004, MASTER-012 | Keyboard/focus failures | Legal/UX risk at prod | P2–P3 |
| **ARCHITECTURAL_DEBT** | MASTER-009, ARCH-004, ARCH-005 | Harder API swap | Rewrite cost | P7 |
| **DESIGN_SYSTEM_DEBT** | DS-004–006, DS-016 | Token drift, review noise | Inconsistent UI | P4 |
| **MAINTENANCE_DEBT** | ARCH-016–017, QA-014 | Lint noise, bundle size | Slow PRs | P2–P5 |
| **SECURITY_DEBT** | SEC-001–002, MASTER-008 | Unknown prod headers | Embed/XSS policy gaps | P9 |
| **PERFORMANCE_DEBT** | PERF-006–011 | Unmeasured | Premature optimize avoided | P8 |
| **DOCUMENTATION_DEBT** | AGENTS.md vs Git (01) | Wrong agent assumptions | Rework | P3 |

No arbitrary numeric scores.

---

## 8. Over-engineering and simplification

**Do not introduce:** Zustand, Redux, TanStack Query, MSW framework, white-label DI, second unit-test runner without phase gate proof.

| Area | Current | Problem | Simpler approach | Risk |
|------|---------|---------|------------------|------|
| Collapse sync | LAY-005, LAY-007 | `document.querySelector` grid sync | Single React + `data-*` contract | Medium |
| Bet slip panel | Large `bet-slip-panel.tsx` | Hard to change safely | Extract only when fixing UX-006 / A11Y-004 | Medium |
| Odds format | DATA-005 | Duplicated formatters | One `formatOdds` in `src/lib/` | Low |
| Express tests | QA-004 | Copy coupling | Fixture-driven assertions | Low |
| Toolbar | Monolithic toolbar TSX | Size growth | **Continue** `toolbar-dropdown.tsx` (P8.38) | Low if P8-gated |

**Genuinely beneficial abstractions:** repository layer (**MASTER-013**), `cn()` + tokens, Playwright `data-ui` contract, Radix scroll/tooltip in proven surfaces.

---

## 9. Design-system remediation strategy

- **Preserve semantic names** when hex matches (e.g. `nav-mid`, `sidebar-sport-sublink-text`, `tooltip-text` @ `#276aa5`) — dedupe via **primitives** only, not by deleting semantic tokens.
- **Phase P4 (visual-preserving):** DS-004/005 TSX cleanup; DS-006 gap token; DS-012 clear-slip width; DS-015 extend validation only for codified rules.
- **Separate track:** MASTER-011 contrast changes = **reference vs a11y** — owner approval before visual change.
- **Do not** merge tokens solely because hex matches (**USER-CORRECTIONS** / P8 locks).

---

## 10. Component architecture strategy

| Component / area | Action | Phase |
|------------------|--------|-------|
| `SportbookShell`, `BetSlipProvider`, repos | **Preserve** | — |
| `SmoothCollapse` | Harden focus (**A11Y-002**) | P3 |
| `SbScrollSelect` | Escape dismissal (**A11Y-003**) | P3 |
| `bet-slip-panel.tsx` | UX-006 + clear-slip trap (**A11Y-004**) | P2–P3 |
| `match-dashboard-toolbar.tsx` + flyouts | Complete **P8.37–39** then stabilize hooks for tests | P6 |
| `event-row` / markets drawer | Move mock markets to repo (**DATA-004**) | P7 |

No new top-level folder architecture.

---

## 11. Backend integration readiness

| Item | Classification |
|------|----------------|
| Keep repository interfaces; add runtime validation at boundary | **REQUIRED_BEFORE_API_INTEGRATION** |
| Remove client JSON imports (**MASTER-009**) | **REQUIRED_BEFORE_API_INTEGRATION** |
| Split live route payload (**ARCH-003**) | **REQUIRED_BEFORE_API_INTEGRATION** |
| Error/loading routes (**MASTER-008**) | **REQUIRED_BEFORE_PRODUCTION** |
| Zod/schemas for feeds + coupon | **REQUIRED_BEFORE_API_INTEGRATION** |
| Real auth, payments, settlement | **DEFERRED BY DESIGN** |
| TanStack Query / SSE | **DEFER_UNTIL_NEEDED** |

---

## 12. Multi-brand and multi-website readiness

| Capability | Today | Minimal prep | Defer |
|------------|-------|--------------|-------|
| Colors / typography | Single `data-theme="default"` | Primitives layer (**DS-001**) | Full theme switcher |
| Logos / copy | Messages + static assets | **SEO-006** config hook sketch | Per-client folders |
| Languages | `en` only | **ARCH-019** locale param pattern | Extra catalogs |
| iframe vs standalone | **SEC-002** undecided | Owner policy → headers | Implementation |
| Feature flags | None | None | Until product list exists |

---

## 13. Priority matrix (summary)

| Priority | Criteria | Examples |
|----------|----------|----------|
| **P0** | — | **None** for mock product; CI red on stale tests ≈ engineering blocker |
| **P1** | Confirmed defect or regression gate | MASTER-005, 006, 012, A11Y-001–004, MASTER-003 |
| **P2** | Maintainability, moderate a11y, layout revalidation | MASTER-010, DS debt, DATA-005 |
| **P3** | Hygiene, optional perf, docs | PERF-003, ARCH-016, QA-001 optional RTL |

---

## 14. Decision register (selected)

| Master / ID | Decision | Justification |
|-------------|----------|---------------|
| MASTER-006 | FIX_NOW | 07A proved stale test |
| MASTER-012 | FIX_NOW | Confirmed functional defect |
| MASTER-011 | REQUIRES_OWNER_DECISION | Reference visual lock |
| SEC-002 | REQUIRES_OWNER_DECISION | Embed policy |
| DATA-019 | REQUIRES_OWNER_DECISION | Mock vs real filter |
| SEO-007 | REQUIRES_OWNER_DECISION | Indexing in iframe |
| ARCH-004 | DEFER | No active blocker |
| MASTER-013 | PRESERVE | Suitable seam |
| TanStack Query | DEFER | No API |

Full per-MASTER decisions: §5 + traceability JSON.

---

## 15. Dependency map

```mermaid
flowchart TD
  P1[P1_tests_CI]
  P2[P2_slip_UX006]
  P3[P3_a11y_primitives]
  P4[P4_tokens]
  P5[P5_layout_revalidate]
  P6[P6_P8_toolbar_tests]
  P7[P7_data_API_prep]
  P8[P8_perf]
  P9[P9_security_shell]
  P10[P10_SEO]
  P11[P11_CI_depth]
  P1 --> P2 --> P3
  P1 --> P4 --> P5
  P3 --> P6
  P2 --> P6
  P6 --> P7
  P7 --> P8
  P7 --> P9 --> P10
  P9 --> P11
```

**Blocking decisions (non-blocking for P1–P3):** MASTER-011 contrast, SEC-002 framing, DATA-019 filter semantics, SEO-007 indexing.

---

## 16. Active development protection

| Area | Status | Rule |
|------|--------|------|
| Toolbar P8.37–39 | IN_PROGRESS | Defer **QA-005** specs until visual **ACCEPTED**; **P1** test fix OK |
| Dashboard feed/cards | WIP | No **DATA** refactors on same files until P8 band quiesces |
| Bet slip UX-006 | Safe in **P2** | Coordinate with stake band if touching layout |
| Sidebars | Structural tests exist | **A11Y-002** coordinate with deck work |

Do not freeze all feature development.

---

## 17. Existing implementations to preserve

| Item | Why | Consumers | Do not break |
|------|-----|-----------|--------------|
| ARCH-001 / DATA-020 repository seam | Clean mock → API swap | All pages | Direct JSON in clients without plan |
| DS-001 token pipeline | User locks + P8 | All UI | Raw hex in TSX |
| LAY-001 three-contract shell | Reference geometry | Playwright layout specs | Column widths without P2/P8 gate |
| `data-ui` / `data-region` selectors | QA contract | 632 Playwright tests | Rename without codemod |
| `check:css-vars` | Prevents legacy vars | CI (future) | Disable |
| Reference-compare ceilings | Regression harness | `test:reference-compare` | Treat as acceptance |
| PERF-005/014/018 patterns | Suitable per audit | Sports icons, motion | Replace without measure |

See **MASTER-013** original ID list in traceability JSON.

---

## 18. Regression risk matrix

| Area | Proposed change | Existing protection | Gap | Verification | Risk | Pri |
|------|-----------------|---------------------|-----|--------------|------|-----|
| Express add-to-slip | P1 test fix | `bet-slip-save-load` | Lakers stale | `test:integration` | Low | P1 |
| Bet slip copy | UX-006 fix | 06C.2 manual | QA-007 | Playwright guard | Med | P1 |
| Clear-slip dialog | A11Y-004 trap | Save/load clicks Clear | Focus assert | Playwright | Med | P2 |
| Toolbar dropdown | P8.37–39 | Toolbar visibility spec | QA-005 | New e2e post-ACCEPTED | High | P6 |
| Desktop visual | Token P4 | reference-compare ceilings | Not acceptance | On-risk PR | Med | P11 |
| Promo hydration | MASTER-003 fix | `betting-panel-mobile-app.spec` | Hydration assert | `next build` + e2e | Med | P2/P9 |
| SmoothCollapse | A11Y-002 | Manual | Automated | Unit/e2e focus | Med | P3 |
| Sidebar collapse | LAY-006 | Layout specs | 1024 band | Playwright + CDP | Med | P5 |
| Coupon shape | MASTER-001 | Save/load happy path | Malformed storage | New cases | Med | P7 |
| API swap | MASTER-009 | Repos on server only | Client imports | Lint rule / review | High | P7 |
| i18n/home h1 | MASTER-007 | SEO audit | Automated | DOM assert | Low | P10 |
| Calendar/time filter | DATA-019 owner | 06C.2 manual | QA-008 | Playwright smoke | Med | P11 |

---

## 19. Phase-wise implementation roadmap

### P1 — Baseline stabilization & regression protection

| Field | Content |
|-------|---------|
| **Objective** | Trustworthy `test:integration` + CI static gates |
| **MASTER / IDs** | MASTER-005, 006; QA-014 hygiene |
| **Scope** | [`tests/p7-integration.spec.ts`](../tests/p7-integration.spec.ts), [`phase3-interactions.spec.ts`](../tests/phase3-interactions.spec.ts), [`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml) |
| **Exclusions** | Toolbar P8 visuals |
| **Prerequisites** | None |
| **Acceptance** | `npm run lint`, `typecheck`, `check:css-vars`, `test:integration` pass |
| **Rollback** | Revert test/CI commits only |
| **Effort** | **S** |

### P2 — Confirmed functional defects & slip state

| Field | Content |
|-------|---------|
| **Objective** | UX-006; optional MASTER-002/003 if touching slip panel |
| **MASTER / IDs** | MASTER-012, 002, 003 |
| **Scope** | `bet-slip-panel.tsx`, promo widget init pattern |
| **Tests** | Playwright UX-006 guard; `bet-slip-save-load` still green |
| **Effort** | **S–M** |

### P3 — Shared accessibility primitives

| Field | Content |
|-------|---------|
| **Objective** | A11Y-001–004, MASTER-007 h1 strategy |
| **Scope** | `SmoothCollapse`, `SbScrollSelect`, clear-slip dialog, championship header, home page |
| **Exclusions** | MASTER-011 contrast |
| **Tests** | Targeted Playwright focus specs |
| **Effort** | **M** |

### P4 — Design tokens & DS hygiene (visual-preserving)

| Field | Content |
|-------|---------|
| **MASTER / IDs** | DS-004–006, DS-012, DS-015 |
| **Exclusions** | Reference color changes |
| **Effort** | **M** |

### P5 — Layout & responsive revalidation

| Field | Content |
|-------|---------|
| **Objective** | Re-run 04B matrix @ **3000**; MASTER-010 decision |
| **IDs** | LAY-002, LAY-006, 04B |
| **Effort** | **M** |

### P6 — P8 toolbar completion + tests

| Field | Content |
|-------|---------|
| **Objective** | ACCEPT P8.37–39; **QA-005** coverage + stable `data-ui` |
| **Exclusions** | Unrelated dashboard refactors |
| **Effort** | **L** (feature + tests) |

### P7 — Data layer & API preparation

| Field | Content |
|-------|---------|
| **MASTER / IDs** | MASTER-009, 001, 004; DATA-004–006 |
| **Exclusions** | Real HTTP |
| **Effort** | **L** |

### P8 — Performance measure-then-tune

| Field | Content |
|-------|---------|
| **Objective** | Replicate 06A.2 on clean commit; address proven PERF-006–011 |
| **Effort** | **M–L** |

### P9 — Security & production shell

| Field | Content |
|-------|---------|
| **MASTER / IDs** | MASTER-008, SEC-001, SEC-017, SEC-008 audit |
| **Deliverables** | `error.tsx`, `not-found.tsx`, deploy header playbook |
| **Effort** | **M** |

### P10 — SEO & i18n readiness

| Field | Content |
|-------|---------|
| **IDs** | SEO-001–010 (minus owner-blocked) |
| **Effort** | **M** |

### P11 — CI depth & acceptance

| Field | Content |
|-------|---------|
| **Objective** | Optional reference-compare on release; calendar smoke; `verify` gate |
| **IDs** | QA-008, QA-001, QA-009 |
| **Effort** | **M** |

---

## 20. Specialist responsibilities

| Role | Phases | Focus |
|------|--------|-------|
| Principal architect | P7, P9 | API boundary, error architecture |
| Senior Next.js FE | P1–P3, P6 | Tests, slip, toolbar, RSC boundaries |
| Design system | P4 | Tokens, validation |
| Layout | P5 | 04B revalidation |
| Performance | P8 | 06A.2 replay |
| Security | P9 | Headers, storage, audit |
| A11y/UX | P3, P10 | MASTER-007, 011 owner liaison |
| QA strategist | P1, P11 | CI, matrices, coverage |

---

## 21. Acceptance criteria and quality gates

| Phase | Gate |
|-------|------|
| P1 | `lint` + `typecheck` + `check:css-vars` + `test:integration` green |
| P2 | UX-006 Playwright guard; save/load pass |
| P3 | A11Y-001–004 manual checklist + new automated checks |
| P4 | `check:css-vars` pass; no new raw hex in TSX |
| P5 | 04B matrix report updated or gaps accepted by owner |
| P6 | P8 intake **ACCEPTED** + toolbar e2e |
| P7 | No client JSON imports for home feeds (lint/review) |
| P8 | New `evidence/06a2` or successor baseline |
| P9 | Error routes render; header doc for deploy |
| P10 | Home `h1`; metadata strategy doc |
| P11 | CI job includes static gates; release checklist uses `verify` |

**Proportionate rule:** not every PR runs full 632 tests — run `test:integration` + affected specs by risk (§18).

---

## 22. Deferred improvements

- Multi-brand theme switching (**DS-002**)
- TanStack Query / realtime (**DATA-022**)
- Vitest/RTL (**QA-001**) unless Playwright cost explodes
- Full WCAG certification / axe-ci
- Virtualized lists (**PERF-020**)
- Shell decomposition (**ARCH-004**) until API pressure
- Contrast redesign (**MASTER-011**) until owner approves

---

## 23. Owner decisions required

1. **MASTER-011** — Reference greens/muted vs WCAG contrast  
2. **SEC-002** — iframe embedding and `frame-ancestors` policy  
3. **DATA-019** — Time filter: visual-only vs data filtering  
4. **SEO-007** — Indexing for standalone vs embedded  
5. **LAY-002** — Scrollbar 3px gap vs measured ~1.44px  
6. Brand/metadata centralization (**SEO-006**) timing  

Unrelated work may proceed while these are open.

---

## 24. Remaining uncertainties

- **A11Y-019** — Skip-link on-screen reveal inconclusive in Electron CDP  
- **A11Y-018** — Two-Escape odds-change (closed in 06C.2 narrative; low priority)  
- **04B** — Measured @ port **3001** and commit **54a1ae5**; WIP toolbar/shell may shift geometry  
- **06A.2** — Bundle metrics on pre-P8 dirty tree  
- **07** — Full `test:e2e` / reference-compare pass rate unknown on CI vs local  
- **ARCH-009** — POSSIBLY_OUTDATED if promo widget refactored during P8  

---

## 25. Recommended first implementation phase

**Start with P1** — fix **MASTER-006** (express test assertions per §6), add **MASTER-005** CI steps, clear **QA-014** lint warnings. This is low conflict with **P8.37–39** toolbar work and restores confidence in `test:integration` before slip/a11y code changes.

---

**End of Step 08 consolidated roadmap.**

**Audit status:** **08 COMPLETE** (planning document)  
**Application production readiness:** **NOT READY**  
**Next action:** User approval → execute **P1** as a focused implementation task (separate from P8 visual turns unless combined explicitly).