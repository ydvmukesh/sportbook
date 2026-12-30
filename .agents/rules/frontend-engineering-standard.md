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
- **Shared Shell & `@aside` Rule:** Keep `(betting)/layout.tsx` shared across Home, Live, and Results. Do not add a 3rd `is*Route` branch for the right column — when a 3rd distinct right-column variant is needed, introduce an `@aside` parallel route slot (paired with `@sidebar`) and load route-specific data in that slot/page, not in `getBettingShellData`.
- **Reuse & Scope Gate:** Reuse existing primitives (`src/components/ui/`, `src/components/a11y/`). **Ask the owner before adding any new dependency or new UI/architecture pattern.**

## Next.js App Router Workflow & Precedence

- **Before coding:** Read `.agents/rules/` and task-relevant docs (`docs/engineering-standards.md`, `docs/architecture-blueprint.md`, `docs/state-management.md`). For App Router behavior, layouts/pages, routing, Server/Client boundaries, data fetching, Server Actions, caching/revalidation, `loading.tsx`/`Suspense`, error handling, metadata, images, or fonts, read the matching guide in `node_modules/next/dist/docs/app/`.
- **Pre-edit plan:** For new routes, new components, structural changes, or multi-file tasks, show a short plan first: *docs read, rules applied, files to change, existing components to reuse*.
- **Precedence:** Bundled `node_modules/next/dist/docs/` governs Next.js behavior and APIs; project standards govern open choices (state, UI primitives, naming, folders, styling). Ask the owner if they conflict or neither covers a case.
- **Verification (Tiered):** Always run `check:css-vars`, `check:import-boundaries`, and targeted `npx eslint <changed-files>` after code edits; run `npm run typecheck` when types, props, services, or imports change; run full `npm run check` (`build`) and relevant Playwright tests only for route, layout, Server/Client boundary changes, milestones, or when requested. Report `PASS` / `FAIL` / `BLOCKED` honestly.
- **Audit Sync (`PROJECT_AUDIT.md`):** Whenever a task adds, moves, renames, or deletes a folder, App Router route/layout/loading/error file, or component/module, update the affected sections of `PROJECT_AUDIT.md` (Section 2 Folder Tree, Section 3 Routing, Section 4 Components) via targeted edits before finishing. Skip for edits inside existing files that do not change file/folder structure.
