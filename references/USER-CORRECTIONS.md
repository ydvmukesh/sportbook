# Sportbook — user corrections (do not re-ask)

**Purpose:** Locked decisions and fixes from user screen-shares + inspected DevTools hex (Dec 2025–12). Agents must treat this as **correction authority** alongside intake PNGs. Update this file when the user approves a new correction.

**Workflow:** P8 image-to-code — [`AGENTS.md`](../AGENTS.md) + [`.cursor/rules/visual-refinement.mdc`](../.cursor/rules/visual-refinement.mdc). User shares screenshot → Turn A (measure + diff, **no code**) → user writes **`go`** → implement → re-measure. User should not have to repeat the rules below.

---

## Global stack and tokens

| Rule | Detail |
|------|--------|
| Styling | **Tailwind v4 utilities** in TSX only; semantic tokens in [`src/styles/tokens.css`](../src/styles/tokens.css) + `@theme` in [`globals.css`](../src/app/globals.css). **No** new BEM blocks in `globals.css`. |
| Token prefix | User **removed `--sb-`**. Use `--color-*`, `--layout-*`, utilities like `bg-nav-mid`, **not** `bg-sb-*` or raw hex in components. |
| Color authority | **User-inspected reference hex** in `tokens.css` (tag `INSPECTED`) **beats** generic palette ladder. **Screenshots beat live site** if they differ. |
| Two-layer theme | `reference-palette.css` archive only — do not hand-tune during P8 polish. |

### User-inspected hex map (keep in sync with `tokens.css`)

| Semantic use | Hex | Utility examples |
|--------------|-----|------------------|
| Page / gutter | `#1c4268` | `bg-page` |
| Nav mid / links / LIVE active tab | `#276aa5` | `bg-nav-mid`, `text-nav-mid` |
| Collapse block bg / sports idle tab / bonus ribbon | `#205583` | `bg-nav-toggle-bg`, `bg-sidebar-tab-sports-idle` |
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

### Typography map (`tokens.css` → utilities)

| Token / px | Tailwind | Typical use |
|------------|----------|-------------|
| 14px `--font-size-md` | `text-md` | Registration tabs, country/currency/dropdown rows |
| 12px `--font-size-sm` | `text-sm` | Compact labels, coupon tabs (verify CDP) |
| 11px `--font-size-xs` | `text-xs` | YOUR BETS, bonus ribbon, secondary chrome |
| 10px `--font-size-2xs` | `text-2xs` | Legal disclaimer |
| 16px `--font-size-lg` | `text-lg` | Body default (rare in compact rails) |

**P8 rule:** Turn A diff must map **color + font-size** per control before Turn B. User **INSPECTED** lines in chat = diff row 0.

---

## Left sidebar — structure and behavior

| Correction | Implementation |
|------------|----------------|
| Full column match | Intake under [`references/user-intake/`](user-intake/) — P8.3+; stabilize state (LIVE tab, ALL/stream counts, deck expanded, Top Games slide) **before** measure. |
| **Collapse** (left + right) | `bg-nav-toggle-bg`, `text-nav-toggle-text`, **hover** `bg-nav-toggle-hover` + **white** text; `rounded-lg`, `min-h-8`, `font-medium`. **Not** `bg-white/5`. |
| **Deck** rows | Reference blue stack; match cards use deck border/link/market tokens (`--color-deck-match-*`, `--color-market-toggle-*`). |
| **LIVE / SPORTS** tabs | Bottom tabs; LIVE active uses nav-mid; sports idle `#205583`; hover token `--color-sidebar-tab-hover`. |
| **Live header** | ALL + stream counts from [`sports-menu-live-meta.json`](../src/data/en/sports-menu-live-meta.json) per latest intake (e.g. P8.7: **1562 / 523**). |
| **Stream tooltip** | `SbTooltip` on stream control: `side="top"`, `align="start"`, `alignOffset={8}`; copy *Show only events with a live stream*; chrome from tooltip tokens (`#f3f8fc`, border `#c0d0de`, text `#276aa5`). Deck tooltips use same chrome (P8.4). |
| **Section bands** | **Top**, **Categories from A to Z**, **1xPlay** (and named `additionalSections`): band `bg-sidebar-menu-section-band`, label `text-sidebar-menu-section-label`. |
| **1xPlay + tail sections** | `sports-menu.json`: `play1x[]` + `additionalSections[]` (Alternative sports, Esports streams, Marble-Live, eSports Live, etc.). Icons from `public/assets/sidebar/play/` + tree icons. |
| **Sport row hover** | Main row + chevron: **`hover:bg-sidebar-row-active` (`#d4dee8`)** — not `sidebar-row-hover` alone for the main list feel user wanted. |
| **Expand chevrons** | Reference expand/collapse styling; mock children only when JSON provides them. |
| **Statistics / Results** | **Only** bottom bar [`sports-menu-bottom-actions.tsx`](../src/components/layout/sports-menu-bottom-actions.tsx) → `/en/statistic`, `/en/results`. **Do not** attach default Statistics/Results to every sport row chevron (`subLinks` only if set on node). |
| **Sublink styling** (when used) | Text `#276aa5`, bg `#d4dee8`, hover `#dee6ed`. |

---

## Right rail — registration (P8 Turn B — user `go`)

| Correction | Implementation |
|------------|----------------|
| Default tab | **`oneClick`** on load (not phone). |
| Tab order | **One-click** left, **By phone** right. |
| Card surface | **No** outer `bg-registration-panel` / wrapper padding on widget or flyout (user directive — **do not restore** from intake PNG). |
| Title | **REGISTRATION** — centered, navy, bold, uppercase (`text-nav-mid`, `text-md` or CDP). |
| Tab strip | Joined pill; **active** `bg-nav-mid` + `text-text-on-nav`; **inactive** `bg-sidebar-row-active` + `text-nav-mid`; **hover inactive** `hover:bg-nav-mid hover:text-text-on-nav`; inset shadow on inactive. |
| Bet slip (P8.8) | Segmented tabs; **no** gray outer shell; **YOUR BETS**; white inner card only; save/load when selections &gt; 0; Agra 1/3 on favorite widget. |
| One-click fields | `SbScrollSelect` + promo input: **`text-md` + `text-nav-mid`**; caret/list row hover `bg-nav-mid` + white text; labels `sr-only`; promo placeholder *Promo code (if you have one)*. |
| Legal | Long reference-style sentence; **Terms and Conditions** + **Privacy Policy** as `text-nav-mid` links (`registration.legal*` keys in `en.json`). |
| REGISTER | Green `bg-accent-cta`, uppercase. |
| Bonus ribbon | **Solid** `bg-nav-toggle-bg` — **no** blue gradient. |
| Tests | Default One-click: update registration specs when changing tab default/order. |

**Out of scope** unless user sends new screenshot: bet slip band, favorite bet carousel, mobile app widget polish in same pass.

---

## Process reminders (user words)

1. **P7 complete** — UI still not close to reference; user will **screen-share one region at a time**; agent matches **image to code** without re-asking process.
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