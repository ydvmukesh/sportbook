# P8 image-to-code — Cursor chat prompts (anti-rework)

**Read first:** [`USER-CORRECTIONS.md`](USER-CORRECTIONS.md) · [`.agents/rules/p8-typography-color.md`](../.agents/rules/p8-typography-color.md) · [`.agents/rules/visual-refinement.md`](../.agents/rules/visual-refinement.md) · [IDE-AGENT-SETUP.md](IDE-AGENT-SETUP.md) (Cursor: `.cursor/rules/*.mdc`)

**Desktop:** 1920×1080, DPR 1. **Screenshot beats live site.** **User chat specs (INSPECTED) beat re-restoring from an old intake PNG.**

---

## Two-message contract (use this — stops rework)

| Message | You send | Agent must |
|---------|----------|------------|
| **1** | Image + Turn A block below | Measure + **font/color CDP diff** — **no code** |
| **2** | `go` (+ optional row numbers / band) | Implement **only** approved diff rows |
| **3** | Turn C gap list (after you look at UI) | Fix **remaining** rows only |
| **4** | `ACCEPTED` | Close P8.n in manifest |

### Message 1 — Turn A (copy with every **new** image)

```text
P8 | scope: [left sidebar band 3 | right rail registration | match dashboard | …]
Desktop 1920×1080. Attached image = visual truth.
Read references/USER-CORRECTIONS.md — do not revert my locks. Do not restore removed bg/padding.

Turn A only: archive intake → stabilize state → browser/CDP measure → diff table with
color + font-size/weight per control → asset inventory → NO code until I reply go.
```

**Hindi:** image + `ye match karo — [scope]` + `Turn A only, go ke baad code` (same rules).

### Message 2 — implement

```text
go
```

```text
go rows 3,7,12
```

```text
go band 2
```

---

## When you already know DevTools values (skip guessing)

Paste **before** `go` — agent must use as **diff row 0 (INSPECTED)**:

```text
INSPECTED (chat):
- registration tabs active: bg #276aa5, text #fff → bg-nav-mid text-text-on-nav
- registration tabs inactive: bg #d4dee8, text #276aa5 → bg-sidebar-row-active text-nav-mid
- registration fields + arrow: color #276aa5, font md (14px) → text-nav-mid text-md
- dropdown list hover: bg-nav-mid, text white
go
```

---

## Diff table format (agent Turn A)

| # | Element | Ref color | Ref font | App (CDP) | Fix (utility/token) |
|---|---------|-----------|----------|-----------|---------------------|

At least **one row per distinct color and font-size** in scope (or `N/A` + reason).

---

## Anti-patterns (cause rework)

- **New image + “implement / match as closely as possible”** without prior Turn A → agent must **stop** and do Turn A only.
- Restoring **`bg-registration-panel`** or **flyout padding** after user removed it (see USER-CORRECTIONS).
- Registration fields with **`text-sm`** or **`text-text-primary`** without a CDP row proving it.
- Changing **`--color-page-bg` / global tokens** without blast-radius note in diff.
- Claiming match from **`npm run check`** only.

---

## Scope quick reference (all P8)

| Scope text | Lock |
|------------|------|
| `sirf left sidebar band 1` | collapse + deck rows |
| `sirf left sidebar band 3` | LIVE/SPORTS + ALL/stream + sports tree |
| `poora sidebar ek saath` | all left bands in one Turn B |
| `sirf right rail registration` | tabs + one-click + `SbScrollSelect` |
| `poora right side` | collapse + reg + bet slip + favorite |
| `sirf match dashboard` | toolbar + listing band in image |
| `header mat chhedo` | exclude site chrome |

---

## State freeze checklist

**Left:** LIVE vs SPORTS; ALL/stream counts; deck expanded; Top Games slide `n/N`.

**Right:** One-click tab; empty bet slip; favorite carousel `n/N`; no extra gray wrappers (user lock).

**Main:** hero slide; TOP-EVENTS; express scrolled into view if bottom crop.

---

## Validation (after `go`)

```bash
npm run check
```

Optional: `npm run test:p8-intake` when manifest has `compareTarget`.