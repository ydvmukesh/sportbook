---
title: P8 INSPECTED + go
description: Apply chat-supplied DevTools hex/font as diff row 0, then implement on user go.
---

## Steps

1. Parse user INSPECTED block (hex, font sizes, utilities) into **#0 INSPECTED (chat)** in the diff table.
2. Complete any missing Turn A measurement for controls not covered by INSPECTED.
3. On user `go`, implement row 0 **first**, then other approved rows.
4. Follow `.agents/workflows/p8-implement-go.md` for Turn B/C validation.

## Example INSPECTED block

```text
INSPECTED (chat):
- registration tabs active: bg #276aa5, text #fff → bg-nav-mid text-text-on-nav
- registration tabs inactive: bg #d4dee8, text #276aa5 → bg-sidebar-row-active text-nav-mid
- registration fields + arrow: color #276aa5, font md (14px) → text-nav-mid text-md
go
```
