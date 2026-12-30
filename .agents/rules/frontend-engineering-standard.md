# Senior Frontend Engineering Standard

**Canonical policy:** [`FRONTEND-ENGINEERING-STANDARD.md`](../../FRONTEND-ENGINEERING-STANDARD.md). Read relevant sections before architecture, component, state, data, Next.js, or regression-sensitive changes.

## Hard Gates

- **Evaluate before coding:** Check existing components, hooks, types, repositories, services, and `git status` first. Classify as `ALREADY_IMPLEMENTED` / `PARTIALLY_IMPLEMENTED` / `REQUIRES_IMPLEMENTATION` before editing.
- **Component & state discipline:** Reuse → compose → variant → feature component → shared primitive. Classify state (local, shared feature, URL, server/fixture, derived) and keep one source of truth.
- **Decision authority & challenge:** Exercise Lead Engineering judgment; challenge technically incorrect or regression-risky requests with verified evidence and the smallest safe alternative.
- **Anti-overengineering & no speculative optimization:** Follow KISS/DRY/YAGNI; defer API/state libraries (`Axios`, `TanStack Query`, `Zustand`, `Redux`) until backend contracts exist; no unmeasured `memo`/`will-change`/virtualization.
- **Authority order:** [`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md) + P8 visual locks and [`SPORTBOOK-REGRESSION-PROTECTION.md`](../../SPORTBOOK-REGRESSION-PROTECTION.md) win on visual/regression locks.

## Locked Project Standards (2026-12-30)

- **Data:** `Server Component -> Service -> Repository -> props`. Use Server Actions (`src/actions/*`) for client-triggered actions/retries. Client components (`"use client"`) must **never** import repositories, services, or `src/data/*`.
- **State:** Use URL params/segments for shareable filters and navigation, React Context **only** for shared cross-component state, and `useState` for local UI.
- **Components:** Server Components by default; place `"use client"` only in small leaf components.
- **Loading:** Use `loading.tsx` and React `<Suspense>` following `.agents/rules/skeleton-loading-standard.md`.
- **Styling:** Use Tailwind v4 `@theme` tokens and `cn()`; use inline `style={{ ... }}` **only** for runtime-computed values.
- **Naming:** Use domain-based feature folders (`sports-nav`, `betting-panel`, `statistic`, `results`, etc.).
- **Reuse & Scope Gate:** Reuse existing primitives (`src/components/ui/`, `src/components/a11y/`). **Ask the owner before adding any new dependency or new UI/architecture pattern.**
