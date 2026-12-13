---
description: P8 mandatory typography and color — diff table columns, font scale 16/14/12/10, 32px controls, INSPECTED hex map
trigger: always_on
---

# P8 typography + color (anti-rework)

Applies to every P8 Turn A / B / C (see `.agents/rules/visual-refinement.md`).

## Turn A diff table (required columns)

| # | Element | Ref color | Ref font-size / weight | App (CDP) | Fix (utility / token) |

- Every visible control in scope gets a row, or `N/A` + reason.
- At least one row per **distinct color** and **distinct font-size** in scope.

## Chat INSPECTED (row 0)

Hex, “font size md”, `#276aa5`, etc. **before** `go` → **#0 INSPECTED (chat)**; Turn B implements before guessing. Map hex → utilities (no raw hex in TSX).

## Font scale (user lock)

| px | Utility |
|----|---------|
| 16 | `text-base`, `text-lg` |
| 14 | `text-md` |
| 12 | `text-sm` |
| 10 | `text-2xs` |

Do not change `tokens.css` font steps without user `go` + diff row.

## Control height (32px)

Buttons, tabs, inputs: target **32px** border-box (`h-control` / `min-h-8`). Turn A measures height vs ref.

## Common color map

| Hex | Utility |
|-----|---------|
| `#276aa5` | `primary`, `text-nav-mid`, `bg-nav-mid` |
| `#205583` | `bg-primary-hover`, inactive tab, collapse idle |
| `#2c77ba` | `hover:bg-primary-emphasis` |
| `#1d4268` | `text-text-primary` |
| `#d4dee8` | `bg-sidebar-row-active`, `bg-champ-head` |
| `#f3f8fc` | `bg-sidebar-menu-section-band` |
| `#224f7c` | `text-sidebar-menu-section-label`, `text-odds-value` |
| `#ffffff` | `text-text-on-nav` |
| `#e9eef2` | `border-border-list` |

## Registration / dropdown defaults (unless CDP disproves)

Fields + list labels: `text-md` + `text-nav-mid`. Tabs active: `bg-nav-mid` + `text-text-on-nav`; inactive: `bg-sidebar-row-active` + `text-nav-mid`. Legal: `text-2xs` + `text-text-muted`.

## Turn B / C

Change only utilities named in approved diff rows. Turn C: remaining font/color rows + `npm run check`.