---
description: Screenshot-driven P8 visual match; mandatory measure-then-code; band lock and scope lock (canonical anti-rework)
trigger: always_on
---

# Screenshot-driven visual refinement

When the user attaches a **UI reference screenshot** (or crop) and does not give a different task, treat it as **P8** under [`AGENTS.md`](../../AGENTS.md). Do **not** re-ask stack or process.

**Activate skill:** `.agents/skills/p8-visual-refinement/SKILL.md` before any P8 turn.

**Triggers:** attached image, “match this”, “ye match karo”, “exact match”, “next screen”, “P8”.

**Workflow:** measure → diff → user `go` → implement → re-measure. A green build is **never** visual acceptance.

## Two-turn gate (new intake image)

| Turn | Agent | Code edits |
|------|--------|------------|
| **A** — new/changed screenshot or new P8.n | Intake + stabilize state + browser/CDP measure + asset inventory + **full diff table** | **Forbidden** |
| **B** — `go` / `implement` / `kar do` | Implement **only** approved diff rows / one horizontal band | Allowed |
| **C** — after B | Re-measure + **remaining** diff only + `npm run check` | Fixes for remaining rows only |
| **D** — `ACCEPTED` | Close P8.n in `references/user-intake/manifest.json` | None unless next band |

- **New image without `go` in the same message** = Turn **A** only, even if user says “implement”.
- **USER-CORRECTIONS** overrides (e.g. no outer `bg-registration-panel` on right rail) beat older intake PNGs.

## Band lock (full columns)

Default **one horizontal band per Turn B**, top → bottom:

1. Collapse + deck stack (Favorite / Recommended / Top competitions)
2. Top Games card
3. LIVE/SPORTS tabs + ALL bar + sports list

Unless user writes **“poora sidebar ek saath”**, state which band Turn B targets in the first implement reply.

## State freeze (before measure)

LIVE vs SPORTS; ALL/stream; deck expanded/collapsed; Top Games slide `n/N`; sidebar collapsed; counts/odds/copy match screenshot. **BLOCKED** in diff if not settable — do not fake UI.

## Asset + token rules

- Turn A: every icon/crest → AVAILABLE_AND_AUTHORIZED | PLACEHOLDER | BLOCKED; Turn B wires authorized art before color polish.
- Prefer band-local semantic tokens; avoid changing global `--color-page-bg` / `--color-nav-mid` without blast-radius note in diff.
- Verified hex → `src/styles/tokens.css` + `@theme`; no raw hex in TSX.

## Scope lock

User text wins (“sirf left sidebar”, “header mat chhedo”). One region per P8.n until `ACCEPTED`. Infer smallest region containing reference UI if scope omitted.

## Authority

| Source | Role |
|--------|------|
| `AGENTS.md` | Roadmap, npm scripts, ACCEPTED gates |
| `references/USER-CORRECTIONS.md` | User locks |
| `references/P8-CHAT-PROMPT.md` | Copy-paste prompts |
| `references/user-intake/manifest.json` | P8 intake registry |
| `references/assets/` | Read-only; copy to `public/assets/` when verified |

End Turn A with: *Reply `go` (+ optional rows/band) to implement.*