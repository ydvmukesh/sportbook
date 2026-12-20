---
description: Locked user UI corrections, token rules, font scale, 32px control height, and sidebar/right-rail constraints
trigger: always_on
---

# Sportbook User Corrections (Do Not Re-Ask)

**Full registry:** `references/USER-CORRECTIONS.md` — always read it and `references/user-intake/manifest.json` before UI work.

## Token & Styling Locks

- **Tailwind v4 utilities only** in TSX (`cn()`); semantic tokens in `src/styles/tokens.css` mapped via `@theme inline` in `src/app/globals.css`.
- **Forbidden:** `--sb-` prefix, raw hex in TSX, `--palette-*` in `src/components/`, new BEM blocks in `globals.css`, or `hsl(var(--gray-*))` in `tokens.css` (verified by `npm run check:css-vars`).
- **Typography scale (user lock):** Reference UI uses **16 / 14 / 12 / 10 px** only (`text-base`/`text-lg`, `text-md`, `text-sm`, `text-2xs`). Keep `tokens.css` scale unless a P8 diff row + user `go` changes it.
- **Control height (user lock):** Buttons, tabs, and text inputs target **32px** total border-box height (`h-control` / `min-h-control` or `h-8` / `min-h-8`).
- **Color scale:**
  - `#276aa5` (`primary` / `nav-mid`) — active tabs, links, primary actions
  - `#205583` (`primary-hover` / `nav-toggle-bg`) — muted primary surfaces, collapse idle, inactive flush tabs
  - `#1d4268` (`text-text-primary`) — primary body copy
  - `#d4dee8` (`bg-sidebar-row-active`, `bg-champ-head`)
  - `#f3f8fc` (`bg-sidebar-menu-section-band`, tooltip bg)
  - `#224f7c` (`text-sidebar-menu-section-label`, `text-odds-value`)
  - `#ffffff` (`text-text-on-nav`)
  - `#e9eef2` (`border-border-list`)
  - `#7eac2f` (`bg-accent-cta`)
  *(Note: `primitives.css` defines `--palette-primary-emphasis: #246094` while `USER-CORRECTIONS.md` notes `#2c77ba` — use `hover:bg-primary-emphasis` utility.)*

## Component & Behavior Locks (Prevent Regressions)

- **Collapse L+R:** Idle `bg-primary-hover` / `bg-nav-toggle-bg` → hover `bg-primary-emphasis` + `text-text-on-nav` (`rounded-lg`, `min-h-8`, `font-medium`; never `bg-white/5`).
- **Sidebar sport rows:** `hover:bg-sidebar-row-active` (`#d4dee8`).
- **Statistics / Results:** Only in bottom bar (`sports-menu-bottom-actions.tsx`); do not attach default `subLinks` to every sport row chevron.
- **Section bands:** Top / A–Z / 1xPlay + `additionalSections` use `bg-sidebar-menu-section-band` and `text-sidebar-menu-section-label`.
- **Stream tooltip:** `side="top"`, `align="start"`, `alignOffset={8}`.
- **Segmented tabs (`SbSegmentedTabs`):** `inset` inactive hover `bg-primary/80`; `flush` inactive hover `bg-primary-emphasis` + `text-nav-toggle-text-hover`.
- **Registration defaults:** `oneClick` active on load, tab order `One-click` → `By phone`. Fields + caret + list labels use `text-md` + `text-nav-mid`. Legal text uses `text-2xs` + `text-text-muted` with `text-nav-mid` links. Bonus ribbon is solid `bg-nav-toggle-bg`.
- **Right rail shells:** **No** outer `bg-registration-panel` or extra wrapper padding on the registration widget or flyout — **do not restore** from older intake screenshots.
- **Bet slip (`P8.8` / `P8.11`):** `data-region="right-rail-bet-slip-band"` wraps panel + `right-rail-registration-cta`; favorite bet embedded when empty; flat inner slip; mobile app below flyout scroll.
- **Bet slip stake band (`P8.32`):** Stake stepper, chips, and stake-row gear **24px**; **1px** `#bfcfde` divider (`bet-slip-divider`) between chips and Maximum stake; odds-change select **32px**. Do not restore a missing divider or 32px stake-row gear.
- **i18n shared labels (`common.normal.*`):** Generic shared UI labels (such as `Previous` / `Next`) must use `common.normal.*` in `src/messages/en.json` instead of duplicating keys per section.
