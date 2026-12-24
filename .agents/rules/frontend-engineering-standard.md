# Senior Frontend Engineering Standard

**Canonical policy:** [`FRONTEND-ENGINEERING-STANDARD.md`](../../FRONTEND-ENGINEERING-STANDARD.md). Read relevant sections before architecture, component, state, data, Next.js, or regression-sensitive changes.

## Hard Gates

- **Evaluate before coding:** Check existing components, hooks, types, repositories, services, and `git status` first. Classify as `ALREADY_IMPLEMENTED` / `PARTIALLY_IMPLEMENTED` / `REQUIRES_IMPLEMENTATION` before editing.
- **Component & state discipline:** Reuse → compose → variant → feature component → shared primitive. Classify state (local, shared feature, URL, server/fixture, derived) and keep one source of truth.
- **Decision authority & challenge:** Exercise Lead Engineering judgment; challenge technically incorrect or regression-risky requests with verified evidence and the smallest safe alternative.
- **Anti-overengineering & no speculative optimization:** Follow KISS/DRY/YAGNI; defer API/state libraries (`Axios`, `TanStack Query`, `Zustand`, `Redux`) until backend contracts exist; no unmeasured `memo`/`will-change`/virtualization.
- **Authority order:** [`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md) + P8 visual locks and [`SPORTBOOK-REGRESSION-PROTECTION.md`](../../SPORTBOOK-REGRESSION-PROTECTION.md) win on visual/regression locks.
