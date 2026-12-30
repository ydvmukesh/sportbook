# Sportbook — user corrections (do not re-ask)

**Purpose:** Locked decisions and fixes from user screen-shares + inspected DevTools hex (Dec 2025–12). Agents must treat this as **correction authority** alongside intake PNGs. Update this file when the user approves a new correction.

**Workflow:** P8 image-to-code — [`AGENTS.md`](../AGENTS.md) + [`.cursor/rules/visual-refinement.mdc`](../.cursor/rules/visual-refinement.mdc). User shares screenshot → Turn A (measure + diff, **no code**) → user writes **`go`** → implement → re-measure. User should not have to repeat the rules below.

---

## Global stack and tokens

| Rule | Detail |
|------|--------|
| Styling | **Tailwind v4 utilities** in TSX only; semantic tokens in [`src/styles/tokens.css`](../src/styles/tokens.css) + `@theme` in [`globals.css`](../src/app/globals.css). **No** new BEM blocks in `globals.css`. |
| Token prefix | User **removed `--sb-`**. Use `--color-*`, `--layout-*`, utilities like `bg-nav-mid`, **not** `bg-sb-*` or raw hex in components. |
| Color authority | **User-inspected hex** → [`primitives.css`](../src/styles/primitives.css) `--palette-*`, aliased in [`tokens.css`](../src/styles/tokens.css). Utilities unchanged (`bg-nav-mid`, etc.). **Screenshots beat live site** if they differ. |
| Token layers | `reference-palette.css` = archive only (not imported). Runtime: `primitives.css` → `tokens.css` → `@theme` in `globals.css`. |
| Semantic aliases | Same hex today → one **leader** `--color-*` maps to `--palette-*`; duplicate semantics **chain** `var(--color-leader)`. Tailwind utility names stay separate for readable TSX (`bg-champ-head` vs `bg-sidebar-row-active`). |
| **Brand primary** | **`#276aa5`** → `--palette-primary` / `--color-primary`; utilities **`bg-primary`**, **`text-primary`**, **`text-nav-mid`**, **`bg-nav-mid`** (nav-mid chains primary). Not `text-text-primary` (**#1d4268** body copy). |
| **Primary hover (muted)** | **`#205583`** → `--color-primary-hover`; inactive tab/collapse idle/deck muted surfaces. **`hover:bg-primary-hover`** on primary-family controls where specified. |
| **Primary emphasis** | **`#2c77ba`** → `--color-primary-emphasis`; **`hover:bg-primary-emphasis`** on collapse/Pin, LIVE/SPORTS tab hover. Aliases `bg-nav-toggle-hover`. |

### User-inspected hex map (keep in sync with `tokens.css`)

| Semantic use | Hex | Utility examples |
|--------------|-----|------------------|
| Page / gutter | `#1c4268` | `bg-page` |
| **Primary / nav mid** / links / LIVE active tab | `#276aa5` | `bg-primary`, `text-primary`, `bg-nav-mid`, `text-nav-mid` |
| Collapse block bg / sports idle tab | `#205583` | `bg-nav-toggle-bg`, `bg-sidebar-tab-sports-idle` |
| Collapse hover | `#2c77ba` | `bg-nav-toggle-hover` |
| Collapse label (idle) | `#a1bcd4` | `text-nav-toggle-text` |
| Collapse hover text | `#ffffff` | `hover:text-text-on-nav` |
| Text primary | `#1d4268` | `text-text-primary` |
| Section band / tooltip bg / row hover tint | `#f3f8fc` | `bg-sidebar-menu-section-band`, tooltip |
| Section labels / odds value | `#224f7c` | `text-sidebar-menu-section-label`, `text-odds-value` |
| Row active / champ head / sublink band | `#d4dee8` | `bg-sidebar-row-active`, `bg-champ-head` |
| Borders / lists / registration panel | `#e9eef2` | `border-border-list`, `bg-registration-panel` |
| CTA green | `#7eac2f` | `bg-accent-cta` |
| Tab track (registration) | `#d4dee8` | `bg-champ-head` on tab list |

### Typography map (`tokens.css` → utilities) — **user lock (Dec 2025)**

**Allowed sizes only:** **16 / 14 / 12 / 10 px** on reference UI. Do not invent other body/control font sizes in new work.

| px | Token | Tailwind | Typical use |
|----|-------|----------|-------------|
| 16 | `--font-size-base` / `--font-size-lg` | `text-base`, `text-lg` | `body` default |
| 14 | `--font-size-md` | `text-md` | Registration tabs, inputs, dropdown rows, primary compact controls |
| 12 | `--font-size-sm` | `text-sm` | Secondary labels, coupon tabs, compact chrome |
| 10 | `--font-size-2xs` | `text-2xs` | Legal disclaimer, finest labels |

**Token file:** Keep **`tokens.css` / `@theme` utilities as-is** (including any non‑16/14/12/10 steps like `text-xs`) unless a P8 diff row + user `go` explicitly changes the scale. Map screenshot evidence to the **nearest existing utility** from the table above.

### Control height — **user lock (32px)**

**Buttons, tabs, and text inputs** (registration, sidebars, comparable dense controls) target **32px total height** (`box-sizing: border-box` including border):

- Layout token: `--layout-control-height: 32px` → **`h-control` / `min-h-control`** in `@theme` (same as `h-8` / `min-h-8` @ 32px).
- Horizontal padding per CDP; avoid `py-*` stacks that push height **≠ 32px** without a diff row.
- P8 Turn A: add a **height** row for each button / tab / input in scope (`Ref height` vs CDP).

**P8 rule:** Turn A diff must map **color + font-size + control height** per interactive control before Turn B. User **INSPECTED** lines in chat = diff row 0.

---

## Left sidebar — structure and behavior

| Correction | Implementation |
|------------|----------------|
| Full column match | Intake under [`references/user-intake/`](user-intake/) — P8.3+; stabilize state (LIVE tab, ALL/stream counts, deck expanded, Top Games slide) **before** measure. |
| **Collapse** (left + right) | Idle `bg-primary-hover` (`bg-nav-toggle-bg`), `text-nav-toggle-text`; **hover** `bg-primary-emphasis` + white; `rounded-lg`, `min-h-8`, `font-medium`. **Not** `bg-white/5`. |
| **Deck** rows | Deck chrome `bg-sidebar-deck-row` → **primary** `#276aa5`; match cards use deck border/link/market tokens (`--color-deck-match-*`, `--color-market-toggle-*`). |
| **LIVE / SPORTS** tabs | Active **primary** + white; inactive **primary-hover** + `text-nav-toggle-text` (`#a1bcd4`); tab hover **primary-emphasis** + `text-nav-toggle-text-hover` (`#95aec4`). `SbSegmentedTabs` `item.tooltip` + `side="top"` (`SbTooltip`). |
| **Live header** | ALL + stream counts from [`sports-menu-live-meta.json`](../src/data/en/sports-menu-live-meta.json) per latest intake (e.g. P8.7: **1562 / 523**). |
| **Stream tooltip** | `SbTooltip` on stream control: `side="top"`, `align="start"`, `alignOffset={8}`; copy *Show only events with a live stream*; chrome from tooltip tokens (`#f3f8fc`, border `#c0d0de`, text `#276aa5`). Deck tooltips use same chrome (P8.4). |
| **Section bands** | **Top**, **Categories from A to Z**, **1xPlay** (and named `additionalSections`): band `bg-sidebar-menu-section-band`, label `text-sidebar-menu-section-label`. |
| **1xPlay + tail sections** | `sports-menu.json`: `play1x[]` + `additionalSections[]` (Alternative sports, Esports streams, Marble-Live, eSports Live, etc.). Icons from `public/assets/sidebar/play/` + tree icons. |
| **Sport row hover** | Main row + chevron: **`hover:bg-sidebar-row-active` (`#d4dee8`)** — not `sidebar-row-hover` alone for the main list feel user wanted. |
| **Expand chevrons** | Reference expand/collapse styling; mock children only when JSON provides them. |
| **Statistics / Results** | **Only** bottom bar [`sports-menu-bottom-actions.tsx`](../src/components/layout/sports-nav/sports-menu-bottom-actions.tsx) → `/en/statistic`, `/en/results`. **Do not** attach default Statistics/Results to every sport row chevron (`subLinks` only if set on node). |
| **Sublink styling** (when used) | Text `#276aa5`, bg `#d4dee8`, hover `#dee6ed`. |

---

## Right rail — registration (P8 Turn B — user `go`)

| Correction | Implementation |
|------------|----------------|
| Default tab | **`oneClick`** on load (not phone). |
| Tab order | **One-click** left, **By phone** right. |
| Card surface | **No** outer `bg-registration-panel` / wrapper padding on widget or flyout (user directive — **do not restore** from intake PNG). |
| Title | **REGISTRATION** — centered, navy, bold, uppercase (`text-nav-mid`, `text-md` or CDP). |
| Action buttons | [`SbButton`](../src/components/ui/sb-button.tsx) `variant="primary"` / `secondary` (see hex above). Renders `<button>` or `<a href>`; link supports `target`, `rel` (`_blank` adds `noopener noreferrer`). |
| Bonus ribbon | **BONUS ON YOUR 1ST DEPOSIT** — `SbButton` `variant="primary"` + `href` (clickable; no `pointer-events-none`). |
| Tab strip | Shared [`SbSegmentedTabs`](../src/components/ui/sb-segmented-tabs.tsx): **active** `bg-primary`; **inactive** `inset` → `bg-sidebar-row-active` + `text-nav-mid`, hover `bg-primary/80`; **inactive** `flush` (LIVE/SPORTS) → `bg-primary-hover` + `text-nav-toggle-text`, hover `bg-primary-emphasis` + `text-nav-toggle-text-hover` (`#95aec4`). Optional `item.tooltip` on inset + flush (reg, bet slip, LIVE/SPORTS). |
| Bet slip (P8.8 / P8.11) | `data-region="betting-panel-bet-slip-band"` wraps panel + `betting-panel-registration-cta`; favorite embedded when empty; flat inner slip (no nested card); mobile app below flyout scroll. Intake compare `p8-11-right-rail-bet-slip-band.png`. |
| Bet slip stake band (P8.32) | Filled slip: stake stepper, quick chips, and stake-row settings gear **24px**; **1px** divider `#bfcfde` (`border-bet-slip-divider` / `bg-bet-slip-divider`) between chips and **Maximum stake**; stake field border same divider color. Odds-change select **32px** (`h-control`). Do not restore the missing divider or the 32px stake-row gear. |
| Mobile app promo | Header `bg-primary`; platform tab **selected** `bg-primary-hover`; tab hover `bg-primary-emphasis`. |
| Favorite bet CTA | `SbButton` `primary`; widget shell `bg-surface-main`. |
| Collapsed edge | Bet slip strip `bg-primary` + `hover:bg-primary-hover` (registration strip stays CTA green). |
| One-click fields | `SbScrollSelect` + promo input: **`text-md` + `text-nav-mid`**; caret/list row hover `bg-nav-mid` + white text; labels `sr-only`; promo placeholder *Promo code (if you have one)*. |
| Legal | Long reference-style sentence; **Terms and Conditions** + **Privacy Policy** as `text-nav-mid` links (`registration.legal*` keys in `en.json`). |
| REGISTER | Green `bg-accent-cta`, uppercase. |
| Bonus ribbon | **Solid** `bg-nav-toggle-bg` — **no** blue gradient. |
| Tests | Default One-click: update registration specs when changing tab default/order. |
| **i18n shared labels** | Generic shared UI labels (`Previous` / `Next`, etc.) must come from `common.normal.*` in `src/messages/en.json` — do not duplicate per section. |

**Out of scope** unless user sends new screenshot: bet slip band, favorite bet carousel, mobile app widget polish in same pass.

---

## Process reminders (user words)

1. **Screenshots user shares** = visual truth for that P8 task (beat live site + generic `desktop.png` when they conflict). **P7 complete** — UI still not close to reference; user will **screen-share one region at a time**; agent matches **image to code** without re-asking process.
2. **Do not** claim visual acceptance from `npm run check` or Playwright regression alone.
3. **One region per `go`** unless user says *poora sidebar ek saath* / whole column.
4. User may **revert files** — always read current components before assuming prior agent work remains.
5. **Two-message P8:** image = Turn A only; **`go`** = Turn B. See [`P8-CHAT-PROMPT.md`](P8-CHAT-PROMPT.md).
6. **Do not restore** user-removed bg/padding when matching an older full-column screenshot.

---

## Maintenance

- When user says **ACCEPTED** on a P8 intake, set `references/user-intake/manifest.json` status and add a one-line note here under **Accepted intakes** if the correction is durable.
- New inspected hex → `tokens.css` + this table + `@theme` — never one-off hex in TSX.

### Accepted intakes (user gate)

| ID | Region | Notes |
|----|--------|-------|
| — | — | User has not written **ACCEPTED** on latest bands yet; corrections above still apply as **implemented baseline**. |

---

## Resolved Layout, Scroll & Component Locks (2026-12-22 — Do Not Regress)

| Area | Locked Behavior / Fix | Files |
|------|-----------------------|-------|
| **Scroll flash & GPU backdrop** | `<body>` has `bg-page`; `SportbookShell` has static `fixed inset-0 -z-10 bg-page transform-gpu` behind a `bg-transparent` scroller; `main` owns scroll (`lg:inset-y-0 lg:right-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]`). Never move `bg-page` solely onto the scrolling layer. | `layout.tsx`, `sportbook-shell.tsx`, `betting-layout-classes.ts` |
| **Desktop gutters & `calc()`** | `--layout-page-gutter-desktop`, `--layout-column-gap-left`, and `--layout-column-gap-right` are all `var(--space-2)` (`8px`); `--layout-main-content-inset-left` & `--layout-main-content-inner-gutter-right` are `0rem`. `BettingPanel` uses `lg:right-[var(--layout-betting-panel-right)]` (`calc(var(--layout-page-gutter-desktop) + var(--layout-scrollbar-gutter))`). Always put spaces around `+`/`-` in CSS `calc()`. | `tokens.css`, `betting-panel.tsx` |
| **No header / no SkipLink / top sticky mask** | No placeholder `SiteChrome` header (`--site-header-actual-height: 0px`) and no `SkipLink`. `<main>` uses an `8px` sticky navy mask (`lg:sticky lg:top-0 lg:z-30 lg:h-2 lg:w-full lg:bg-page`) instead of `lg:pt-2`; `ChampionshipGroup` sticky header uses `lg:top-[var(--sticky-sidebar-top)]` + `will-change-transform` so scrolled rows never peek above `y = 0..8px`. | `sportbook-shell.tsx`, `betting-layout-classes.ts`, `championship-group.tsx`, `tokens.css` |
| **Bottom border-radius + sticky** | Never wrap `BettingDashboard` in `overflow-clip` or `overflow-hidden` (hurts scroll / breaks sticky). Keep `rounded-b-lg` on `[data-ui="match-feed"]` and `last:overflow-clip last:rounded-b-lg` on `ChampionshipGroup`. | `match-dashboard-shell.tsx`, `betting-dashboard.tsx`, `championship-group.tsx` |
| **Stacking & tooltips** | `BettingPanel` keeps `lg:z-30` so collapsed flyouts (`z-50`) stay above sticky championship headers (`z-20`). `SbTooltip` `side="auto"` + `collisionPadding` respect `[data-layout="site-chrome"]` sticky height. | `betting-panel.tsx`, `sb-tooltip.tsx` |
| **Bet slip spacing** | Never put `flex gap-2` on a container with closed `SmoothCollapse` children (adds phantom gaps); use `mt-2`/`pt-2` on inner wrappers. | `bet-slip-panel.tsx` |
| **Express panels & stepper** | `items-start`, `mt-2` + `gap-2` equal spacing, `2.75rem` date col with `border-r border-border-list pr-2`, `group/teams` + `group-hover/teams:underline`, `h-odds-cell min-w-[3.75rem]` interactive button wired to `useBetSlip()`, `SbTooltip` on odds/champ/market, `Delete` tooltip + `stroke={2.5}` on `IconX`. `SbCarouselStepper` (`onNav`): `h-4 w-4`, `stroke={2.5}`, `text-text-on-nav hover:text-text-on-nav/65`, no hover bg box, tight `current/total`. | `express-day-section.tsx`, `express-day-panel.tsx`, `sb-carousel-stepper.tsx` |
| **Iframe readiness & theming** | `Content-Security-Policy: frame-ancestors *`, `safeGetItem`/`safeSetItem`/`safeRemoveItem` instead of raw `window.localStorage`, `EmbedBridgeSync` `postMessage` bridge. Themes are set directly via `<html data-theme="...">` in `layout.tsx` (no `localStorage` theme override, no boot script, no `ThemeDotsSwitcher`). | `next.config.ts`, `safe-storage.ts`, `embed-bridge.ts`, `embed-bridge-sync.tsx`, `layout.tsx`, `primitives.css` |

---

## Mandatory Pre-Edit & Post-Edit Regression Guard (Every AI Agent Must Follow)

1. **Before editing:** Read the target file + its layout/token dependencies (`tokens.css`, `betting-layout-classes.ts`, `sportbook-shell.tsx`) and check whether the change touches scroll containers, `overflow-*`, `sticky`/`fixed`, `z-index`, `calc()`, or `localStorage`.
2. **Never break locked invariants:**
   - Do not add `overflow-hidden`/`overflow-clip` around multi-sticky feeds (`BettingDashboard`).
   - Do not reintroduce `lg:pt-2` on `<main>`, `SiteChrome` header, `SkipLink`, or `localStorage` theme overrides.
   - Do not write `calc(a+b)` without spaces in CSS or Tailwind arbitrary values — define a token in `tokens.css`.
   - Do not use `window.localStorage` directly — always use `@/lib/safe-storage`.
3. **After editing:** Run `npm run check:css-vars`, `npm run lint`, and `npm run typecheck` (all must exit `0` with zero new errors/warnings) before replying.