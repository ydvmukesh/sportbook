---
description: P8 copy-paste prompts — two-message Turn A/go; reply keywords; INSPECTED row 0
trigger: always_on
---

# P8 chat prompts

**Templates:** [`references/P8-CHAT-PROMPT.md`](../../references/P8-CHAT-PROMPT.md)  
**Typography/color:** `.agents/rules/p8-typography-color.md`  
**Workflow:** `.agents/rules/visual-refinement.md`  
**Locks:** [`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md)

## Hard gates

1. New/changed image without `go` in the same message → **Turn A only** (diff + CDP font/color, **no code**).
2. User INSPECTED hex/font in chat → **diff row #0**; Turn B applies before guessing.
3. USER-CORRECTIONS beats restoring from intake PNG.

## Reply keywords

| User | Agent turn |
|------|------------|
| New image + scope | Turn A |
| `go` / `kar do` / `implement` | Turn B |
| Gap list after visual check | Turn C |
| `ACCEPTED` | Close P8.n in manifest |

## Canonical Turn A one-liner

```text
P8 | scope: [region]
Desktop 1920×1080. Image = truth. USER-CORRECTIONS.md. Turn A only: CDP diff incl. color + font per control — NO code until go.
```