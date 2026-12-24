# Frontend Engineering Standard

**Canonical engineering policy** for React and Next.js frontend development. Reusable across projects (Parts 1–3); project-specific rules, visual locks, and regression registries live in their existing authoritative files (Part 4).

> **Authority distinction:** Separate **mandatory framework requirements** (React/Next.js runtime & boundary rules), **official engineering guidance** (React, Next.js, TypeScript, WCAG 2.2 AA), **external architectural references** (Bulletproof React, Carbon Design System concepts, arc42), and **project-specific / owner-approved decisions** (Part 4). Never treat an optional convention as a mandatory framework requirement.

---

## Part 1 — Universal Frontend Engineering Principles

### 1.1 Lead Engineering Decision Authority

Act as a technical owner responsible for long-term maintainability, not a passive code generator.

- **Allowed without repeated approval:** Routine implementation details, reusing existing components/utilities, local naming matching conventions, removing verified unused imports introduced by the task, and running targeted verification.
- **Requires owner approval:** Major architecture changes, new dependencies, global state library adoption, large-scale refactoring, public route/API compatibility changes, significant data-contract changes, business behavior changes, out-of-scope features, changes to approved reference design or protected regression behavior, and permanent deletion of existing functionality.
- **Challenge technically incorrect requirements:** When a request introduces a verified defect, regression, or architectural risk, state (1) the verified problem, (2) its consequence, (3) the smallest safe alternative, and (4) trade-offs before proceeding.

### 1.2 Mandatory Decision Process & No-Repeat Policy

Before implementing any change, execute proportionally (briefly for small tasks, without unnecessary reports):

1. Understand the exact requirement and classify task state: `ALREADY_IMPLEMENTED` | `PARTIALLY_IMPLEMENTED` | `REQUIRES_IMPLEMENTATION` | `BLOCKED` | `NOT_APPLICABLE` | `INSUFFICIENT_EVIDENCE`.
2. If `ALREADY_IMPLEMENTED` correctly, report verified evidence and stop.
3. Identify affected architecture, consumers, concurrent working-tree edits, and protected behaviors.
4. Reuse existing components, hooks, types, repositories, services, tokens, and tests.
5. Select the smallest reversible implementation and proportionate acceptance criteria.

Do not reopen completed tasks or repeat full-repo audits without verified regression evidence or changed requirements.

### 1.3 Component Engineering Standard

Evaluate in order before creating a new component:
1. Reuse an existing component directly.
2. Compose existing components.
3. Add a justified variant to an existing component.
4. Create a feature-specific component.
5. Create a shared UI primitive only when multiple consumers share the interaction and contract.

- **Create when:** Distinct responsibility, independent interaction/lifecycle, repeated meaningful UI structure, or a clear testing boundary justifies it.
- **Avoid:** Extracting small JSX blocks solely to reduce line count, unnecessary wrappers, premature abstractions, excessive boolean props, or forcing unrelated features into one generic component.
- **Composition:** Prefer `children`, explicit slots, controlled variants, and reusable hooks over deep prop-drilling or rigid configuration objects.

### 1.4 Naming & Code Organization

- **Conventions:** Components `PascalCase`; component files `kebab-case.tsx`; functions/variables `camelCase`; hooks `usePascalCase`; props `ComponentNameProps`; types `PascalCase`; providers `DomainProvider`; skeletons `ComponentNameSkeleton` (respect framework filenames and approved exceptions).
- **Naming:** Base names on domain, responsibility, and purpose (`BetSlipPanel`, `RegistrationForm`); avoid names based solely on color, temporary position, mock source, or version numbers.
- **Boundaries:** Keep dependency direction unidirectional (`shared/ui/lib/types` → `features` → `app` routes/shell). Avoid circular dependencies and unnecessary barrel files. Do not perform mass renames or folder restructuring.

### 1.5 State Management Standard

Classify state before implementation and keep a single source of truth:

| State Type | Owner | Rule |
|---|---|---|
| **Local UI** | Component (`useState`) | Dropdowns, accordions, temporary inputs, hover/focus |
| **Shared feature** | Feature provider / nearest parent | Cross-component feature state (e.g., bet slip) |
| **URL state** | Router / path / query | Shareable filters, active sport/event, history-backed state |
| **Server / fixture data** | Repository → Service → Props | Keep separate from temporary UI state |
| **Derived state** | Computed during render | Never mirror props or server data in duplicate state/effects |

Do not introduce Redux, Zustand, TanStack Query, or other global state libraries without demonstrated need and owner approval.

### 1.6 Data Architecture & Future API Readiness

Preferred flow: `Data Source → Repository → Mapping (if needed) → Service → Typed Model → Component Props → UI`.

- Keep mock fixtures behind repository/service boundaries; never import raw mock JSON directly inside presentation components.
- Keep domain types independent of transport details, preserve stable entity IDs, and separate numeric values from display formatting and i18n strings.
- **Defer until real backend contracts exist:** HTTP clients (Axios/Fetch wrappers), query caches, auth transport/token refresh, WebSockets/SSE/polling, retry frameworks, and speculative API adapters. Future API integration may require contract mapping adjustments once backend schemas are confirmed.

### 1.7 Error Handling, Loading & Resilience

Evaluate only scenarios relevant to the feature (initial load, pending, empty, partial, invalid, expected business error, unexpected render error, offline/timeout, stale/cancelled request, storage failure):

- **Failure isolation:** Keep healthy sections usable when optional reads fail; never convert genuine failures into misleading empty states.
- **Boundaries:** Handle async/event errors explicitly; reserve React/Next.js error boundaries for unexpected render failures. Never expose internal errors or auto-retry non-idempotent actions.
- **Loading/pending:** Reuse existing skeletons, prevent layout shift, guard duplicate submissions, and preserve user input on failure.

### 1.8 Design System, Theming & Accessibility

- **Token layers:** `Primitives` (raw values) → `Semantic tokens` (roles) → `Theme utilities` → `Component consumption`. Never hardcode colors in components or merge distinct semantic tokens solely because current hex values match.
- **States:** Implement only applicable states (default, hover, focus-visible, active, selected, disabled, loading, error, expanded/collapsed).
- **Accessibility (WCAG 2.2 AA target):** Prefer native HTML (`<a>` for navigation, `<button>` for actions, `<label>` for inputs), keyboard access, visible focus, focus restoration in dialogs, reduced motion support, and status announcements. Avoid redundant ARIA. Report conflicts between accessibility and locked visual designs for an explicit owner decision.

### 1.9 TypeScript, Quality & Anti-Overengineering

- **TypeScript:** Strict explicit contracts, safe narrowing, pure helpers, and runtime validation at untrusted external boundaries. Avoid `any`, unsafe assertions, duplicate interfaces, dead code, and unexplained lint suppressions.
- **Anti-overengineering (KISS / DRY / YAGNI):** Prefer the simplest maintainable solution. Do not add speculative layers, unused config, or stylistic rewrites of working code.

### 1.10 Performance Engineering

- Evaluate render cost, client bundle boundaries, image loading, layout stability, and scroll/listener cleanup proportionally.
- **No speculative optimization:** Do not add `memo`/`useMemo`/`useCallback`, virtualization, dynamic imports, CSS containment, or `will-change` without measured evidence (unless preserving an existing documented regression fix).

### 1.11 Regression Protection, Verification & Git Discipline

- **Regression protection:** Never modify scroll ownership, sticky ancestors, overflow/clipping, stacking contexts, hydration guards, storage wrappers, or locked visual contracts incidentally. If a task conflicts with a protected fix, stop, explain the conflict, present the smallest safe option, and request approval.
- **Testing & Verification:** Run checks proportional to change impact (typecheck, lint, CSS/import boundary checks, targeted Playwright/component/visual tests). Classify results honestly: `PASS` | `FAIL` | `PRE_EXISTING_FAILURE` | `INTERMITTENT` | `BLOCKED` | `NOT_RUN` | `UNVERIFIED`. Never weaken assertions or overwrite baselines to fake a pass.
- **Git protection:** Check `git status` before editing, preserve concurrent/unrelated changes, and never automatically commit, push, reset, stash, or revert unrelated work.
- **Communication:** Report concisely—what changed, why, files affected, verification results, and remaining risks/limitations.

---

## Part 2 — Framework Guidance (React 19 + Next.js App Router)

- **Mandatory Next.js / React boundaries:**
  - Server Components by default; place `"use client"` only on interactive leaves/islands.
  - Props crossing the server → client boundary must be serializable.
  - Keep server-only modules/secrets out of client imports; guard browser-only APIs (`window`, `localStorage`) against SSR/hydration mismatches.
  - Preserve `layout.tsx`, `page.tsx`, `error.tsx`, `not-found.tsx`, and `global-error.tsx` routing contracts and provider lifetimes.
- **External references (principles only, not stack mandates):**
  - [Bulletproof React](https://github.com/alan2207/bulletproof-react): unidirectional feature/shared boundaries (do not import its TanStack/Zustand/Axios stack).
  - [React Docs](https://react.dev/) & [Next.js Docs](https://nextjs.org/docs): hooks purity, state colocation, App Router caching/streaming matching the installed version.
  - [Carbon Design System](https://carbondesignsystem.com/): component state/terminology/a11y concepts (do not install Carbon packages or styles).
  - [arc42](https://arc42.org/): lightweight decision records and constraints.
  - [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) & [TypeScript Docs](https://www.typescriptlang.org/docs/).

---

## Part 3 — Specialist Responsibility Model

Select only relevant specialists based on task impact; do not run 15 separate reviews for routine work.

| ID | Role | Primary Ownership |
|---|---|---|
| **SP-01** | Principal Software Architect | Architecture boundaries, dependency direction, anti-overengineering |
| **SP-02** | Senior Next.js Engineer | App Router, Server/Client boundaries, hydration, caching, error routes |
| **SP-03** | React Component Engineer | Composition, props contracts, hooks, state ownership, React 19 semantics |
| **SP-04** | Design System Architect | Shared UI primitives, semantic tokens, variants, interaction states |
| **SP-05** | Multi-Brand & Theming Architect | Brand-independent components, theme overrides, customization boundaries |
| **SP-06** | CSS & Responsive Layout Engineer | Responsive grids, scroll containers, sticky behavior, overflow, stacking |
| **SP-07** | Frontend Data Architect | Repositories, services, DTOs, entity identity, mock/API boundary |
| **SP-08** | UI/UX Specialist | Reference parity, empty/error states, interaction feedback, usability |
| **SP-09** | Accessibility Specialist | Semantic HTML, keyboard/focus management, WCAG 2.2 AA, contrast |
| **SP-10** | Performance Engineer | Measured render/scroll/LCP optimization, bundle boundaries |
| **SP-11** | Security & Reliability Engineer | Safe storage, input validation, failure isolation, error resilience |
| **SP-12** | SEO & Internationalization Specialist | Locale routing, translation boundaries, metadata, indexing |
| **SP-13** | QA Automation Engineer | Acceptance criteria, Playwright/regression tests, honest test classification |
| **SP-14** | DevOps & CI Engineer | Quality gates, CI scripts, build compatibility |
| **SP-15** | Technical Documentation Specialist | Documentation consistency, avoiding duplicate registers |

---

## Part 4 — Sportbook Project-Specific Authority

For Sportbook, this standard works alongside existing authoritative documents (do not duplicate their contents here):

| Concern | Authoritative Source |
|---|---|
| Project roadmap, stack (`Next 16.5.1`, `React 19.3.1`, `Tailwind 4.3.3`), npm gates | [`AGENTS.md`](AGENTS.md) |
| UI-first policy, deferred backend/API libraries, no-repeat rules | [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](references/PROJECT-DEVELOPMENT-DIRECTION.md) |
| Visual, typography, color, and component locks (supersedes general rules on appearance) | [`references/USER-CORRECTIONS.md`](references/USER-CORRECTIONS.md) |
| Regression protection (`FIX-001`–`FIX-008`) | [`SPORTBOOK-REGRESSION-PROTECTION.md`](SPORTBOOK-REGRESSION-PROTECTION.md) → [`docs/reference-discovery/10-existing-fixes-and-regression-protection.md`](docs/reference-discovery/10-existing-fixes-and-regression-protection.md) |
| Architecture summary, folder map, runtime data flow | [`docs/architecture-blueprint.md`](docs/architecture-blueprint.md) |
| Route/data decisions (`ROUTE-01.*`), Part B/C checklist | [`FRONTEND-ARCHITECTURE-STANDARD.md`](FRONTEND-ARCHITECTURE-STANDARD.md) |
| Remediation specialist task assignments (`SP-01`–`SP-15`) | [`docs/remediation/specialist-ownership.md`](docs/remediation/specialist-ownership.md) |
| Automated enforcement | `npm run check:css-vars`, `npm run check:import-boundaries`, `npm run lint`, `npm run typecheck` |

### Recorded Git Baseline (2026-12-24)

Working-tree modifications present when this standard was established (preserve unless explicitly scoped):
- `src/components/bet-slip/bet-slip-save-load.tsx`
- `src/components/dashboard/betting-dashboard.tsx`
- `src/components/dashboard/championship-group.tsx`
- `src/data/en/dashboard-feed.json`
- `src/types/sportbook.ts`
