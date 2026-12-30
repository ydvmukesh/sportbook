# Step 03 — Design System, CSS, Design Tokens, and Multi-Theme Architecture Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main`  
**Audience:** external software architect without repository access  
**Stage:** design-system audit only — no implementation

This report continues from [`docs/audit/01-project-discovery.md`](01-project-discovery.md) and [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md). Stack, routing, and client-boundary inventory are reused, not repeated.

---

## 1. Executive Summary

Sportbook already has a three-layer styling architecture that can recolor the current single brand from a small set of CSS files:

1. Raw paint in [`src/styles/primitives.css`](../../src/styles/primitives.css)
2. Semantic aliases in [`src/styles/tokens.css`](../../src/styles/tokens.css)
3. Tailwind v4 utilities in [`src/app/globals.css`](../../src/app/globals.css)

Most layout chrome, navigation, buttons, forms, and tooltips consume those utilities. Changing `--palette-primary` would propagate to `bg-primary`, `bg-nav-mid`, `bg-sidebar-deck-row`, and related aliases without editing those TSX files.

The architecture is **not** multi-theme ready. `html[data-theme="default"]` is a markup hook. Primitives also declare on `:root`, no second theme exists, and several rendered colors bypass tokens (`bg-white`, `text-white`, hex gradients, `rgb(...)` shadows). Nested theme containers and iframe documents are not implemented.

Confirmed items from this audit:

- **CONFIRMED RULE VIOLATION:** raw hex gradients remain in [`game-cards-strip.tsx`](../../src/components/promo/game-cards-strip.tsx) and [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx), contrary to the documented “no raw hex in TSX” lock.
- **THEME SCALABILITY RISK:** `data-theme="default"` does not isolate a theme, because primitives also apply on `:root`.
- **THEME SCALABILITY RISK:** Tailwind default `bg-white` / `text-white` will not follow a tokenized white/on-nav change.
- **POTENTIAL RISK:** `text-lg` is not remapped in `@theme`; Tailwind’s default `--text-lg` is `1.125rem` (18px), while the user lock maps `text-lg` to 16px.
- **POTENTIAL RISK:** clear-slip dialog uses `w-clear-modal`, but no `--width-clear-modal` (or equivalent) is declared.

No runtime theme switching, dark/light mode, tenant builds, or backend-driven themes are assumed. No scores are given.

---

## 2. Audit Scope and Git Baseline

| Item | Step 02 baseline | This report |
|------|------------------|-------------|
| HEAD | `54a1ae5c29f297732640e9c3afb5eefd082329d8` | Same commit |
| Branch | `main` tracking `origin/main` | Same |
| Working tree | Untracked `docs/` | Untracked `docs/` (`01`, `02`, and this file after write) |
| Application source | Unchanged since Step 01/02 | Unchanged |
| Prior Step 03 report | None | This is the first on-disk Step 03 report |

**In scope**

- CSS import order, token hierarchy, Tailwind mapping, shared UI styling
- Token inventory, duplication, undefined mappings, unused candidates
- Multi-theme readiness against verified owner requirements
- Hardcoded styling, typography/spacing, validation coverage
- Re-verification of eight Step 01 styling findings

**Out of scope / not done**

- Source, token, CSS, rule, or dependency changes
- Theme implementation or color changes
- `npm run build`, `npm run check`, Playwright, visual comparison
- `npm run check:css-vars` and `test:token-baseline` execution
- Computed-style measurement in a browser

**Owner requirements used**

- Visual fidelity to the approved reference remains important.
- Multiple color themes must be supportable.
- Theme colors should be centrally configurable.
- A theme change should propagate without editing individual TSX files.
- Existing visual design and functionality must be preserved.
- Future reuse across websites and iframe embedding is a goal.
- Runtime switching, dark/light, tenant builds, and backend themes are **not** assumed.

---

## 3. Existing Styling Architecture Diagram

Actual flow, traced from imports and consumers:

```mermaid
flowchart TD
  layout["layout.tsx html data-theme=default plus Roboto --font-roboto"]
  globals["globals.css"]
  tw["@import tailwindcss"]
  primitives["primitives.css :root and data-theme=default"]
  tokens["tokens.css :root semantics"]
  theme["@theme inline utility mapping"]
  body["body background color font"]
  tooltipCss["globals tooltip chrome and keyframes"]
  utilities["TSX Tailwind utilities via cn"]
  arbitrary["Arbitrary var and rgb utilities"]
  hardcoded["Hex gradients and bg-white / text-white"]
  assets["public/assets SVG fills"]
  portals["Portals to document.body"]

  layout --> globals
  globals --> tw
  globals --> primitives
  globals --> tokens
  globals --> theme
  globals --> body
  globals --> tooltipCss
  primitives --> tokens
  tokens --> theme
  tokens --> body
  tokens --> tooltipCss
  theme --> utilities
  tokens --> arbitrary
  hardcoded --> utilities
  assets --> utilities
  utilities --> portals
  tooltipCss --> portals
```

### Sources of truth

| Layer | File | Role |
|-------|------|------|
| Markup hook | [`src/app/layout.tsx`](../../src/app/layout.tsx) lines 18–20 | `lang="en"`, `data-theme="default"`, Roboto CSS variable |
| Engine | [`src/app/globals.css`](../../src/app/globals.css) line 1 | `@import "tailwindcss"` |
| Archive | [`src/styles/reference-palette.css`](../../src/styles/reference-palette.css) | Commented out of the runtime import |
| Primitives | [`src/styles/primitives.css`](../../src/styles/primitives.css) | `--palette-*` hex and primitive aliases |
| Semantics | [`src/styles/tokens.css`](../../src/styles/tokens.css) | `--color-*`, type, layout, space, scrollbar, shadows |
| Utilities | [`src/app/globals.css`](../../src/app/globals.css) `@theme inline` | Maps tokens to Tailwind names (`bg-page`, `h-control`, `text-md`) |
| Global base | `globals.css` `body` | Page background, text, Roboto, 16px / 1.25 |
| Component styling | TSX + [`cn()`](../../src/lib/cn.ts) | Utilities; occasional `var(--*)` and inline `style` |
| Exceptions | `globals.css` lines 128–176 | Tooltip chrome not expressed as utilities |

### CSS import order

```1:4:src/app/globals.css
@import "tailwindcss";
/* @import "../styles/reference-palette.css"; */
@import "../styles/primitives.css";
@import "../styles/tokens.css";
```

### Theme selectors

```5:6:src/styles/primitives.css
:root,
[data-theme="default"] {
```

```1:1:src/styles/tokens.css
:root {
```

`layout.tsx` sets `data-theme="default"` on `<html>`. No other `data-theme` value exists in `src/`.

### Global CSS responsibilities

`globals.css` currently owns:

- Tailwind import and token imports
- `@theme inline` mappings
- Tooltip box, arrow, and side offsets
- Slip / top-games / loading keyframes
- `body` base styles
- `prefers-reduced-motion` override

It does **not** contain section BEM layout. Component visuals live in TSX utilities.

### Component-level styling, overrides, inline styles

- Dominant pattern: semantic utilities (`bg-nav-mid`, `text-text-primary`, `h-control`).
- Direct `var(--*)` remains in layout shells, scrollbars, odds widths, and a few shadows.
- Inline `style={{...}}` appears in 9 TSX files: masks, portal coordinates, carousel transform, gradients, max-height.
- Specificity exceptions: tooltip arrow rules use `!important` in `globals.css` lines 144–150.

### Existing theme extension points

- Change primitive hex in `primitives.css`.
- Add another `[data-theme="..."]` block — **not present today**.
- `@theme inline` already names semantic utilities separately from hex.
- No `src/config/branding.ts`.
- No iframe host bridge, `postMessage`, or per-embed theme attribute.

---

## 4. Design Token Inventory

### Counting methodology

Counts are declaration matches of `--name:` after stripping `/* ... */` comments.

| File | Uncommented declarations | Notes |
|------|--------------------------|-------|
| `primitives.css` | **61** | 54 hex literals, 7 `var(--palette-*)` aliases |
| `tokens.css` | **157** | Comment-only radius scale excluded (6 commented names) |
| `globals.css` | **119** | Almost all inside `@theme inline` |

Grep of `--palette-` in `primitives.css` returns 62 because the file header comment also contains `--palette-*`.

Token categories below count uncommented `tokens.css` declarations unless noted.

### Primitive tokens — 61

Raw hex examples: `--palette-primary: #276aa5`, `--palette-cta: #7eac2f`, `--palette-navy-page: #1c4268`.

Primitive aliases (same value as another primitive):

- `--palette-blue-nav`, `--palette-blue-deck`, `--palette-blue-tab-live` → `--palette-primary`
- `--palette-blue-tab-idle`, `--palette-toggle-bg` → `--palette-primary-hover`
- `--palette-blue-tab-hover`, `--palette-toggle-hover` → `--palette-primary-emphasis`

### Semantic color tokens — 76 `--color-*` in `tokens.css`

Leaders point at primitives. Aliases chain to leaders, for example:

```17:17:src/styles/tokens.css
  --color-nav-mid: var(--color-primary);
```

```68:74:src/styles/tokens.css
  --color-gutter: var(--color-page-bg);
  --color-nav-deep: var(--color-page-bg);
  /* nav blue */
  --color-nav-control: var(--color-nav-mid);
  --color-sidebar-sport-sublink-text: var(--color-nav-mid);
  --color-tooltip-text: var(--color-nav-mid);
  --color-scroll-select-thumb: var(--color-nav-mid);
```

`@theme` maps `--color-page` to `--color-page-bg`, so the page utility is `bg-page`.

### Component-specific tokens

Present and named for a UI part, not a global role:

- Tooltip: `--font-size-tooltip`, `--shadow-tooltip`, arrow metrics
- Scrollbar: `--scrollbar-size`, `--scrollbar-gap`, thumb/track colors
- Sidebar sublink padding: `--padding-sidebar-sport-sublink`
- Clear-slip modal: `--font-size-clear-modal-title`, `--layout-clear-modal-height`, modal colors
- Odds / match layout widths and heights
- Express panel min-height

### Typography tokens

| Token | Value | `@theme` utility |
|-------|-------|------------------|
| `--font-family-base` | `var(--font-roboto), "Roboto", sans-serif` | `--font-sans` |
| `--font-size-base` | `1rem` (16px) | `text-base` |
| `--font-size-lg` | `1rem` (16px) | **not mapped**; Tailwind default `text-lg` remains `1.125rem` |
| `--font-size-md` | `0.875rem` (14px) | `text-md` |
| `--font-size-sm` | `0.75rem` (12px) | `text-sm` remapped from Tailwind default 14px |
| `--font-size-xs` | `0.6875rem` (11px) | `text-xs` remapped from Tailwind default 12px |
| `--font-size-2xs` | `0.625rem` (10px) | `text-2xs` |
| `--font-size-tooltip` | `0.6875rem` (11px) | used in tooltip CSS, not a text utility |
| `--font-size-clear-modal-title` | `1.25rem` (20px) | `text-clear-modal-title` |
| weights | 400 / 500 / 600; `@theme` also sets bold 700 | `font-regular` etc. |
| `--line-height-base` | `1.25` | `leading-base` |
| `--line-height-tooltip` | `0.8125rem` | `leading-tooltip` |

Letter-spacing has no token. Components use Tailwind `tracking-*` where needed.

### Spacing tokens — 7

`--space-0` … `--space-6` = 0 to 1.5rem on 0.25rem steps. `@theme` maps `--spacing-0` … `--spacing-6`. Tailwind’s default numeric spacing (`p-2`, `gap-1.5`) remains available and is widely used.

### Layout tokens — 21 `--layout-*`

Includes sidebar/rail widths, column gap, gutters, header/hero heights, odds cells, control height 32px, clear-modal height. Additional layout-like tokens: `--sticky-sidebar-top`, `--sidebar-max-height`, `--header-height: 96`, `--layout-gutter: 0.5rem`.

Consumed examples:

- Grid tracks in [`betting-layout-classes.ts`](../../src/lib/betting-layout-classes.ts) use `--layout-sidebar-width`, `--layout-column-gap`, `--layout-collapsed-rail-width`.
- `w-collapsed-rail` is used by left and right collapsed shells.
- `h-hero` is used by [`hero-carousel.tsx`](../../src/components/promo/hero-carousel.tsx).

### Border radius

- Live tokens: `--border-radius: 0.25rem`, `--border-radius-tooltip: 0.5rem`.
- Radius scale `--radius-none/sm/md/lg/xl/full` is commented out.
- Components use Tailwind `rounded-sm/md/lg/xl/full`. `--border-radius` has no TSX consumer found; tooltip uses `--border-radius-tooltip`.

### Border widths

- `--border-width: 1px` mapped to `--border-width-default`.
- Tooltip CSS hardcodes `1px solid`.
- Components mostly use Tailwind `border` (1px).

### Shadows

| Token / value | Consumer |
|---------------|----------|
| `--shadow-tooltip` | `globals.css` tooltip rule |
| `--shadow-sidebar-hover-peek` | **no consumer found** |
| Arbitrary `shadow-[...rgb(...)]` | rails, skeletons, championship sticky header, collapsed flyouts |
| Tailwind `shadow-lg` / `shadow-md` / `shadow-sm` | dialogs, dropdowns, calendar |

### Gradients

| Token | Consumer |
|-------|----------|
| `--hero-from/to`, `--hero-live-from/to` | **none in TSX/CSS outside tokens.css** |
| `--game-crash/crystal/hot/slots/roulette` | **none outside tokens.css** |
| Stream widget | `bg-[radial-gradient(...,var(--color-text-primary),var(--color-stream-outer))]` |
| Hero / game cards | hardcoded hex / rgb gradients in TSX |

### Opacity

No opacity tokens. Components use Tailwind `/15`, `/25`, `opacity-60`, `disabled:opacity-60`.

### Z-index

No z-index tokens. Hardcoded `z-10` … `z-50`, `z-[60]`, skip-link `z-[100]`.

### Animations and transitions

Keyframes live in `globals.css`: top-games fade, slip row/card enter/exit, loading-dot wave. Durations are hardcoded (`0.9s`, `duration-200`, `duration-300`). Reduced motion is global.

### Responsive sizing

`--breakpoint-md: 768px` and `--breakpoint-lg: 1024px` exist in `tokens.css` but have **no consumer**. Layout uses Tailwind `md:` / `lg:` defaults, which match those values. Viewport compare tokens are documentation/layout aids; only `--viewport-desktop-compare-width` is consumed (`sportbook-shell.tsx` max-width).

### Scrollbar tokens

```75:80:src/styles/tokens.css
  --scrollbar-size: 0.25rem;
  --scrollbar-gap: 0.09rem;
  --color-scrollbar-thumb: var(--palette-scrollbar-thumb);
  --color-scrollbar-thumb-hover: var(--palette-scrollbar-thumb-hover);
  --color-scrollbar-track: transparent;
  --color-bet-slip-scrollbar-thumb: var(--color-scrollbar-thumb);
```

`--scrollbar-size` = 4px. `--scrollbar-gap` = 1.44px. [`SbScrollArea`](../../src/components/ui/sb-scroll-area.tsx) consumes both. `--color-bet-slip-scrollbar-thumb` is mapped in `@theme` but no TSX utility consumer was found.

### Unused-token candidates

A conservative scan treated a token as unused when its exact name does not appear in any `src/` file other than `tokens.css`. Result: **24** names.

`--font-size-lg`, `--layout-clear-modal-height`, `--fz`, `--header-height`, `--header-indent`, `--back-link-height`, `--toolbar-height`, `--breakpoint-md`, `--breakpoint-lg`, five unused viewport tokens, four `--hero-*`, five `--game-*`, `--shadow-sidebar-hover-peek`.

Limitations of that scan:

- Prefix collisions: `--layout-gutter` is a substring of `--layout-gutter-width`, so `--layout-gutter` did **not** appear in the unused list even though a separate search found it only in `tokens.css`.
- Mapped-but-unused utilities: `--color-express-toolbar/surface/band`, `--color-sidebar-tab-*`, `--padding-sidebar-sport-sublink`, `--color-gutter` are referenced from `@theme` or `tokens.css`, but no TSX class consumer was found for `bg-express-*`, `bg-sidebar-tab-*`, `p-sidebar-sport-sublink`, or `bg-gutter`.
- Dynamic usage was not classified as unused.

---

## 5. Token Dependency Analysis

Representative primary-brand chain:

```text
--palette-primary: #276aa5                          primitives.css:10
  → --color-primary                                 tokens.css:11
    → --color-nav-mid                               tokens.css:17
      → --color-nav-control / tooltip-text / ...    tokens.css:71-74
        → @theme --color-primary / --color-nav-mid  globals.css:8,13
          → bg-primary / bg-nav-mid / text-nav-mid  TSX
            → hover:bg-button-primary-hover         sb-button.tsx:24
```

Page chain:

```text
--palette-navy-page: #1c4268
  → --color-page-bg
    → --color-gutter / --color-nav-deep
      → @theme --color-page
        → bg-page, body { background: var(--color-page-bg) }
```

CTA chain:

```text
--palette-cta: #7eac2f
  → --color-accent-cta
    → bg-accent-cta / outline-accent-cta
```

White / on-nav chain:

```text
--palette-white: #ffffff
  → --color-surface-main
    → --color-text-on-nav / --color-sidebar-surface
      → bg-surface-main / text-text-on-nav
```

Bypass chain still in use:

```text
Tailwind default white
  → bg-white / text-white
    → bet slip, skeletons, stream widget, hero, markets drawer
```

Fallbacks:

- `--sticky-sidebar-top` and `--sidebar-max-height` fall back to `--layout-site-header-height` until `SiteChrome` writes `--site-header-actual-height` on `document.documentElement`.
- No `var(--token, fallback)` color fallbacks were found in component TSX.

Overrides:

- `@theme inline` redefines Tailwind `--text-xs` and `--text-sm`.
- `@theme` does **not** redefine `--text-lg`.
- `SiteChrome` overrides header height at runtime via a DOM CSS variable, not a theme token.

Circular references: none found in the primitive → semantic → theme chains inspected. Semantic aliases point at leaders; leaders point at primitives.

---

## 6. Duplicate and Undefined Tokens

Classification key:

- **A.** Valid semantic aliases sharing one primitive value
- **B.** Unnecessary duplicated primitive values
- **C.** Component-specific tokens with a legitimate reason
- **D.** Accidental duplication
- **E.** Unverified or dynamic token usage

### A. Valid semantic aliases

Keep these even though current hex values match:

| Alias | Leader | Why keep |
|-------|--------|----------|
| `--color-nav-mid` | `--color-primary` | Distinct UI role: nav/link chrome vs generic primary |
| `--color-champ-head` | `--color-sidebar-row-active` | Championship header vs row-active state |
| `--color-text-on-nav` | `--color-surface-main` | On-nav text vs card surface |
| `--color-bet-slip-divider` | `--palette-subrow-hover` | Stake hairline vs championship hover |
| `--color-odds-value` | `--color-sidebar-menu-section-label` | Odds vs section label |

Do not merge these solely because today’s hex matches.

### B. Duplicate primitive values

| Value | Primitive names | Notes |
|-------|-----------------|-------|
| `#7599b8` | `--palette-reg-legal`, `--palette-muted-text`, `--palette-scrollbar-thumb-hover` | Three names, one hex. Semantic roles differ (legal, muted, scrollbar hover). **A/B mixed:** values are duplicated; roles may still diverge later. |
| `#3da5ff` vs `#3da4ff` | `--palette-reg-link` vs `--palette-score-live` | Near-duplicates, not identical. Treat as separate inspected values unless a later visual pass unifies them. |

Primitive aliases (`--palette-blue-nav` etc.) duplicate names, not hex literals. They are unused by `tokens.css`, which reads `--palette-primary` directly. **D** leftover archive names.

### C. Legitimate component tokens

Tooltip metrics, scrollbar size/gap, odds cell dimensions, clear-modal title size, and control height are component/layout specifics. Keep.

### D. Accidental duplication / dead mappings

| Item | Evidence | Classification |
|------|----------|----------------|
| `--spacing-column-gap-secondary: var(--layout-column-gap-secondary)` | `globals.css:90`; definition absent; no TSX consumer | Dead mapping |
| `--layout-gutter: 0.5rem` vs `--layout-gutter-width: 0.625rem` | two gutter tokens; grid uses `--layout-column-gap` | Duplicate responsibility |
| `--header-height: 96` vs `--layout-site-header-height: 5.625rem` | unused unitless 96 vs consumed 90px token | Dead leftover |
| `--color-button-secondary-hover` and `--color-registration-submit-hover` | both → `--palette-reg-submit-hover` | Alias pair; button uses the first |
| Comment `#92c738` under `--color-button-secondary-hover` | actual primitive is `#93c738` | Comment drift |
| `--hero-*` / `--game-*` unused while TSX hardcodes other gradients | tokens and components disagree | Dead tokens + bypass |
| `--color-express-*` mapped, express panel uses `bg-primary` / `bg-border-list` | unused semantic utilities | Dead mapping candidates |

### Undefined CSS variables

| Variable | Declared? | Mapped? | Consumed by UI? |
|----------|-----------|---------|-----------------|
| `--layout-column-gap-secondary` | **No** | Yes, `globals.css:90` | No `gap-column-gap-secondary` / `column-gap-secondary` usage found |
| `--width-clear-modal` / `--spacing-clear-modal` | **No** | No | `w-clear-modal` used in `clear-bet-slip-dialog.tsx:82` |
| `--site-header-actual-height` | Runtime only | n/a | Sticky offsets; fallback exists |

`check:css-vars` does not detect undefined `var(--foo)` references. It only flags `var(` values that do **not** start with `--`.

### Naming inconsistencies

- Color utilities mix roles: `bg-page`, `bg-nav-mid`, `bg-primary` can resolve to the same primary/page families.
- `--fz: 16` and `--header-height: 96` are unitless leftovers, unlike rem layout tokens.
- `--color-live` vs `--color-score-live` vs `--palette-live-bad` are three live-status names.

### Tokens bypassed by components

See Section 7. Highest-impact bypasses: hex gradients, `bg-white`/`text-white`, arbitrary `rgb` shadows, unmapped `text-lg`.

---

## 7. Hardcoded Styling Inventory

Searches were limited to `src/` TSX/CSS plus `public/assets` SVGs. Counts are match counts, not unique visual elements.

### Raw HEX in TSX — 14 matching lines

| Location | Count | Split |
|----------|------:|-------|
| `game-cards-strip.tsx` lines 10–20 | 11 | Reference-specific game-tile gradients; also a documented rule violation |
| `hero-banner.tsx` lines 9–10 | 2 | Reference-specific hero gradients; rule violation |
| `sb-calendar.tsx` line 16 | 1 | Comment only (`#276aa5`); not a rendered literal |

`tokens.css` comments also contain hex (`#92c738`, `#bfcfde`); those are documentation, not component paint.

No `rgb()` / `hsl()` / `oklch()` color literals were found in TSX except inside arbitrary shadow/gradient utilities.

### RGB / arbitrary color utilities

Representative hardcoded shadows:

- `betting-panel-collapsed-edge.tsx` `shadow-[0_4px_16px_rgb(0_0_0_/_25%)]`
- `championship-group.tsx` `shadow-[0_0.25rem_0.75rem_rgb(29_66_104_/_0.25)]` — page-navy RGB, theme-dependent
- `left-sidebar-deck.tsx` / skeleton `shadow-[0_2px_6px_rgb(0_0_0_/_12%)]`
- `hero-banner.tsx` after-gradient `rgb(43_196_245/35%)` and `rgb(26_79_168/55%)`

Black translucent shadows are closer to functional elevation than brand paint. The championship sticky shadow embeds page navy and would not follow `--palette-navy-page`.

### Tailwind default white / black

| Pattern | Files with matches | Line-match total |
|---------|--------------------|-----------------:|
| `bg-white` | 10 | 37 |
| `text-white` | 14 | 39 |

These currently equal `#ffffff`, same as `--palette-white`. They are **theme-bypass risks**, not current visual mismatches.

`text-text-on-nav` is the tokenized equivalent and is already widely used. Both patterns coexist.

### Inline gradients

- Game cards: 11 hex linear gradients applied via `style={{ background: ... }}`.
- Hero: 2 hex linear gradients plus one rgb arbitrary after-gradient.
- Stream widget: tokenized radial gradient — suitable existing pattern.

### SVG fill and stroke

`src/` TSX: no `fill="#..."` matches. Tabler icons inherit `currentColor`.

`public/assets`:

- UI glyphs such as `icon-settings.svg` use `fill="currentColor"` — themeable through text color.
- Flags (`flag-in.svg`, `country-*.svg`), QR (`qr-android.svg`), and `phone-qr-illustration.svg` contain fixed hex fills. Classify as **intentional fixed asset colors**.
- Some icons (`star.svg`) omit `fill` and rely on SVG default black unless CSS recolors them. Runtime verification required.

### Inline style objects — 9 files

| File | Purpose | Theme-dependent? |
|------|---------|------------------|
| `clear-bet-slip-dialog.tsx` | SVG mask geometry | No |
| `bet-slip-panel.tsx` | settings icon mask | Color comes from `bg-nav-mid` |
| `game-cards-strip.tsx` | hex gradient | Yes / illustration |
| `hero-banner.tsx` | hex gradient | Yes / illustration |
| `sb-scroll-select.tsx` | portal coordinates | No |
| `championship-group.tsx` | portal coordinates | Surface uses `bg-white` |
| `left-sidebar-sports-menu-header.tsx` | portal coordinates | Surface tokenized |
| `favorite-bet-widget.tsx` | carousel transform | No |
| `betting-panel-collapsed-edge.tsx` | maxHeight calc | No |

### Hardcoded spacing, font size, radius, z-index

Not every numeric utility is a defect. Flagged only when they bypass an existing token or lock:

- Arbitrary type: `text-[.5rem]`, `text-[0.5625rem]`, `text-[0.625rem]`, hero `text-[clamp(1.5rem,2vw,1.875rem)]`
- Control-height exceptions: `h-7` / `min-h-7` / `h-9` / stake `h-6` / `size-6`
- Radius: Tailwind defaults, not the commented radius scale
- Z-index: numeric utilities, no tokens
- Layout one-offs: `w-[12.75rem]`, `h-[3.125rem]`, `max-w-[13.75rem]`

### Confirmed styling rule violations

Documented lock: no raw hex in TSX (`USER-CORRECTIONS.md`, Cursor user-corrections rule). Confirmed remaining hex paint: game-card and hero gradients.

---

## 8. Multi-Theme Readiness

### Can brand colors change from a centralized location today?

**Partially, for the current single theme.** Editing `--palette-primary` in `primitives.css` updates every consumer that went through `--color-primary` / `--color-nav-mid` and `@theme` utilities.

It does **not** update:

- `bg-white` / `text-white`
- hex hero/game gradients
- championship sticky shadow RGB
- flag/QR asset fills
- untokenized arbitrary colors

### Representative traces

| UI state | Path | Auto-updates if primary changes? |
|----------|------|----------------------------------|
| LIVE active tab | `--palette-primary` → `--color-primary` → `bg-primary` | Yes |
| Nav link text | `--color-nav-mid` → `text-nav-mid` | Yes |
| Collapse idle | `--palette-primary-hover` → `bg-nav-toggle-bg` | Yes |
| Collapse hover | `--palette-primary-emphasis` → `hover:bg-primary-emphasis` | Yes, but hex authority is disputed |
| Primary button hover | `--palette-primary-button-hover` → `hover:bg-button-primary-hover` | Yes |
| Page background | `--palette-navy-page` → `bg-page` / `body` | Yes |
| Card surface | `--palette-white` → `bg-surface-main` | Yes if tokenized; **no** if `bg-white` |
| On-nav text | `--color-text-on-nav` | Yes if tokenized; **no** if `text-white` |
| Tooltip | `--color-tooltip-bg/text/border` in `globals.css` | Yes |
| Scrollbar thumb | `--palette-scrollbar-thumb` → `bg-scrollbar-thumb` | Yes |
| Skeleton pulse blocks | mix of `bg-sidebar-row-active` and `bg-white/30` | Partial |
| Hero / game tiles | hardcoded gradients | No |
| Success/warning/error | no dedicated token set; `--color-live` and `--color-score-live` exist | Only those two status colors |

### `data-theme="default"` — markup hook, not a working multi-theme system

Evidence:

```19:19:src/app/layout.tsx
    <html lang="en" data-theme="default" className={`h-full ${roboto.variable}`}>
```

```5:6:src/styles/primitives.css
:root,
[data-theme="default"] {
```

Because the same declarations sit on `:root`, removing or changing `data-theme` would **not** unload the default palette. There is no `[data-theme="other"]` block. The attribute currently documents intent; it does not control an alternate theme.

### Inheritance, portals, nested themes

CSS custom properties inherit. Today every token is declared on `:root` / `html`, so the whole document, including portals, sees one theme.

Portals to `document.body`:

- `ClearBetSlipDialog`
- `SbScrollSelect` list
- championship market dropdown
- sports time dropdown / calendar flyout
- `SbTooltip` via Radix `Tooltip.Portal`

Those portals inherit `html` tokens today. A nested `[data-theme]` wrapper around a widget would **not** automatically restyle a portal rendered on `body`.

Nested theme containers are also unsafe with the current split:

- Primitives: `:root, [data-theme="default"]`
- Semantics: `:root` only

If a nested node changed only `--palette-primary`, descendants would still inherit already-substituted `--color-primary` from `:root` unless the semantic layer is redeclared on the theme selector. Runtime verification of a nested theme was not performed; this is CSS inheritance analysis.

Iframe embedding: no iframe host code exists. An iframe is a separate document, so it would need its own CSS and `data-theme`. That is compatible with html-level tokens, but nothing in the repo configures per-embed themes.

### Approach trade-offs

| Approach | Fit to verified requirements | Trade-off |
|----------|------------------------------|-----------|
| Build-time theme CSS per brand | Supports multi-site reuse; no runtime switch required | Each brand is a build/artifact; iframe hosts pick a build |
| Runtime CSS-variable themes on `html[data-theme]` | Matches “centrally configurable colors” and iframe documents | Requires moving tokens off bare `:root` and closing bypasses |
| Per-brand JS config | Not required by current evidence | Extra runtime; no branding config exists |
| Theme-scoped nested containers | Useful later for mixed chrome | Not required now; portals and `:root` semantics make this harder |

**Minimum suitable direction (recommendation only, not implemented):**

1. Keep one html-level CSS-variable theme.
2. Declare **both** primitives and semantics on the theme selector, not only `:root`.
3. Close brand-color bypasses that should follow a theme (`bg-white`/`text-white` where the role is surface/on-nav; hero/game gradients if those tiles are brand chrome rather than fixed illustrations).
4. Do not add runtime switcher UI, dark mode, or tenant loaders unless a later requirement asks for them.

Build-time per-brand CSS remains a valid alternative if each website/iframe is a separate deployment. The owner requirement does not choose between those two.

---

## 9. Theme Change Impact Matrix

Static dependency tracing only. No values were changed.

| UI Area | Current Token | Primitive Source | Theme Controlled | Hardcoded Dependency | Affected Files | Verification Status |
|---------|---------------|------------------|------------------|----------------------|----------------|---------------------|
| Header | `--color-page-bg`, `--layout-site-header-height` | `--palette-navy-page` | Yes for color; height is layout | `SiteChrome` comment still says ~146px; runtime `--site-header-actual-height` | `site-chrome.tsx`, `tokens.css` | Static; rendered height unverified |
| Left sidebar | `--color-primary`, `--color-sidebar-column`, `--layout-sidebar-width`, `--layout-collapsed-rail-width` | primary / `--palette-navy-sidebar` | Mostly yes | hover-peek shadow token unused; `divide-white/15` | `left-sidebar-shell.tsx`, deck, tree | Static |
| Right sidebar | `--layout-betting-panel-width`, surface/nav tokens | white / primary | Mostly yes | flyout `shadow-[rgb(0_0_0)]`; some `bg-white` | `betting-panel.tsx`, collapsed edge | Static |
| Main content | `--color-surface-main`, `--color-page-bg` | white / page navy | Yes for shell | hero/game hardcoded gradients | `sportbook-shell.tsx`, promo | Static |
| Dashboard | `--color-champ-head`, odds tokens, `--color-text-primary` | row-active / navy text | Mostly yes | sticky shadow RGB; some `text-white` | championship, event-row, odds-cell | Static |
| Cards | `--color-surface-main`, deck/border tokens | white / list surface | Partial | game-card hex gradients | promo, favorite bet, express | Static |
| Navigation | `--color-nav-mid`, tab idle/hover tokens | primary scale | Yes | none material | segmented tabs, sports menu | Static |
| Buttons | `--color-primary`, `--color-accent-cta`, hover tokens | primary / CTA | Yes | `SbButton` `sm` is `h-7` | `sb-button.tsx` | Static |
| Forms | `--color-nav-mid`, `--color-surface-main`, legal tokens | primary / white / muted | Mostly yes | some inputs use `bg-white` | registration, scroll-select, bet-slip inputs | Static |
| Dialogs | modal color tokens, `--color-surface-main` | modal primitives / white | Mostly yes | `w-clear-modal` unmapped; `shadow-lg`; portal | `clear-bet-slip-dialog.tsx` | Width unverified |
| Tooltips | tooltip bg/text/border/shadow | mist / primary / navy alpha | Yes | portal to body | `sb-tooltip.tsx`, `globals.css` | Static |
| Scrollbars | `--scrollbar-size/gap`, thumb tokens | `--palette-scrollbar-thumb*` | Yes | comment says 6px | `sb-scroll-area.tsx`, rails | Static; visual unverified |
| Skeletons | mix of row-active / surface / `bg-white/*` | mixed | Partial | `bg-white/25` etc. | left/right skeletons | Static |
| Hover and active | primary-hover, primary-emphasis, row-active, CTA hover | primary scale / greys | Yes for tokenized controls | emphasis hex docs disagree | collapse, tabs, rows | Static |
| Status colors | `--color-live`, `--color-score-live` | `--palette-live-bad`, `--palette-score-live` | Partial | no warning/error/info set; some `text-white` on live badges | odds, mobile chrome, favorite bet | Static |

### If the primary brand palette changed

Minimum files to edit for tokenized primary chrome:

1. [`src/styles/primitives.css`](../../src/styles/primitives.css) — `--palette-primary` and, if the brand scale should stay coherent, `--palette-primary-hover`, `--palette-primary-emphasis`, `--palette-primary-button-hover`.

No TSX edits would be required for `bg-primary`, `bg-nav-mid`, `text-nav-mid`, `bg-sidebar-deck-row`, collapse hover, or segmented tabs.

Additional files if the new brand also changes white/on-nav, page navy, or CTA:

- still only `primitives.css`, **provided** components use tokens.

Files that would **still** need individual edits after a primary change:

- `game-cards-strip.tsx` hex gradients
- `hero-banner.tsx` hex/rgb gradients
- any `bg-white` / `text-white` if white is part of the brand system
- championship sticky shadow RGB if page navy changes
- fixed-fill flag/QR SVGs if those assets are brand-specific (usually they are not)

---

## 10. Tailwind CSS v4 Integration

### `@theme` / `@theme inline`

`globals.css` uses `@theme inline` and maps semantic variables onto Tailwind namespaces: `--color-*`, `--width-*`, `--spacing-*`, `--height-*`, `--text-*`, `--font-*`, `--leading-*`, `--shadow-tooltip`.

`inline` means utilities reference the underlying CSS variables, which is the correct mode for runtime token changes.

### Default palette exposure

`@import "tailwindcss"` keeps the default palette. That is why `bg-white`, `text-white`, `bg-black/15`, and `shadow-lg` compile. There is no project rule or lint that forbids those classes.

### Semantic utilities

Present and used: `bg-page`, `bg-primary`, `bg-nav-mid`, `text-text-primary`, `bg-accent-cta`, `h-control`, `w-sidebar`, `w-collapsed-rail`, `text-md`, `text-2xs`.

Mapped but unused in TSX searches: express colors, sidebar-tab colors, `p-sidebar-sport-sublink`, `bg-gutter`, `h-top-events`, `h-site-header` (header uses `min-h-[var(--layout-site-header-height)]` instead).

### Typography mapping

`@theme` remaps `text-xs` to 11px and `text-sm` to 12px. It adds `text-md` and `text-2xs`. It does **not** remap `text-lg`. Tailwind default theme file `node_modules/tailwindcss/theme.css` line 353: `--text-lg: 1.125rem`.

Computed `text-lg` in the running app was **not** measured this step.

### Breakpoints

Tokens declare 768 / 1024. Tailwind `md` / `lg` defaults match. Token breakpoints are unused.

### Arbitrary utilities

Used for one-off layout, scrollbar `var(--scrollbar-size)`, grid templates, and shadows. Legitimate when no token exists; a bypass when a token already exists (`text-[0.625rem]` vs `text-2xs`).

### `cn()` and tailwind-merge

```3:6:src/lib/cn.ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Default `tailwind-merge` does not know project groups such as `text-md`, `text-2xs`, `h-control`, `w-sidebar`. Conflicting custom classes may both survive. No runtime class-conflict test was run. **POTENTIAL RISK.**

### Global overrides

Tooltip CSS is the main non-utility visual system. `body` sets tokenized base styles. Reduced-motion uses `!important`.

### Where Tailwind defaults bypass the design system

- Default white/black palette
- Default `text-lg` 18px
- Default radius/shadow/z-index scales
- Default spacing still used beside `--space-*`

Generated CSS was not inspected. Claims about compiled output remain static.

---

## 11. Typography and Spacing

Compare four layers: documented requirement, token value, component usage, computed style. Computed styles were **not** measured.

### Font family

- Documented: Roboto.
- Implementation: `next/font/google` Roboto 400/500/700, `--font-roboto`, `--font-family-base`.
- Suitable existing implementation.

### Documented type lock

[`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md) lines 42–51: allowed sizes 16 / 14 / 12 / 10. The same section also says keep existing tokens, including non-lock steps such as `text-xs`, unless a P8 diff changes the scale.

So 11px `text-xs` is a **documented retained exception**, not an accidental leftover. 20px clear-modal title is an INSPECTED P8.33 exception. Tooltip 11px is a separate token.

### Actual usage vs lock

- `text-xs` (11px token): 14 files.
- `text-2xs` (10px): 7 files.
- Arbitrary sizes below 10px and hero clamp exist.
- `text-lg` used in clear-slip question mark and game-card labels; mapped size unverified, Tailwind default 18px.

### Spacing and layout

- Space tokens: 4px steps 0–24px, matching AGENTS P1.5 estimated scale.
- Sidebar widths: `--layout-sidebar-width` / `--layout-betting-panel-width` = `15.875rem` (254px).
- Column gap token: `0.5rem` (8px), consumed by the betting grid. AGENTS still mentions ~12px / 8px in older notes.
- Control height: `--layout-control-height: 2rem` (32px) → `h-control`. Many controls use `min-h-8` instead, which is also 32px at default spacing.
- Header token: `5.625rem` (90px). `SiteChrome` uses that as min-height and then measures actual height.
- Collapsed rail token: `2rem` (32px), consumed. Manifest notes 32px. AGENTS P3.2/P4.2 still say 48px.
- Hero token: `15.5rem` (248px), consumed via `h-hero`.

### Icon sizing

No icon-size tokens. Components use `size-4`, `h-3.5`, `size-16`, etc.

### Radius consistency

No live radius scale. Mix of `rounded-sm`, `rounded-md`, `rounded-lg`. Tooltip radius is tokenized. This is acceptable for a reference clone; it is weak for multi-brand shape changes. Shape theming was not an owner requirement.

---

## 12. Shared UI Component Assessment

| Component | Styling interface | Token usage | Theme inheritance | Notes |
|-----------|-------------------|-------------|-------------------|-------|
| `SbButton` | variants primary/secondary/subtle; sizes sm/md/lg | Yes: primary, CTA, on-nav, hover tokens | Yes | Default `md` is 32px. `sm` is `h-7` (28px). `lg` is `h-9`. Focus outline `accent-cta`. |
| `SbScrollArea` | orientation, class overrides | Scrollbar size/gap/thumb tokens | Yes | Comment says 6px; tokens are 4px. |
| `SbScrollSelect` | field + portal list | `text-md`, `text-nav-mid`, dropdown border, surface | Portal inherits `html` | Height from `py-1.5`, not `h-control`. |
| `SbSegmentedTabs` | inset/flush | primary, row-active, toggle text, `h-control`, `text-md` | Yes | Matches user tab locks. |
| `SbCalendar` | DayPicker classNames | nav-mid, row-active, surface | Yes | Caption/nav `h-7`; day cells `size-8`. Comment cites `#276aa5`. |
| `SbTooltip` | side/align | chrome entirely in `globals.css` tokens | Portal inherits `html` | Suitable centralized chrome. |
| `SbLoadingDots` | className | `bg-current` | Inherits text color | Animation in `globals.css`. |
| `SmoothCollapse` | open/className | none; layout animation only | n/a | Hardcoded duration/easing. |
| Clear-slip dialog | feature dialog, not a shared primitive | modal tokens + `SbButton` | Portal | `w-clear-modal` unmapped. |
| Inputs | feature-local, no shared `SbInput` | mixed `h-control` / `h-8` / `bg-white` | Partial | Duplicated field chrome. |
| Skeletons | left/right expanded skeletons | mix of tokens and `bg-white/*` | Partial | Presentational `"use client"` already noted in Step 02. |

Duplicated visual patterns that may later justify a shared primitive, without recommending immediate abstraction:

- Text inputs / selects repeated across registration, bet slip, toolbar, save-load
- Dropdown panels: scroll-select, championship markets, sports time filter
- 32px control rows using either `h-control` or `min-h-8`

Do not abstract every repeated `rounded-lg` card.

Accessibility-related styling: many controls use `focus-visible:outline-*`. Disabled uses opacity. Tooltip and dialog roles exist. Contrast of token pairs was not measured.

---

## 13. Previously Identified Findings Verification

### 1. `--layout-column-gap-secondary` referenced but undefined

- **Still exists:** yes.
- **Evidence:** `globals.css:90` maps it; `tokens.css` has no definition; repository search found no other consumer.
- **Consumed by UI:** no utility usage found.
- **Rendered UI impact:** none identified. Grid uses `--layout-column-gap`.
- **Runtime verification:** optional; confirm generated CSS does not emit a broken gap utility.
- **Verdict:** **MAINTAINABILITY CONCERN** / dead mapping. Not a confirmed rendered defect.

### 2. Primary emphasis `#2c77ba` vs `#246094`

- **Still exists:** yes.
- **Docs:** `USER-CORRECTIONS.md` lines 20 and 29 say `#2c77ba`. Cursor/Antigravity typography maps say the same. Cursor user-corrections rule notes the mismatch and still says use `hover:bg-primary-emphasis`.
- **Implementation:** `primitives.css:12` `--palette-primary-emphasis: #246094` with comment `INSPECTED`.
- **Consumed:** yes, via `hover:bg-primary-emphasis` on collapse, tabs, rails.
- **Rendered UI impact:** hover color follows `#246094`, not the documented `#2c77ba`.
- **Runtime verification:** recommended if visual authority is disputed; computed hover was not measured.
- **Verdict:** implementation is internally consistent; documentation disagrees. **Unknown intent** which hex is authoritative. Not classified as a code defect until the owner picks one.

### 3. Raw HEX gradients in game cards and hero

- **Still exists:** yes.
- **Evidence:** `game-cards-strip.tsx:10-20`, `hero-banner.tsx:9-10` and line 16 rgb after-gradient.
- **Consumed:** yes, rendered as tile/banner backgrounds.
- **Rule:** no raw hex in TSX.
- **Verdict:** **CONFIRMED RULE VIOLATION**. Game/hero art may also be **reference-specific illustrations**; that does not remove the hex-in-TSX violation. Tokens `--game-*` / `--hero-*` exist but are unused and do not match the TSX hex values.

### 4. Typography lock 16/14/12/10 vs 11px and 20px tokens

- **Still exists:** yes. `--font-size-xs` 11px, tooltip 11px, clear-modal title 20px.
- **Docs nuance:** USER-CORRECTIONS says keep `text-xs` unless a P8 diff changes the scale. P8.33 inspected 20px title.
- **Consumed:** `text-xs` widely; `text-clear-modal-title` in the dialog; tooltip CSS uses 11px.
- **Verdict:** **not a defect** by itself. Residual conflict is documentation strictness vs retained exceptions. Arbitrary sizes outside both the lock and tokens remain a maintainability concern.

### 5. `SbButton` small variant `h-7` vs 32px lock

- **Still exists:** yes. `sb-button.tsx:18`.
- **Consumed:** `size="sm"` in bet-slip Save, favorite-bet CTA, mobile-app download.
- **Lock:** buttons/tabs/inputs target 32px. Stake band separately locks 24px controls.
- **Rendered impact:** those three CTAs are 28px if `h-7` applies. Computed height not measured.
- **Verdict:** **POTENTIAL RISK** against the 32px lock. Could be a valid compact exception; no user correction currently authorizes 28px `SbButton` `sm`.

### 6. Header height documentation vs tokens

- **Still exists:** AGENTS.md design spec and P1.5/P2.2 notes still say 146px. Token is `5.625rem` (90px). `--header-height: 96` is unused. `SiteChrome` comment still says ~146px.
- **Consumed:** token is consumed as min-height; actual sticky offset uses measured `--site-header-actual-height`.
- **Rendered impact:** runtime header is content-driven, not forced to 146px or 90px. Token definition is **not** proof of a 146 vs 90 mismatch on screen.
- **Verdict:** **outdated documentation**. Runtime verification needed only if a visual header-height gate is reopened.

### 7. Collapsed rail width documentation vs tokens

- **Still exists:** AGENTS P3.2/P4.2 notes say 48px. Token `--layout-collapsed-rail-width: 2rem` (32px). Left shell comment and intake notes say 32px.
- **Consumed:** `w-collapsed-rail` on both rails; grid collapsed tracks use the same token.
- **Rendered impact:** implementation is 32px. Docs are stale.
- **Verdict:** **outdated documentation**. Token definition plus class consumption is strong static evidence; pixel measure not repeated this step.

### 8. Scrollbar 4px thickness and 3px content gap

- **Thickness:** `--scrollbar-size: 0.25rem` = 4px, consumed by `SbScrollArea`. Matches the 4px requirement stated in the Step 03 prompt.
- **Gap:** `--scrollbar-gap: 0.09rem` ≈ 1.44px, consumed as content padding. Does **not** equal 3px.
- **Requirement source:** 4px/3px scrollbar text was **not found** in `USER-CORRECTIONS.md`, Cursor rules, AGENTS, or intake manifest. The 3px gap remains **INSUFFICIENT EVIDENCE** as a verified owner lock.
- **Comment drift:** `SbScrollArea` comment says “thin (6px)”.
- **Runtime verification:** required for visual thickness/gap; not performed.

---

## 14. Validation Coverage

| Check | Configured | Executed this step | What it actually verifies |
|-------|------------|--------------------|---------------------------|
| `npm run check:css-vars` | Yes, first step of `check` | **No** | Legacy `--sb-`, broken `var(` without `--`, `--palette-*` in components, HSL refs in `tokens.css` |
| `npm run test:token-baseline` | Yes | **No** (Playwright; forbidden this step) | Writes computed color/font anchors; does not assert expected values in the spec read |
| `npm run lint` | Yes | **No** | ESLint Next/TS only; no hex/token rules |
| `npm run check` | Yes | **No** | Would include css-vars + lint + typecheck + **build** |
| CI `.github/workflows/playwright.yml` | Yes | **No** | `npm run build` + e2e; does **not** run `check:css-vars` |

Limitations:

- `check:css-vars` does not detect raw hex in TSX, `bg-white`, undefined variables, unused tokens, missing `@theme` mappings, or theme completeness.
- Token baseline capture is not a pass/fail visual or theme test.
- No mechanism currently prevents `text-lg`, `w-clear-modal`, or hardcoded gradients.
- Passing `check:css-vars` would not prove multi-theme readiness or reference fidelity.

---

## 15. Consolidated Findings Register

### DS-001 — Three-layer token pipeline for the current brand

- **Classification:** SUITABLE EXISTING IMPLEMENTATION
- **Files:** `primitives.css`, `tokens.css`, `globals.css` `@theme inline`
- **Current implementation:** hex → semantic alias → utility. Primary/nav/page/CTA chains are intact.
- **Technical impact:** current UI can be recolored from primitives for tokenized surfaces.
- **Multi-theme impact:** necessary foundation, insufficient alone.
- **Evidence:** Sections 3–5.
- **Recommended action:** preserve. Do not flatten aliases solely because hex matches.
- **Priority:** n/a — keep.
- **Regression risk:** high if replaced casually; visual clone depends on current utilities.
- **Acceptance criteria:** tokenized chrome continues to resolve through primitives.
- **Runtime verification:** not required to accept the pipeline exists.

### DS-002 — `data-theme="default"` does not isolate a theme

- **Classification:** THEME SCALABILITY RISK
- **Files:** `layout.tsx:19`, `primitives.css:5-6`
- **Current implementation:** attribute is set; primitives also declare on `:root`.
- **Technical impact:** changing the attribute cannot switch or disable the default palette.
- **Multi-theme impact:** blocks html-level theme selection.
- **Evidence:** Section 8.
- **Recommended action:** later, declare theme tokens on the theme selector only; keep one default theme until a second theme is required.
- **Priority:** high before any second theme or per-iframe brand.
- **Regression risk:** medium; selector changes can drop tokens if done incompletely.
- **Acceptance criteria:** a non-default `data-theme` can supply a full palette without `:root` leaking the default.
- **Runtime verification:** required after any selector change.

### DS-003 — Semantic tokens declared only on `:root`

- **Classification:** THEME SCALABILITY RISK
- **Files:** `tokens.css:1`
- **Current implementation:** `--color-*` live on `:root`; primitives also on `:root`.
- **Technical impact:** nested theme containers would not automatically recompute semantic colors.
- **Multi-theme impact:** nested/iframe-in-page themes would be unreliable.
- **Recommended action:** if nested themes are ever required, redeclare the semantic layer on the theme selector. Not required for a single html theme.
- **Priority:** medium; defer nested containers unless embedding requires mixed themes in one document.
- **Regression risk:** medium.
- **Acceptance criteria:** documented theme scope matches actual selectors.
- **Runtime verification:** required if nested themes are implemented.

### DS-004 — `bg-white` / `text-white` bypass tokens

- **Classification:** THEME SCALABILITY RISK
- **Files:** 10 files `bg-white` (37 matches), 14 files `text-white` (39 matches). Examples: `bet-slip-panel.tsx`, skeletons, `stream-widget.tsx`, `event-markets-drawer.tsx`.
- **Current implementation:** Tailwind default white beside tokenized `bg-surface-main` / `text-text-on-nav`.
- **Technical impact:** current pixels likely still white.
- **Multi-theme impact:** a non-white surface/on-nav theme would leave these nodes behind.
- **Recommended action:** before a second theme, replace role-equivalent whites with tokens. Keep true “always white” only where the reference requires it.
- **Priority:** high for multi-theme; not a current visual defect.
- **Regression risk:** medium; white-on-blue chrome is visually sensitive.
- **Acceptance criteria:** theme-dependent white roles use tokens.
- **Runtime verification:** visual compare after replacement.

### DS-005 — Raw hex gradients in TSX

- **Classification:** CONFIRMED RULE VIOLATION
- **Files:** `game-cards-strip.tsx:10-20`, `hero-banner.tsx:9-10,16`
- **Current implementation:** hardcoded linear/rgb gradients.
- **Technical impact:** works visually today; violates no-hex-in-TSX lock.
- **Multi-theme impact:** tiles/hero will not follow brand tokens.
- **Evidence:** Section 7; unused `--hero-*` / `--game-*`.
- **Recommended action:** move illustration gradients to tokens or CSS, or record an explicit asset exception. Do not change appearance without a visual task.
- **Priority:** high for rule compliance; visual change must preserve reference art.
- **Regression risk:** high if gradients are tokenized carelessly.
- **Acceptance criteria:** no raw hex paint in TSX, or a documented exception.
- **Runtime verification:** screenshot compare.

### DS-006 — Undefined secondary column-gap mapping

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `globals.css:90`
- **Current implementation:** maps missing `--layout-column-gap-secondary`.
- **Technical impact:** dead `@theme` entry; no UI consumer found.
- **Multi-theme impact:** none.
- **Recommended action:** define the token or remove the mapping in a later cleanup.
- **Priority:** low.
- **Regression risk:** low if unused status is reconfirmed.
- **Acceptance criteria:** every `@theme` `var()` target exists.
- **Runtime verification:** optional generated-CSS check.

### DS-007 — Primary emphasis documentation mismatch

- **Classification:** INSUFFICIENT EVIDENCE (authority) / outdated documentation likely
- **Files:** `primitives.css:12` `#246094`; `USER-CORRECTIONS.md:20` `#2c77ba`
- **Current implementation:** UI uses the primitive via `primary-emphasis`.
- **Technical impact:** hover color is whatever the primitive says.
- **Multi-theme impact:** theme authors cannot know the locked hex.
- **Recommended action:** owner chooses one hex; then docs or primitive are aligned. Do not change color in this audit.
- **Priority:** medium before further hover polish.
- **Regression risk:** high if hex is changed without visual compare.
- **Acceptance criteria:** one authoritative emphasis hex in docs and primitives.
- **Runtime verification:** computed hover color vs reference.

### DS-008 — `text-lg` not remapped to 16px

- **Classification:** POTENTIAL RISK
- **Files:** `tokens.css:128` `--font-size-lg: 1rem`; `globals.css` `@theme` has no `--text-lg`; Tailwind default `theme.css:353` `--text-lg: 1.125rem`; consumers `clear-bet-slip-dialog.tsx:94`, `game-cards-strip.tsx:68`
- **Current implementation:** lock says `text-lg` = 16px; mapping is missing.
- **Technical impact:** those two labels may render at 18px.
- **Multi-theme impact:** type scale is part of brand reuse.
- **Recommended action:** confirm computed size; if 18px, remap `--text-lg` in a visual task.
- **Priority:** medium.
- **Regression risk:** medium.
- **Acceptance criteria:** `text-lg` computed size matches the lock or an approved exception.
- **Runtime verification:** **required**.

### DS-009 — `SbButton` `sm` is 28px

- **Classification:** POTENTIAL RISK
- **Files:** `sb-button.tsx:18`; consumers bet-slip Save, favorite-bet CTA, mobile-app download
- **Current implementation:** `h-7` vs 32px control lock; default `md` is compliant.
- **Technical impact:** compact CTAs may be shorter than the lock.
- **Multi-theme impact:** none directly.
- **Recommended action:** confirm whether `sm` is an approved exception; otherwise align to `h-control` in a visual task.
- **Priority:** medium for lock consistency.
- **Regression risk:** high; those CTAs are reference-matched.
- **Acceptance criteria:** documented height for `size="sm"`.
- **Runtime verification:** required.

### DS-010 — Header and collapsed-rail documentation drift

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** AGENTS.md 146px / 48px notes; `tokens.css:136,139`; `site-chrome.tsx:6`; rail shells
- **Current implementation:** tokens/classes are 90px header min and 32px collapsed rail.
- **Technical impact:** engineers can “restore” obsolete sizes from AGENTS.
- **Multi-theme impact:** low; these are layout, not brand color.
- **Recommended action:** later doc correction only. Do not change UI from stale docs.
- **Priority:** low for runtime; medium for agent accuracy.
- **Regression risk:** high if someone resizes rails to 48px from AGENTS.
- **Acceptance criteria:** AGENTS matches tokens or records a newer measurement.
- **Runtime verification:** not required to call the docs stale.

### DS-011 — Scrollbar comment and unverified 3px gap

- **Classification:** INSUFFICIENT EVIDENCE
- **Files:** `tokens.css:75-76`, `sb-scroll-area.tsx:29,56-58`
- **Current implementation:** 4px size token; ~1.44px gap; comment says 6px.
- **Technical impact:** comment disagrees with tokens.
- **Multi-theme impact:** colors are tokenized; metrics are not theme-critical.
- **Recommended action:** find the 3px gap source or drop it as unverified; align the 6px comment later.
- **Priority:** low until a scrollbar visual task.
- **Regression risk:** medium if gap is changed without compare.
- **Acceptance criteria:** documented thickness/gap match tokens and UI.
- **Runtime verification:** required for visual match.

### DS-012 — Clear-slip width utility unmapped

- **Classification:** POTENTIAL RISK
- **Files:** `clear-bet-slip-dialog.tsx:82` `w-clear-modal`; no width token/mapping; height token `--layout-clear-modal-height` unused
- **Current implementation:** dialog asks for a named width utility that `@theme` does not define.
- **Technical impact:** width may fall back to content/`max-w-full` rather than the inspected 304px.
- **Multi-theme impact:** none.
- **Recommended action:** verify computed width; map a token if the 304px lock still holds.
- **Priority:** high if the modal is in active visual acceptance; otherwise medium.
- **Regression risk:** high if width is “fixed” without measure.
- **Acceptance criteria:** dialog width is an explicit tokenized value matching the approved size.
- **Runtime verification:** **required**.

### DS-013 — Dead or unused theme tokens

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `tokens.css` unused list in Section 4; unused `--hero-*` / `--game-*` / hover-peek shadow / `--fz` / `--header-height`
- **Current implementation:** declarations without consumers.
- **Technical impact:** noise; false confidence that hero/game colors are tokenized.
- **Multi-theme impact:** unused tokens will be forgotten in a second theme.
- **Recommended action:** later, wire or remove. Do not delete during visual freeze without checking dynamic use.
- **Priority:** low.
- **Regression risk:** medium if a “unused” token is actually used dynamically.
- **Acceptance criteria:** unused list rechecked with a non-substring scan.
- **Runtime verification:** not required.

### DS-014 — Hardcoded elevation shadows and navy RGB

- **Classification:** THEME SCALABILITY RISK
- **Files:** championship sticky shadow; rail/skeleton black shadows
- **Current implementation:** arbitrary `rgb(...)`.
- **Technical impact:** local visual match.
- **Multi-theme impact:** navy shadow will not follow page token; black shadows usually can stay.
- **Recommended action:** tokenize brand-tinted shadows before a second theme; black elevation can wait.
- **Priority:** medium for brand-tinted shadows.
- **Regression risk:** medium.
- **Acceptance criteria:** brand-tinted shadows reference palette/semantic colors.
- **Runtime verification:** visual compare.

### DS-015 — Validation does not protect theme rules

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `scripts/check-css-vars.mjs`, `eslint.config.mjs`, CI workflow
- **Current implementation:** narrow CSS-var hygiene; CI builds and runs e2e only.
- **Technical impact:** hex-in-TSX and missing mappings can land unnoticed.
- **Multi-theme impact:** no completeness check for a second theme.
- **Recommended action:** later, extend static checks. Do not treat current scripts as theme QA.
- **Priority:** medium after the token pipeline is the agreed multi-theme path.
- **Regression risk:** low.
- **Acceptance criteria:** checks exist for hex-in-TSX, undefined vars, and theme selector completeness.
- **Runtime verification:** n/a for the gap itself.

### DS-016 — No shared input primitive

- **Classification:** OPTIONAL IMPROVEMENT
- **Files:** registration, bet-slip, toolbar, save-load inputs
- **Current implementation:** repeated field classes; mixed `bg-white` / `h-control`.
- **Technical impact:** inconsistency risk, not a confirmed break.
- **Multi-theme impact:** each field must be updated separately if bypasses remain.
- **Recommended action:** defer until a form visual task; do not abstract now.
- **Priority:** low.
- **Regression risk:** high if unified carelessly.
- **Acceptance criteria:** n/a until a shared field is approved.
- **Runtime verification:** n/a.

### DS-017 — Status color set is incomplete

- **Classification:** OPTIONAL IMPROVEMENT
- **Files:** `--color-live`, `--color-score-live`; no warning/error/info/success tokens
- **Current implementation:** live/score colors exist; other statuses are ad hoc or absent.
- **Technical impact:** sufficient for current clone chrome.
- **Multi-theme impact:** a second brand may need a fuller status palette later.
- **Recommended action:** defer until a status UI appears.
- **Priority:** low.
- **Regression risk:** low.
- **Acceptance criteria:** n/a now.
- **Runtime verification:** n/a.

### DS-018 — `cn()` merge groups omit custom utilities

- **Classification:** POTENTIAL RISK
- **Files:** `src/lib/cn.ts`
- **Current implementation:** default `tailwind-merge`.
- **Technical impact:** `text-md` vs `text-sm` or `h-control` vs `h-8` may not merge as intended.
- **Multi-theme impact:** low.
- **Recommended action:** verify with conflicting class pairs before relying on overrides.
- **Priority:** low unless a known override bug appears.
- **Regression risk:** medium.
- **Acceptance criteria:** custom font-size and control-height groups merge correctly.
- **Runtime verification:** unit or rendered class check.

### DS-019 — Portal theme scope is html-only

- **Classification:** THEME SCALABILITY RISK
- **Files:** dialog, scroll-select, championship dropdown, sports header menus, tooltip portal
- **Current implementation:** portals mount on `document.body`.
- **Technical impact:** fine for one html theme.
- **Multi-theme impact:** nested theme wrappers would not style portaled UI.
- **Recommended action:** keep html-level themes; if nested themes appear, portal into the themed root.
- **Priority:** medium only if nested themes are required.
- **Regression risk:** medium.
- **Acceptance criteria:** portaled UI inherits the intended theme root.
- **Runtime verification:** required if nested themes are added.

### DS-020 — Fixed SVG asset colors

- **Classification:** SUITABLE EXISTING IMPLEMENTATION for flags/QR; INSUFFICIENT EVIDENCE for fill-less icons
- **Files:** `public/assets/ui/flags/*`, `qr-android.svg`, `star.svg`
- **Current implementation:** flags/QR hex fills; some UI icons `currentColor`; some omit fill.
- **Technical impact:** flags should stay fixed.
- **Multi-theme impact:** UI icons using `currentColor` follow text tokens; fill-less icons may stay black.
- **Recommended action:** leave flags/QR; verify fill-less icons in a later visual pass.
- **Priority:** low.
- **Regression risk:** high if flags are tokenized.
- **Acceptance criteria:** UI glyphs follow text color; country flags remain asset colors.
- **Runtime verification:** required for fill-less icons.

### DS-021 — Express color tokens unused by express UI

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `tokens.css:53-55`, `globals.css:67-69`, `express-day-panel.tsx:48,53`
- **Current implementation:** panel uses `bg-border-list` and `bg-primary`, not `bg-express-*`.
- **Technical impact:** express recolor follows primary/list tokens, not the unused express tokens.
- **Multi-theme impact:** a theme author editing `--palette-express-*` would see no change.
- **Recommended action:** later, either consume or remove express tokens.
- **Priority:** low.
- **Regression risk:** medium if express chrome is retokenized without visual compare.
- **Acceptance criteria:** express tokens are either consumed or documented as unused.
- **Runtime verification:** not required to confirm non-consumption.

### DS-022 — Comment drift on secondary hover hex

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `tokens.css:16` comment `#92c738`; `primitives.css:39` `#93c738`
- **Current implementation:** runtime value is `#93c738`.
- **Technical impact:** comment can mislead token edits.
- **Multi-theme impact:** low.
- **Recommended action:** later comment fix only.
- **Priority:** low.
- **Regression risk:** none for a comment.
- **Acceptance criteria:** comment matches primitive.
- **Runtime verification:** none.

---

## 16. Existing Architecture to Preserve

- `primitives.css` → `tokens.css` → `@theme inline` → utilities
- Semantic aliases with distinct utility names (`bg-champ-head` vs `bg-sidebar-row-active`)
- `@theme inline` so utilities track CSS variables
- Tooltip chrome centralized on tokens
- `cn()` for class composition
- Control-height token and `h-control` on default buttons/tabs
- Scrollbar size/gap/thumb tokens and `SbScrollArea`
- `SiteChrome` measured header height for sticky offsets
- `currentColor` UI SVGs
- Fixed flag/QR asset colors
- User visual locks in `USER-CORRECTIONS.md` as appearance authority
- No `--sb-` prefix; no `--palette-*` in components

---

## 17. Required Improvements

These are required before claiming multi-theme readiness or before a second brand. They are **not** implemented in this step.

1. **DS-002 / DS-003:** make the theme selector the actual source of primitive and semantic tokens.
2. **DS-004:** remove theme-dependent `bg-white` / `text-white` bypasses, or document permanent exceptions.
3. **DS-005:** eliminate raw hex paint in TSX or record an explicit illustration exception.
4. **DS-007:** pick the authoritative primary-emphasis hex.
5. **DS-008 / DS-012:** runtime-verify `text-lg` and clear-slip width; then map tokens if the locks still hold.
6. **DS-015:** do not rely on current `check:css-vars` as theme or hex enforcement.

Visual-lock items DS-009 and DS-011 need measurement before any code change.

---

## 18. Optional and Deferred Improvements

- Dead mappings: secondary column gap, unused express/hero/game tokens, `--fz`, `--header-height`
- Comment fixes: 6px scrollbar, `#92c738`, SiteChrome 146px
- AGENTS header/rail doc updates
- Shared input/dropdown primitives
- Fuller success/warning/error tokens
- `tailwind-merge` custom groups
- Radius/z-index/opacity/motion tokens
- Nested theme containers
- Runtime theme switcher, dark mode, tenant builds, backend themes — **DEFERRED BY DESIGN** unless a later requirement adds them
- iframe host API — goal only; no current implementation

---

## 19. Evidence Index and Limitations

### Git

- `git rev-parse HEAD` → `54a1ae5c29f297732640e9c3afb5eefd082329d8`
- `git status -sb` → `main...origin/main`, untracked `docs/`

### Styling core

- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/styles/primitives.css`
- `src/styles/tokens.css`
- `src/styles/reference-palette.css` (archive, not imported)
- `src/lib/cn.ts`
- `src/lib/betting-layout-classes.ts`
- `node_modules/tailwindcss/theme.css` (`--text-lg: 1.125rem`)

### Shared UI and chrome

- `src/components/ui/sb-button.tsx`
- `src/components/ui/sb-scroll-area.tsx`
- `src/components/ui/sb-scroll-select.tsx`
- `src/components/ui/sb-segmented-tabs.tsx`
- `src/components/ui/sb-calendar.tsx`
- `src/components/ui/sb-loading-dots.tsx`
- `src/components/ui/smooth-collapse.tsx`
- `src/components/ui/sb-carousel-stepper.tsx`
- `src/components/a11y/sb-tooltip.tsx`
- `src/components/layout/site-chrome.tsx`
- `src/components/layout/left-sidebar-shell.tsx`
- `src/components/layout/betting-panel/betting-panel.tsx`
- `src/components/layout/left-sidebar-skeleton.tsx`
- `src/components/layout/betting-panel/betting-panel-skeleton.tsx`
- `src/components/bet-slip/clear-bet-slip-dialog.tsx`
- `src/components/promo/game-cards-strip.tsx`
- `src/components/promo/hero-banner.tsx`

### Rules and docs

- `references/USER-CORRECTIONS.md`
- `.cursor/rules/user-corrections.mdc`
- `.cursor/rules/p8-typography-color.mdc`
- `AGENTS.md` header 146px / collapsed rail 48px notes
- `docs/audit/01-project-discovery.md` styling findings
- `docs/audit/02-frontend-architecture.md` theme hook note

### Validation

- `scripts/check-css-vars.mjs`
- `scripts/token-computed-baseline.mjs`
- `tests/token-computed-baseline.spec.ts`
- `package.json` scripts
- `.github/workflows/playwright.yml`
- `eslint.config.mjs`

### Limitations

- No browser, CDP, Playwright, build, or generated-CSS inspection.
- `text-lg` 18px and `w-clear-modal` failure are static inferences, not measured computed styles.
- Unused-token scan can miss dynamic class construction and can be confused by prefix substrings.
- Hardcoded-class counts are line-match counts, not unique DOM nodes.
- 3px scrollbar gap requirement was not found in project docs.
- Emphasis hex authority is unresolved.
- Fill-less SVG default paint was not visually verified.
- `check:css-vars` was not executed.
- No iframe host exists to test embed theming.

---

Step 03 audit complete. No implementation. Do not proceed to Step 04 from this report alone.
