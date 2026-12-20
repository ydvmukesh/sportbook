---
title: P8 Turn B (go)
description: Implement only approved diff rows or one horizontal band after Turn A; then re-measure (Turn C) and run npm run check.
---

## Steps

1. Read the latest Turn A diff table from the conversation. If none exists for a new image, **stop** and run `/p8-turn-a` workflow instead.
2. Apply **#0 INSPECTED (chat)** rows before other styling if present.
3. Implement **only** rows the user approved (default: all rows if user said `go` without numbers; honor `go rows 3,7` or `go band 2`).
4. Use Tailwind utilities + `tokens.css` / `@theme` only — no raw hex in TSX; preserve architecture (`getHomePageData`, `data-region`, client islands).
5. Re-measure same viewport; report **remaining** diff rows only.
6. Run `npm run check`. Optional: `npm run test:p8-intake` when manifest has `compareTarget`.
7. Do not mark ACCEPTED until user says `ACCEPTED`.
