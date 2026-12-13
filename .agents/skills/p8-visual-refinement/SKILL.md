---
name: p8-visual-refinement
description: >-
  Screenshot-driven visual refinement workflow (P8) for Sportbook. Enforces the
  Turn A (measure + diff, no code) -> user `go` -> Turn B (implement) -> Turn C
  (re-measure) -> Turn D (`ACCEPTED`) loop, 6-column typography/color/height diff
  tables, asset verification, and Playwright/CDP validation.
---

# P8 Visual Refinement (Screenshot-to-Code)

Use this skill whenever the user attaches a UI reference screenshot or asks to match a screen/region under **P8** (`AGENTS.md`).

**Read first:** `references/USER-CORRECTIONS.md` and `references/user-intake/manifest.json`.

---

## Two-Turn Anti-Rework Contract

| Turn | Trigger | Agent Actions | Code Edits |
|------|---------|---------------|------------|
| **A** | New or changed screenshot without `go` in the same message | Intake + stabilize state + browser/CDP measure + asset inventory + 6-column diff table | **Forbidden** |
| **B** | User replies `go`, `kar do`, or `implement` | Implement **only** approved rows (or the single approved horizontal band) | Allowed |
| **C** | After Turn B (or user gap list) | Re-measure + report **remaining** diff rows only + `npm run check` | Fixes for remaining rows only |
| **D** | User replies `ACCEPTED` | Update `references/user-intake/manifest.json` (`status: "ACCEPTED"`) + note in `USER-CORRECTIONS.md` if durable | None |

- Never code on first sight of a new intake PNG unless `go` is explicitly included after a prior Turn A.
- End every Turn A with: *"Reply `go` (+ optional rows/band) to implement."*

---

## Turn A Execution Steps (No Code Edits)

### Step 0 — Archive Intake
1. Save the attached screenshot as `references/user-intake/p8-NN-<region>.png` (zero-padded `NN`).
2. Append an entry to `references/user-intake/manifest.json` (`id`, `received`, `viewport`, `region`, `file`, `componentTargets`, `compareTarget` if applicable, `status: "IN_PROGRESS"`).

### Step 1 — Stabilize Viewport & State
- **Desktop (default):** `1920 × 1080`, DPR `1` (`desktop-reference` project).
- **Mobile (only when user specifies mobile):** `390 × 844`, DPR `2` (`mobile-reference` project).
- Enforce `prefers-reduced-motion`, fixed carousel index (e.g. `1/5`), expanded/collapsed deck state, active tab (`LIVE` vs `SPORTS`, `One-click` vs `By phone`), and visible counts/odds/copy matching the screenshot. If a state cannot be set, mark **BLOCKED** in the diff table.

### Step 2 — Measure Reference & App (Browser / CDP)
Use the Antigravity `browser` subagent (Chrome DevTools) or Playwright CDP scripts against the running local app (`npm run dev` on `http://127.0.0.1:3000`):
- Capture element screenshot of the matching `[data-ui="..."]` / `[data-region="..."]` / `[data-sb="..."]` subtree.
- Measure `getComputedStyle` + `getBoundingClientRect` for: width, height (verify **32px** target on buttons/tabs/inputs), padding/margin/gap, `font-size` (lock to **16 / 14 / 12 / 10 px**), `line-height`, `font-weight`, `color`, `background-color`, `border-*`, `border-radius`, `box-shadow`.
- **Evidence rule:** User intake screenshot > `references/desktop.png` > live reference site. `USER-CORRECTIONS.md` overrides (such as no outer `bg-registration-panel` on right rail) beat restoring from older intake PNGs.

### Step 3 — Asset Inventory
Search `references/assets/` incrementally for every visible icon, flag, crest, or banner in scope. Classify each as:
- `AVAILABLE_AND_AUTHORIZED` (copy to `public/assets/...` in Turn B)
- `PLACEHOLDER`
- `BLOCKED`

### Step 4 — 6-Column Diff Table (Required Before Any Code)

| # | Element | Ref color | Ref font-size / weight | App (CDP) | Fix (utility / token) |
|---|---------|-----------|------------------------|-----------|-----------------------|

- **Row #0 (`INSPECTED`):** If the user supplied hex values, font sizes, or measurements in chat, record them as `#0 INSPECTED (chat)` and apply them before guessing.
- Include **every** visible control in scope (or `N/A` + reason), at least one row per distinct color and font-size, and a height row for buttons, tabs, and inputs (target `32px` → `h-control` / `min-h-control`).
- **Band lock:** If the screenshot covers a full column, group by horizontal bands (top → bottom) and target one band per `go` unless the user explicitly asks for the whole column.

---

## Turn B Execution Steps (After User `go`)

Implement only the approved diff rows in priority order:
1. Layout box model & column width (`254px` sidebars, gaps per `AGENTS.md`).
2. Semantic tokens in `src/styles/tokens.css` (`primitives.css` for new verified hex) + `@theme inline` in `src/app/globals.css`. Prefer band-local utilities over altering cross-column tokens unless blast radius was approved.
3. Typography (`text-base`, `text-md`, `text-sm`, `text-2xs`), density, and 32px control heights (`h-control`).
4. Borders, radius, inset shadows, dividers.
5. Copy verified `references/assets/` files to `public/assets/` and wire them.
6. Mock JSON / `src/messages/en.json` copy & counts when visible in reference.

---

## Turn C — Re-Measure & Validate

1. Re-capture & re-measure at `1920 × 1080` (or `390 × 844` for mobile).
2. Run `npm run check` (`check:css-vars` + `lint` + `typecheck` + `build`).
3. Run `npm run test:p8-intake` if `compareTarget` is set in `references/user-intake/manifest.json`, or `npm run verify` if layout-wide tokens/geometry changed.
4. Report **only remaining diff rows** and measured deltas (up to 3 implement/re-measure rounds per `P8.n`). Never claim visual acceptance from a green build alone.
