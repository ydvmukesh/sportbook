# Sportbook — UI-first development direction

Standing owner policy adopted 2026-12-22. Agents follow this on every task. It does **not** replace P8 visual gates or [`USER-CORRECTIONS.md`](USER-CORRECTIONS.md).

## Authority mapping

| Named in this policy | Live source of truth |
|---|---|
| `SPORTBOOK-REGRESSION-PROTECTION.md` | Root alias → [`docs/reference-discovery/10-existing-fixes-and-regression-protection.md`](../docs/reference-discovery/10-existing-fixes-and-regression-protection.md) (FIX-001–FIX-008). Do not duplicate FIX content. |
| Visual / token / component locks | [`USER-CORRECTIONS.md`](USER-CORRECTIONS.md) and P8 intake win over this policy when they conflict on appearance. |
| Specialist IDs | [`docs/remediation/specialist-ownership.md`](../docs/remediation/specialist-ownership.md). Assign only relevant specialists. Extra roles (SP-11, SP-12, SP-14, SP-15) only when the task needs them. |
| Decision labels below | Apply to **new** UI/architecture work. Do **not** rewrite [`docs/remediation/decisions.md`](../docs/remediation/decisions.md) (OD-01–OD-13 stay as recorded). |
| Roadmap / npm / P8 ACCEPTED | [`AGENTS.md`](../AGENTS.md) |

---

# PROJECT DEVELOPMENT DIRECTION
# UI-First Development with Strong Frontend Architecture

Act as a Senior Frontend Engineering Team.

The current project phase prioritizes frontend UI
development and maintainable architecture.

Real backend API integration is intentionally deferred
until actual API documentation and business contracts
are available.

## Current development priorities

1. Reference-based UI accuracy.
2. Stable and reusable responsive layouts.
3. Dynamic routing and navigation architecture.
4. Reusable and composable React components.
5. Strong TypeScript contracts.
6. Existing design-system and semantic-token reuse.
7. Multi-brand customization flexibility.
8. Clear data and state ownership.
9. Mock-data-driven frontend development.
10. Accessibility and interaction consistency.
11. Preservation of existing performance fixes.
12. Minimum unnecessary complexity and future rework.

## Architecture principles

- Preserve suitable existing architecture.
- Reuse existing components before creating new ones.
- Separate presentation from data-access responsibilities.
- Keep UI components independent of backend providers.
- Reuse existing repositories and services.
- Prefer typed props and clear component contracts.
- Keep business calculations separate from formatting.
- Avoid duplicated sources of truth.
- Prefer local state for local interactions.
- Use shared state only where genuinely required.
- Support dynamic content through mock fixtures.
- Preserve existing routing and navigation behavior.
- Design for extension without speculative abstractions.

## Future API integration policy

Do not prematurely finalize or implement:

- Axios versus Fetch
- TanStack Query
- Zustand or Redux
- API interceptors
- Authentication architecture
- Token refresh mechanisms
- API response schemas
- Backend-specific adapters
- WebSocket, SSE or polling
- Request retry policies
- Server-state caching strategies
- Transaction infrastructure

These decisions must be evaluated when actual
backend contracts and requirements are available.

Do not install libraries solely for anticipated
future functionality.

Do not invent backend endpoints or payloads.

Prepare frontend interfaces where justified by
current UI requirements.

## Dynamic UI readiness

For each relevant feature identify applicable:

- Loading state
- Empty state
- Error state
- Success state
- Disabled state
- Selected state
- Updating state
- Responsive behavior

Use mock data and local interaction simulation.

Error, loading, empty, pending, and retry conventions: [`ERROR-AND-UI-STATE-HANDLING.md`](ERROR-AND-UI-STATE-HANDLING.md).

Do not invent unconfirmed business rules.

Do not implement every possible state unnecessarily.

## Specialist ownership

Assign only relevant specialists to each task.

- SP-01: Architecture decisions
- SP-02: Next.js routing and rendering
- SP-03: React component architecture
- SP-04: Design-system consistency
- SP-05: Multi-brand flexibility
- SP-06: Responsive layout and scrolling
- SP-07: Frontend data ownership
- SP-08: UI/UX and reference behavior
- SP-09: Accessibility
- SP-10: Rendering performance
- SP-13: Targeted regression verification

Use additional specialists only when relevant.

Do not repeat investigations across specialists.

## Mandatory no-repeat policy

Before every task:

1. Read relevant existing implementation.
2. Reuse existing verified evidence.
3. Identify only missing requirements.
4. Preserve completed remediation work.
5. Implement the smallest justified change.
6. Verify affected functionality.
7. Record new findings where necessary.

Do not repeat full-project audits.
Do not regenerate existing documentation.
Do not create duplicate architecture plans.
Do not reopen resolved issues without evidence.

## Mandatory regression protection

Follow SPORTBOOK-REGRESSION-PROTECTION.md.

Preserve all previously resolved issues,
manual fixes and accepted visual behavior.

Pay particular attention to:

- Fast scrolling white flashes
- Independent scrolling
- Sticky elements
- Layout stability
- Hydration
- Sidebar state
- Existing accessibility fixes
- Design tokens
- Existing data flow

## Decision-making policy

Every significant architectural decision must
have a verified technical justification.

Classify decisions as:

- REQUIRED_NOW
- PRESERVE_EXISTING
- SAFE_TO_DEFER
- API_CONTRACT_REQUIRED
- OWNER_DECISION_REQUIRED

Do not make assumptions about future backend behavior.

Ask the owner only when a genuinely blocking
decision cannot be resolved from current evidence.

## Execution policy

For ordinary UI tasks, proceed directly with
existing architecture where appropriate.

Use focused planning only when a new architectural
decision, dependency or significant regression
risk is identified.

Avoid long repetitive planning cycles.

Do not introduce unrelated improvements.

Complete one approved scope at a time.
