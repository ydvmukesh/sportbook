---
description: UI-first standing policy; mock data until API contracts; no-repeat; preserve regression fixes
trigger: always_on
---

# UI-first development

**Full policy:** [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](../../references/PROJECT-DEVELOPMENT-DIRECTION.md). Read it at session start with [`AGENTS.md`](../../AGENTS.md).

## Hard gates

- Frontend UI and mock fixtures first. Real backend integration waits for actual API docs and contracts.
- Do **not** install Axios, TanStack Query, Zustand, Redux, or other data/auth libraries for anticipated future work.
- Do **not** invent backend endpoints, payloads, or unconfirmed business rules.
- Reuse existing components, repositories, services, tokens, and routing. Smallest justified change only.
- One approved scope at a time. No unrelated refactors. No full-project re-audits or duplicate architecture docs.
- P8 / [`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md) still win on visual locks.

## Regression

Follow [`SPORTBOOK-REGRESSION-PROTECTION.md`](../../SPORTBOOK-REGRESSION-PROTECTION.md) (alias of the FIX-001–FIX-008 registry). Preserve scroll, sticky, hydration, sidebar, a11y, token, and data-flow fixes.

## Decisions

Classify significant choices as `REQUIRED_NOW` | `PRESERVE_EXISTING` | `SAFE_TO_DEFER` | `API_CONTRACT_REQUIRED` | `OWNER_DECISION_REQUIRED`. Ask the owner only when evidence cannot resolve a blocker.
