---
title: P8 Turn A (measure only)
description: Archive intake, CDP measure, diff table + assets — no code until user replies go. Use with a new screenshot.
---

## Steps

1. Read `AGENTS.md`, `references/USER-CORRECTIONS.md`, and `references/user-intake/manifest.json`.
2. Activate `.agents/skills/p8-visual-refinement/SKILL.md`.
3. Confirm scope from user message; if missing, infer smallest region in the image and state it in one sentence.
4. Save screenshot to `references/user-intake/p8-NN-<region>.png` and update `manifest.json` (`status: IN_PROGRESS`).
5. Stabilize app @ 1920×1080 DPR 1 (or mobile-reference if image is mobile). Match tabs, carousel index, deck state per screenshot.
6. Browser/CDP: measure matching `[data-region]` / `[data-sb]` subtree; build 6-column diff table (color + font per control).
7. List assets from `references/assets/` as AVAILABLE_AND_AUTHORIZED | PLACEHOLDER | BLOCKED.
8. **Do not edit app source.** End with: *Reply `go` (+ optional rows/band) to implement.*

## User paste block

```text
P8 | scope: [region]
Desktop 1920×1080. Attached image = visual truth.
Read references/USER-CORRECTIONS.md — do not revert my locks.

Turn A only: archive intake → stabilize state → browser/CDP measure → diff table with
color + font-size/weight per control → asset inventory → NO code until I reply go.
```