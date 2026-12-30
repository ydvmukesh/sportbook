# Step 06C.2 — Accessibility, UX and Component Behaviour Audit

**Report date:** 2026-12-20 (06C.2); **06C.2A revalidation:** 2026-12-21  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `9a01362464f4eef7269f153aaa80121c1fe49f82` (`left side change`, 2026-12-20)  
**Branch:** `main` (clean vs `origin/main` at audit time; **untracked** `docs/audit/evidence/06c2/`)  
**Audience:** engineering leads and specialists (frontend, UX, QA)  
**Reference:** WCAG 2.2 Level AA used as **evaluation reference only** — no compliance or certification claimed  
**Stage:** audit deliverable only — **no application changes**

Continues from [`06c1-seo-internationalization.md`](06c1-seo-internationalization.md), [`06b-security-production-readiness.md`](06b-security-production-readiness.md), [`04b-browser-verification.md`](04b-browser-verification.md), [`03-design-system.md`](03-design-system.md), and [`04a-layout-architecture.md`](04a-layout-architecture.md). Architecture, layout geometry, SEO metadata, security, performance, and data-layer audits are **reused, not repeated**.

---

## 1. Executive summary

Sportbook’s mock betting UI has a **solid primitive layer**: native buttons and links in shared components, catalog-driven `aria-label`s on most icon controls, skip link + `main#main-content`, registration tab panels, Radix tooltips/scroll areas, and several overlays with intentional dialog semantics. For a reference visual clone with mock backend, many gaps are **acceptable or deferred**.

The **highest-impact accessibility risks** confirmed in this pass are:

1. **Hidden but focusable controls** — championship market-header chevrons live under `aria-hidden="true"` yet remain in the tab order; **49** visible-layout focusables were inside `aria-hidden` ancestors on the home route @ 1920×1080.
2. **`SmoothCollapse`** — closed panels set `aria-hidden` + `pointer-events: none` but **do not remove descendants from focus**; programmatic focus reached stake/slip controls inside a closed collapse.
3. **`SbScrollSelect`** — no document-level **Escape** handler (Country dropdown stayed open after two Escape presses); duplicate combobox/caret pairing in the accessibility tree.
4. **Colour contrast** on locked reference greens and muted blues — measured **2.68:1** for white on `#7eac2f` (REGISTER / BET LIVE) and **2.2–2.57:1** for muted legal/count text on panel backgrounds (reference palette; **do not change colors** without product approval).
5. **Clear bet slip modal** — initial focus on confirm and Escape dismissal work, but **no focus trap**; background controls (e.g. Collapse block) remained focusable while open.
6. **Hero carousel** — **8 s** autoplay with reduced-motion skip only; **no pause control**; dot controls ≈ **6×6 px** hit targets.

**Step 04B odds-change two-Escape behaviour was not reproduced** in this pass: a single Escape closed the Draw market dropdown and cleared `aria-expanded`. Likely causes for the earlier observation are documented under **A11Y-018** (tooltip focus vs dropdown state).

**Screen reader testing was not performed.** All “accessibility tree” notes come from browser snapshots / CDP / DOM inspection only.

---

## 2. Git baseline and scope

| Item | Value |
|------|--------|
| **HEAD** | `9a01362464f4eef7269f153aaa80121c1fe49f82` |
| **Parent (audit docs)** | `fe20433` — includes `docs/audit/06b-*.md`, `06c1-*.md`, sidebar styling |
| **Working tree @ 06C.2 (2026-12-20)** | Untracked: `docs/audit/evidence/06c2/*` only |
| **Working tree @ 06C.2A (2026-12-21)** | **Modified:** `match-dashboard-shell.tsx`, `match-dashboard-toolbar.tsx`, `references/user-intake/manifest.json`; **untracked:** `docs/audit/06c2-accessibility-ux.md`, `docs/audit/evidence/06c2/*`, P8.37 intake JPGs |
| **Scope** | Mock frontend; registration, wagering, and saved coupon are intentional mocks |
| **Out of scope** | Formal WCAG certification, screen-reader certification, full 04B viewport matrix replay, Playwright install, production `npm run build` |

**Server baseline (06C.2 — 2026-12-20):**

| URL | Role | Evidence |
|-----|------|----------|
| `http://127.0.0.1:3001/` | Dev (`Cache-Control: no-store`) | Primary 06C.2 session |
| `http://127.0.0.1:3000/` | Stale production (`x-nextjs-cache: HIT`) | Not used in 06C.2 |

**Server baseline (06C.2A — 2026-12-21):**

| URL | Role | Evidence |
|-----|------|----------|
| `http://127.0.0.1:3001/` | **Not listening** (connection refused) | — |
| `http://127.0.0.1:3000/` | **Active `npm run dev`** (`Cache-Control: no-store`, no `x-nextjs-cache: HIT`) | All 06C.2A CDP checks |

Concurrent development: runtime in **06C.2A** reflects the working tree at `9a01362` plus local modifications listed above (audit-only; no source edits by this step).

---

## 3. Component accessibility matrix

Legend: **SUITABLE** | **PARTIAL** | **RISK** | **BLOCKED** (mock) | **N/A**

| Component | Semantics / names | Keyboard | Focus visible | States | Verdict | Primary refs |
|-----------|-------------------|----------|---------------|--------|---------|--------------|
| **SbButton** | Native `<button>` / `<a>`; `type="button"` default; `aria-busy` when loading | Click + focus | `focus-visible:outline-accent-cta` | disabled + loading block interaction | **SUITABLE** (loading label — **UX-003**) | `sb-button.tsx` 14–167 |
| **SbScrollArea** | Radix root; optional `aria-label` on root | Viewport scrollable; thumb not keyboard-first | Scrollbar thumb hover | N/A | **PARTIAL** — most instances omit `aria-label` | `sb-scroll-area.tsx` 48–68 |
| **SbScrollSelect** | `role="combobox"` + `listbox`/`option`; caret `button` | Enter/Space/ArrowDown open; **no Escape** | `outline-accent-cta` on options | Open closes on outside click; search focuses when `searchable` | **RISK** | `sb-scroll-select.tsx` 69–469 |
| **SbSegmentedTabs** | `tablist` / `tab` / `aria-selected` | Click only; **no arrow roving** | `outline-accent-cta` | Selected visual + `aria-selected` | **PARTIAL** | `sb-segmented-tabs.tsx` 104–172 |
| **SbTooltip** | Radix; trigger `asChild` | Focus/hover open | Content not focus-trapped | `disableTooltip` escape hatch | **SUITABLE** | `sb-tooltip.tsx` 92–121 |
| **SbCalendar** | `react-day-picker` buttons with month/day names | Arrow nav via library | `outline-nav-mid` on day buttons | Disabled past days | **SUITABLE** (mounted in time filter only) | `sb-calendar.tsx` 29–87 |
| **SbLoadingDots** | `role="status"` unless `ariaHidden` | N/A | N/A | Used inside `aria-busy` buttons | **SUITABLE** | `sb-loading-dots.tsx` 19–30 |
| **SmoothCollapse** | `aria-hidden` when closed | **Descendants still tabbable** | Inherited from children | `pointer-events-none` when closed | **RISK** | `smooth-collapse.tsx` 17–35 |
| **SbPopoverCard** | `role="dialog"` + `aria-labelledby`; Escape → `onClose` | Escape only | Child controls | No `aria-modal` / trap | **PARTIAL** | `sb-popover-card.tsx` 64–123 |
| **SbCheckbox** | Native `checkbox` sr-only + visible label | Space toggles | Label target | Custom visual check | **SUITABLE** | `sb-checkbox.tsx` 16–39 |
| **ClearBetSlipDialog** | `role="dialog"` `aria-modal` labeled/described | Escape closes; focus → confirm | Buttons use SbButton outline | Overlay buttons dismiss | **PARTIAL** — no trap | `clear-bet-slip-dialog.tsx` 37–132 |
| **Mobile Sheet** | `role="dialog"` `aria-modal` | Tab wrap + Escape | Close button focused on open | Focus restore on unmount | **SUITABLE** | `mobile-sheet.tsx` 16–100 |
| **HeroCarousel** | `section` + `aria-label`; prev/next; dots as `tab` | Buttons operable | Nav outline | Autoplay 8s; reduced motion skips timer | **PARTIAL** — no pause, tiny dots | `hero-carousel.tsx` 26–89 |
| **LeftSidebarCollapse** | `button`; `aria-expanded`; `aria-label` | Click | `outline-text-on-nav` | **blur() on click** | **PARTIAL** | `left-sidebar-collapse-button.tsx` 52–65 |
| **OddsCell** | `button`; `aria-pressed`; `aria-label` | Click | `outline-accent-cta` | Trend via **color + triangle** (triangle `aria-hidden`) | **PARTIAL** | `odds-cell.tsx` 41–88 |
| **Skeletons** | `role="status"` `aria-busy` | N/A | N/A | `motion-reduce:animate-none` | **SUITABLE** (routes rarely show — LAY-013) | `left-sidebar-skeleton.tsx` 15–21 |

---

## 4. Semantic HTML assessment

Reuses **SEO-003**, **SEO-004**, **SEO-008**, **SEO-009** from [`06c1-seo-internationalization.md`](06c1-seo-internationalization.md).

| Check | Observation | Status |
|-------|-------------|--------|
| **Landmarks** | One `main#main-content` (`tabIndex={-1}`); left/right `aside`; mobile icon rail `nav`; site `header` inside chrome; **13** `header` nodes in tree (nested section headers) | **PARTIAL** — no single `banner` landmark contract |
| **Home h1** | **No `h1` on `/`** (hero uses `h2` / sr-only) — **SEO-003** | **CONFIRMED outline gap** |
| **Live h1** | `LiveMatchDetailView` exposes `h1` | **SUITABLE** on `/en/live/[matchId]` |
| **Skip link** | `SkipLink` → `#main-content`; off-screen until focused | **SUITABLE** structure; focus reveal **UNVERIFIED** in CDP (see **A11Y-019**) |
| **Lists** | Sports tree, deck sections, championship events use `ul`/`li` where expected | **SUITABLE** |
| **Nested interactives** | Deck/championship cards use **overlay `Link` + `pointer-events-auto` buttons** (not invalid nesting) | **SUITABLE pattern** |
| **Mock links** | `preventDefault` anchors — **SEO-008** | **INTENTIONAL MOCK** |
| **Images @ 1920** | 31 `img`; **31** `alt=""`; **0** missing `alt` | See § image table |
| **`lang`** | `html lang="en"` | **SUITABLE** |

### Image `alt=""` classification (runtime + source)

| Class | Count / examples | Recommendation |
|-------|------------------|----------------|
| **Decorative (authorized)** | Play sport SVGs inside named buttons; flags in combobox rows with text; icons with sibling labels | Keep empty `alt` + `aria-hidden` |
| **Decorative + redundant** | `TeamFlagIcon` — parent `role="img"` + `aria-label` | **SUITABLE** (`team-flag-icon.tsx` 11–19) |
| **Informative (conditional)** | Hero WEBP — paired **sr-only** title/subtitle (`hero-banner.tsx` 31–41) | **SUITABLE** for clone; revisit if hero becomes primary marketing |
| **Informative (gap)** | Express leg crests — team name in adjacent text only (`express-day-panel.tsx` 90–107) | **SEO-009 / A11Y-020** — optional `alt` or explicit `role="presentation"` |
| **Functional** | QR block — parent `button` has `aria-label` (`mobile-app-widget.tsx` 95–113) | **SUITABLE** |

---

## 5. Keyboard navigation

### Tab order (desktop @ 1920×1080)

CDP enumeration found **386** visible, layout-sized focusables; **49** additional nodes inside `aria-hidden="true"` ancestors still matched the focusable selector (market-header chevrons, closed `SmoothCollapse` slip controls).

Observed tab sequence start: Skip link → Collapse block → deck/sidebar tree → site header chrome → hero controls → match feed → betting-panel registration/bet slip (see browser log `snapshot-2026-12-20T13-26-05`).

| Check | Result |
|-------|--------|
| Tab reaches primary actions | **PASS** for sampled regions |
| Focus visible on sidebar deck button | **06C.2A:** programmatic focus on Collapse block → computed `outlineWidth` **2.4px** / `outlineColor` **rgb(161,188,212)** but `:focus` / `:focus-visible` **false** in CDP; screenshot shows **no visible ring** — **INSUFFICIENT EVIDENCE** in Electron (**A11Y-019**) |
| Skip link on-screen reveal | **06C.2A:** `activeElement` = skip link after `focus()` / Tab, but `getBoundingClientRect().left` **−9999**, computed `left` **−9999.01px**; `:focus` false in CDP — reveal **not confirmed** in this surface (**A11Y-019**) |
| Focus moves into `aria-hidden` headers | **CONFIRMED** — Draw chevron received focus @ 17×13 px |
| Collapse blur after click | **CONFIRMED** — `event.currentTarget.blur()` (left/right) |
| Arrow keys in tablists | **Not implemented** (`SbSegmentedTabs`, hero dots) |
| Enter/Space on odds | Adds to slip; `aria-pressed` updates |

### Widget-specific notes

- **Time filter** (`left-sidebar-sports-menu-header.tsx` 228–236): Escape closes **calendar field first**, then menu — aligned with 04B narrative.
- **SbScrollSelect**: no Escape handler in source (`sb-scroll-select.tsx` 252–266 listeners only `mousedown`).
- **Championship dropdown** (`championship-group.tsx` 157–160): Escape clears `openDropdown`.

---

## 6. Dialog and overlay behavior

| Surface | Open focus | Escape | Outside click | Focus restore | Modal / trap | Scroll lock | Verified |
|---------|------------|--------|---------------|---------------|--------------|-------------|----------|
| **Clear bet slip** | Confirm button | Closes; selections kept | Overlay buttons | **Not implemented** | `aria-modal` yes; **trap no** | `body` overflow visible | **Yes** |
| **Registration / bet slip sheet** (`BottomSheet`) | **Close** button on open @ **390×844** | **Escape closes** | Overlay | Focus → **`body`** (not Registration trigger) | Tab cycle inside sheet | N/A | **06C.2A verified** (see §17) |
| **SbPopoverCard** (stake settings) | Not auto-focused | **Escape closes**; focus → **Settings** trigger | N/A | Returns to Settings button | No `aria-modal` | N/A | **06C.2A verified** |
| **Odds-change (champ header)** | Stays on chevron | **Single Escape closes** | mousedown | N/A | `listbox` portal | Closes on scroll | **Yes** |
| **Time filter menu** | Trigger | Staged Escape (calendar → menu) | pointerdown | N/A | `role="menu"` portal | N/A | **Partial** — calendar opened @ 252×251, not clipped |
| **SbScrollSelect (Country)** | Search input when searchable | **No effect (2×)** | mousedown | N/A | Combobox | N/A | **Yes** |
| **Radix tooltip** | N/A | Dismiss on blur/Esc (Radix) | N/A | N/A | Non-modal | N/A | **06C.2A:** hover-only path not exercised; focus **300 ms** sample **no** visible tooltip node — **INSUFFICIENT EVIDENCE** |
| **Collapsed betting-panel flyouts** | Hover/focus-within popovers | N/A | N/A | N/A | Not dialogs | N/A | Source: hover-primary (**UX-004**) |
| **Markets drawer** | N/A | **Escape does not collapse** (`aria-expanded` stays **true** after Escape @ 1920) | Toggle on row | N/A | Inline expansion, not modal | N/A | **06C.2A runtime confirms** source note |

### A11Y-018 — 04B “two Escape” on odds-change

| Step | 04B report | This pass |
|------|------------|-----------|
| Open Draw dropdown | `aria-expanded=true` | `aria-expanded=true`, listbox visible |
| First Escape | **`aria-expanded` stayed true** | **`aria-expanded=false`**, listbox removed, tooltip cleared |
| Second Escape | Closed | N/A |

**Likely explanations (ranked):** (1) **Radix tooltip** on header cell still open while dropdown handler ran on an older build; (2) focus remained on trigger with tooltip consuming first Escape; (3) test targeted a different column/build. **Not reproduced** on `9a01362` @ 3001.

---

## 7. Sidebar and navigation UX

Reuses **LAY-006** (lg auto-collapse `use-lg-auto-collapse.ts`), **P3.2** hover-peek + **focus-within** (`left-sidebar-shell.tsx` 23–57), **LAY-012** nested bet-slip scroll.

| Topic | Behaviour | A11y / UX note |
|-------|-----------|----------------|
| **Expanded sidebar** | `aside` `aria-label`; collapse `aria-expanded={!collapsed}` | **SUITABLE** |
| **Collapsed @ lg** | 32px rail + hover/focus 254px overlay | Keyboard: **focus-within** exposes panel — **SUITABLE**; mouse-only peek without focus — expected |
| **Deck accordions** | Title row `aria-expanded` + separate Maximize toggle (`LeftSidebarDeckSection`) | Two controls per row — **UX-001** clarity |
| **LIVE / SPORTS** | `SbSegmentedTabs` | **UX-002** — selected state not exposed beyond `aria-selected` on tabs |
| **LIVE sub-filters** | All vs stream buttons; **no `aria-pressed`** (`left-sidebar-live-menu-header.tsx` 48–80) | **A11Y-021** |
| **Sports time filter** | Submenus open on **mouseEnter** (`onMouseEnter` → `setActiveGroupId`) | **UX-005** keyboard/touch gap |
| **Sports tree** | Expand chevron `aria-expanded`/`aria-controls`; row select separate button | **SUITABLE** |
| **Right rail collapsed** | Vertical strips; slip/my bets secondary strip **hover/focus-within only** (`betting-panel-collapsed-edge.tsx` 118–136) | **UX-004** touch alternative = expand rail |
| **Mobile icon rail** | `nav` + `aria-current` on sport | **SUITABLE** |
| **Mobile edge rail** | Registration button lacks dedicated `aria-label` (visible text only) | **PARTIAL** — slip has `aria-label` |
| **STATISTICS / Results** | Bottom bar only (USER-CORRECTIONS) | Not re-tested |

---

## 8. Form accessibility

| Area | Finding | Class |
|------|---------|-------|
| **Registration tabs** | `tablist` / `tabpanel` wired with `aria-labelledby` | **SUITABLE** |
| **One-click** | Country/currency `SbScrollSelect`; promo `label` + `sr-only` + `htmlFor` | **SUITABLE** |
| **Phone** | `tel` + `autoComplete="tel"`; sr labels on confirm; country button **`aria-haspopup="listbox"`** without list (mock) | **INTENTIONAL MOCK** / **A11Y-022** |
| **Required** | `required` on phone field only | Mock — no server validation |
| **Submit** | `preventDefault` → `role="status"` success | **INTENTIONAL MOCK** |
| **Errors** | No `aria-invalid` / `aria-describedby` error pattern | Deferred until real validation |
| **Bet slip stake** | `spinbutton` with `aria-label`; stepper buttons named | **SUITABLE** |
| **Placeholders** | Used as visible hints; registration promo has sr-only label | **PARTIAL** — search toolbar placeholder-only labeling |

---

## 9. Colour contrast results

Measurements: **computed** foreground + effective solid background (alpha-blended stack), WCAG 2.2 contrast formula, **normal text** threshold **4.5:1** unless noted. **Reference colors are locked** — findings inform backlog only.

| Sample | Foreground | Background | Ratio | 4.5:1 | Notes |
|--------|------------|------------|-------|-------|-------|
| Skip link text | `#1d4268` | `#ffffff` | **10.34** | Pass | |
| Header brand | `#ffffff` | `#1c4268` | **10.35** | Pass | |
| Selected tab (LIVE) | `#ffffff` | `#276aa5` | **5.69** | Pass | |
| Inactive SPORTS tab | `#a1bcd4` | `#205583` | **3.96** | **Fail** | `nav-toggle-text` |
| Sidebar row label | `#1d4268` | `#ffffff` | **10.34** | Pass | post-`9a01362` tree |
| Muted count (498) | `#7599b8` | `#d4dee8` | **2.20** | **Fail** | `text-text-muted` |
| Odds value default | `#224f7c` | `#e9eef2` | **6.22–7.26** | Pass | |
| Odds trend **up** | `#7eac2f` | `#e9eef2` | **2.30** | **Fail** | Not sole indicator (triangle) |
| Odds trend **down** | `#ff575a` | `#e9eef2` | **2.66** | **Fail** | Triangle present |
| REGISTER / BET LIVE | `#ffffff` | `#7eac2f` | **2.68** | **Fail** | Locked CTA green |
| Legal copy | `#7599b8` | `#e9eef2` | **2.57** | **Fail** | `registration-legal` |
| Legal link | `#3da5ff` | `#e9eef2` | **2.24** | **Fail** | |
| Search placeholder | `#a1bcd4` | `#205583` | **3.96** | **Fail** | Placeholder exempt under strict WCAG for **input** if label exists — toolbar search **labelled** via snapshot |
| Disabled Save | `#7599b8` @ 0.6 opacity | `#e9eef2` | **2.57** | N/A disabled | Reported; exempt as inactive control |
| Body on page bg | `#1d4268` on `#1c4268` | **1.0** | N/A | Incidental full-page fill |

**Gradients / hero / game tiles:** not reliably measured — **UNVERIFIED** (DS-005).

**Information by color alone:** odds trends (**A11Y-023**), live badges, selected sport rail accent — partial non-color cues exist (weight, position, triangles).

---

## 10. Responsive and touch behaviour

| Viewport | Method | Result |
|----------|--------|--------|
| **1920×1080** | CDP + browser automation (06C.2 + overlays in 06C.2A) | Primary evidence |
| **768×1024** | **06C.2A** CDP `Emulation.setDeviceMetricsOverride` | Collapse control **176×32**; `scrollWidth` **753** = `clientWidth` — **no horizontal overflow**; desktop right rail absent (tablet interim) |
| **390×844** DPR 2 | **06C.2A** emulation + UI | Icon rail Live control **47×36**; `scrollWidth` **390**; mobile registration sheet verified (§17) |
| **360×800** | **06C.2A** emulation | Registration edge control **35×112**; **no horizontal overflow** |
| **200% zoom** | **06C.2A** — `Page.setPageScaleFactor` **unavailable** in Cursor CDP; **proxy:** **960×540** CSS px (half of 1920 width) | **No horizontal overflow** (`scrollWidth` **945** @ measured pass) — not full OS-level zoom |
| **320 CSS px reflow** | **06C.2A** emulation **320×800** | **No horizontal overflow** (`scrollWidth` **320**) |
| **Touch targets** | CDP geometry @ 1920 | Many **< 24×24**: hero dots **6×6**; champ chevrons **~17×13**; row action icons **14×14**; carousel nav **22×22** |
| **Horizontal scroll** | Not observed on home @ 1920 | **PASS** sampled |
| **Hover-only** | Betting-panel collapsed popovers; time-filter submenus | **UX-004**, **UX-005** |

Tablet registration: `MobileHeaderActions` uses `BottomSheet` @ `md` — structure per **§6** (not re-captured).

---

## 11. Motion and dynamic content

| Feature | Behaviour | WCAG note |
|---------|-----------|-----------|
| **Hero autoplay** | `setInterval` **8000 ms** (`hero-carousel.tsx` 30–32) | **2.2.2 Pause** — no pause control (**A11Y-024**) |
| **Reduced motion** | Interval **not started** when `prefers-reduced-motion: reduce` | **SUITABLE** |
| **Global CSS** | `animation-duration: 0.01ms !important` etc. (`globals.css` 308–317) | **SUITABLE** |
| **SmoothCollapse** | 300 ms grid transition | Respects global reduce |
| **SbPopoverCard** | enter/exit animations; `motion-reduce: 1ms` | **SUITABLE** |
| **Skeletons** | `animate-pulse` + `motion-reduce:animate-none` | **SUITABLE** |
| **Loading** | `SbLoadingDots` / `aria-busy` | No live region on coupon add — acceptable for mock |
| **Carousel index** | Observed `0 → 1 → 2 → 0` over ~12 s wall time | Confirms autoplay with `reduced: false` |

---

## 12. Browser verification results

| Field | 06C.2 (2026-12-20) | 06C.2A (2026-12-21) |
|-------|-------------------|---------------------|
| **URL** | `http://127.0.0.1:3001/` | `http://127.0.0.1:3000/` (3001 down; dev `no-store`) |
| **Browser** | Cursor 3.34.14 / Chrome 150 | Cursor **3.35.11** / Chrome **150.0.7871.250** / Electron 43.8.9 |
| **Viewport** | **1920×1080**, DPR **≈1** | **1920×1080** + emulated **768 / 390 / 360 / 960 / 320** |
| **Git** | `9a01362464f4eef7269f153aaa80121c1fe49f82` | Same HEAD + dirty tree (§2) |
| **Preconditions** | Default mock data; Next.js dev overlay | Same |
| **Methods** | CDP, snapshots, keys/clicks | CDP emulation, snapshots, keys/clicks |
| **axe / Playwright a11y** | **Not run** | **Not run** |
| **Screen reader** | **Not used** | **Not used** |

**Executed scenarios**

1. Open home, landmark counts, image `alt` inventory.  
2. Draw market dropdown → **Escape once** → closed.  
3. Sports tab → **Filter by time** → **For the period** → **from** field → calendar mount (size/clip).  
4. **Country** combobox open → **Escape ×2** → stayed open.  
5. Add selection → **Clear bet slip** → dialog focus/overlay/Escape.  
6. Contrast sampling via computed styles.  
7. `SmoothCollapse` / `aria-hidden` focus probe.  
8. Hero `data-carousel-index` polling (autoplay).

### 06C.2A scenarios (2026-12-21 — gap revalidation only)

9. Skip-link focus geometry + Collapse-block outline sample (**A11Y-019**).  
10. Viewport emulation **768×1024**, **390×844**, **360×800** — overflow + touch-size samples.  
11. Reflow proxies: **960×540** (200% zoom substitute), **320×800** width.  
12. Mobile **Registration** sheet — open / initial focus / Escape.  
13. Bet-slip **Settings** `SbPopoverCard` — Escape + focus return.  
14. **Show all markets** inline drawer — Escape does not collapse.  
15. Radix tooltip — single focus/hover sample (**inconclusive**).  
16. **A11Y-018** — not re-run (closed in 06C.2).

---

## 13. Consolidated findings

### Accessibility

| ID | Classification | Summary |
|----|----------------|---------|
| **A11Y-001** | **CONFIRMED ACCESSIBILITY FAILURE** | Market header `aria-hidden="true"` but focusable children |
| **A11Y-002** | **CONFIRMED ACCESSIBILITY FAILURE** | `SmoothCollapse` leaves focusables in hidden panels |
| **A11Y-003** | **CONFIRMED ACCESSIBILITY FAILURE** | `SbScrollSelect` missing Escape dismissal |
| **A11Y-004** | **CONFIRMED ACCESSIBILITY FAILURE** | Clear slip dialog — background focusable, no trap |
| **A11Y-005** | **CONFIRMED ACCESSIBILITY FAILURE** | Home route missing `h1` (see SEO-003) |
| **A11Y-006** | **CONFIRMED ACCESSIBILITY FAILURE** | CTA green vs white text below 4.5:1 (reference lock) |
| **A11Y-007** | **CONFIRMED ACCESSIBILITY FAILURE** | Muted legal/sidebar text below 4.5:1 |
| **A11Y-008** | **UX INCONSISTENCY** | Segmented tabs lack arrow-key pattern |
| **A11Y-009** | **POTENTIAL RISK** | Hero autoplay without pause; 6px dots |
| **A11Y-010** | **POTENTIAL RISK** | Small icon-only targets (14–22 px) in match rows / hero |
| **A11Y-011** | **POTENTIAL RISK** | Odds trend colors fail contrast; non-color cue partial |
| **A11Y-012** | **POTENTIAL RISK** | Collapse controls call `blur()` after activate |
| **A11Y-013** | **POTENTIAL RISK** | `SbScrollArea` often without accessible name |
| **A11Y-014** | **INTENTIONAL MOCK BEHAVIOUR** | Phone country `listbox` not implemented |
| **A11Y-015** | **UX INCONSISTENCY** | Hardcoded English loading label (`SbButton`) |
| **A11Y-016** | **UX INCONSISTENCY** | `Express day` hardcoded `aria-label` English |
| **A11Y-017** | **SUITABLE IMPLEMENTATION** | Team crest `role="img"` pattern |
| **A11Y-018** | **INSUFFICIENT EVIDENCE** | 04B two-Escape odds-change not reproduced |
| **A11Y-019** | **INSUFFICIENT EVIDENCE** | Skip-link remains at **left −9999px** when focused in Cursor CDP; Collapse outline computed but not visible in capture — real Chrome not tested |
| **A11Y-020** | **CONDITIONAL** | Express crest `alt=""` — decorative if names adjacent |
| **A11Y-021** | **UX INCONSISTENCY** | LIVE All/stream lack pressed/current semantics |
| **A11Y-022** | **POTENTIAL RISK** | Mock country button implies popup |
| **A11Y-023** | **POTENTIAL RISK** | Trend state relies partly on hue |
| **A11Y-024** | **POTENTIAL RISK** | Carousel autoplay / pause |

### UX

| ID | Classification | Summary |
|----|----------------|---------|
| **UX-001** | **UX INCONSISTENCY** | Duplicate expand controls on deck rows |
| **UX-002** | **UX INCONSISTENCY** | LIVE/SPORTS vs registration tabs behave similarly but live subfilters differ |
| **UX-003** | **UX INCONSISTENCY** | Loading text not from `common.normal.loading` |
| **UX-004** | **UX INCONSISTENCY** | Collapsed betting-panel actions lean on hover |
| **UX-005** | **UX INCONSISTENCY** | Time filter submenus mouse-enter only |
| **UX-006** | **CONFIRMED FUNCTIONAL DEFECT** | When slip has selections, empty-state copy can still appear in band text (observed mixed DOM text) |
| **UX-007** | **SUITABLE IMPLEMENTATION** | Mock registration success `role="status"` |
| **UX-008** | **INTENTIONAL MOCK BEHAVIOUR** | Submit/register does not persist |

---

### Detail records (selected high priority)

#### A11Y-001 — Hidden market header remains focusable

| Field | Value |
|-------|--------|
| **Component** | `ChampionshipGroup` market header |
| **File/lines** | [`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) 252–255, 75–98 |
| **Observed** | Wrapper `aria-hidden="true"` + `hidden lg:flex`; Draw button still in tab order @ 17×13 px |
| **Expected** | Hidden subtree not focusable, or no `aria-hidden` on interactive subtree |
| **WCAG** | 4.1.2 Name, Role, Value; 2.1.1 Keyboard |
| **Evidence** | CDP: focus on Draw inside `data-ui="match-champ-markets-head"`; 49 `aria-hidden` focusables |
| **Repro** | `/` @ 1920 → Tab to championship headers → activate Draw |
| **Viewport** | Desktop lg+ |
| **Impact** | SR users may hear controls that are “hidden”; confusing focus path |
| **Action** | Remove `aria-hidden` from header grid **or** `tabIndex={-1}` / `inert` when hidden **or** match visible header only (`EventMarketsRow` pattern without hidden wrapper) |
| **Owner** | Frontend |
| **Priority** | **P1** — keyboard/SR |
| **Acceptance** | Zero focusables under `aria-hidden` match headers; re-test tab order |
| **Regression** | Desktop extended markets layout |

#### A11Y-002 — SmoothCollapse focus leak

| Field | Value |
|-------|--------|
| **Component** | `SmoothCollapse` consumers (`bet-slip-panel.tsx` 299+, 553+, 573+) |
| **File/lines** | [`smooth-collapse.tsx`](../../src/components/ui/smooth-collapse.tsx) 24–30 |
| **Observed** | Closed panel: `aria-hidden`, `pointer-events: none`, height 0; `Single bet` combobox still focusable programmatically |
| **Expected** | Closed panels not in sequential focus |
| **WCAG** | 2.4.3 Focus Order; 4.1.2 |
| **Evidence** | CDP `closedSlipFocus.focused: true`; 17 controls in closed slip collapse |
| **Repro** | Empty slip UI → `element.focus()` inside closed collapse |
| **Viewport** | Desktop right rail |
| **Action** | `inert` when closed, or `tabIndex={-1}` on container + restore, or unmount children |
| **Owner** | Frontend |
| **Priority** | **P1** |
| **Acceptance** | No focusable descendants when `open={false}` |

#### A11Y-003 — SbScrollSelect Escape

| Field | Value |
|-------|--------|
| **Component** | `SbScrollSelect` |
| **File/lines** | [`sb-scroll-select.tsx`](../../src/components/ui/sb-scroll-select.tsx) 252–266 (no key listener) |
| **Observed** | Country open → Escape ×2 → panel still open |
| **Expected** | Escape closes list, returns focus to trigger |
| **WCAG** | 2.1.1 Keyboard |
| **Evidence** | Browser session 2026-12-20 |
| **Repro** | Registration Country → open → Escape |
| **Action** | Add `keydown` Escape → `close()` + focus trigger |
| **Owner** | Frontend |
| **Priority** | **P1** |
| **Acceptance** | Escape closes; focus restored |

#### A11Y-004 — Clear slip modal focus containment

| Field | Value |
|-------|--------|
| **Component** | `ClearBetSlipDialog` |
| **File/lines** | [`clear-bet-slip-dialog.tsx`](../../src/components/bet-slip/clear-bet-slip-dialog.tsx) 51–62, 67–130 |
| **Observed** | Focus moved to Collapse block while dialog open; no `inert` on background |
| **Expected** | Focus trapped until dismiss |
| **WCAG** | 2.4.3; 2.4.11 Focus Not Obscured (AA) |
| **Evidence** | CDP `backgroundFocusableWhileOpen: true`; screenshot `clear-slip-overlay-crop.png` |
| **Repro** | Add bet → Clear → Tab or programmatic focus sidebar |
| **Action** | Focus trap + optional `inert` on `#main-content` / sidebars |
| **Owner** | Frontend |
| **Priority** | **P2** |
| **Acceptance** | Tab cycles dialog only; background not focusable |

#### A11Y-006 / A11Y-007 — Reference palette contrast

| Field | Value |
|-------|--------|
| **Component** | Design tokens / utilities |
| **Files** | [`primitives.css`](../../src/styles/primitives.css) 37–40, 47; components using `bg-accent-cta`, `text-text-muted`, `text-registration-legal` |
| **Observed** | Ratios **2.68**, **2.57**, **2.20** (see §9) |
| **Expected** | 4.5:1 for normal text (if claiming AA) |
| **WCAG** | 1.4.3 Contrast (Minimum) |
| **Evidence** | CDP computed samples |
| **Action** | **Deferred** until product approves non-reference adjustment (border, weight, separate token) |
| **Owner** | Design + frontend |
| **Priority** | **P2** (clone lock) |
| **Acceptance** | Documented exception **or** measured pass after approved token change |

#### UX-006 — Bet slip empty copy with selection present

| Field | Value |
|-------|--------|
| **Component** | `BetSlipPanel` / `SmoothCollapse` stacking |
| **File/lines** | [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) 553–573 |
| **Observed** | With selection in list, band `innerText` still contained “Your bet slip is empty…” |
| **Expected** | Empty message only when `selections.length === 0` |
| **Evidence** | CDP text slice after adding W1 |
| **Action** | Align empty-state `open` condition with rendered selections |
| **Owner** | Frontend |
| **Priority** | **P2** — cognitive/screen reader clutter |
| **Acceptance** | Empty string absent whenever `renderedSelections.length > 0` |

---

## 14. Existing implementations to preserve

- **Skip link + focusable main** — [`skip-link.tsx`](../../src/components/a11y/skip-link.tsx), [`sportbook-shell.tsx`](../../src/components/layout/sportbook-shell.tsx) 82–86  
- **SbButton** semantics, `noopener` on `_blank`, loading `aria-busy`  
- **Odds cells** — descriptive `aria-label`, `aria-pressed`, tooltip with outcome name  
- **Mobile `BottomSheet`** — focus on open, Tab wrap, focus restore  
- **Clear slip** — `role="dialog"`, `aria-modal`, labelled/described, Escape, initial focus on destructive confirm  
- **Hero** — `prefers-reduced-motion` skips autoplay; sr-only hero text when image banner  
- **`TeamFlagIcon`** — `role="img"` + `aria-label`  
- **Deck/sidebar tooltips** on icon-only controls with catalog labels  
- **Left sidebar** — `aria-expanded` on collapse, hover-peek **and** `focus-within` parity  
- **i18n** — majority of `aria-label`s via `t()` (exceptions noted)  
- **Global reduced-motion** animation collapse  
- **Checkbox** — native input with label association  

---

## 15. Required and deferred improvements

### Required before treating accessibility as “production-grade” (still not WCAG certification)

1. **A11Y-001** — remove focus from `aria-hidden` championship headers.  
2. **A11Y-002** — harden `SmoothCollapse` focus behaviour.  
3. **A11Y-003** — Escape on `SbScrollSelect`.  
4. **A11Y-004** — focus trap / inert for modal dialogs (clear slip minimum).  
5. **A11Y-005** — home `h1` strategy (visual sr-only acceptable).  
6. **UX-006** — empty slip copy gating.

### Deferred (clone lock, mock scope, or design approval)

- Contrast on **#7eac2f** / **#7599b8** (**A11Y-006**, **A11Y-007**)  
- Hero **pause** control and larger dots (**A11Y-009**, **A11Y-024**)  
- Arrow-key tablists (**A11Y-008**)  
- Time filter keyboard path (**UX-005**)  
- Full responsive/touch matrix (**§10**)  
- Real validation + `aria-invalid` patterns  
- Markets drawer Escape (**inline**, low severity)  
- axe-ci / Playwright accessibility rules  

### State matrix (representative)

| State | SbButton | OddsCell | Segmented tab | Collapse | SbScrollSelect | Notes |
|-------|----------|----------|---------------|----------|----------------|-------|
| Default | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Hover | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Focus-visible | ✓ | ✓ | ✓ | ✓ | ✓ | CDP ring **UNVERIFIED** |
| Active/pressed | ✓ | `aria-pressed` | `aria-selected` | `aria-expanded` | `aria-expanded` | |
| Disabled | opacity + disabled | N/A | N/A | N/A | N/A | |
| Loading | `aria-busy` | N/A | N/A | N/A | N/A | |
| Empty | N/A | N/A | N/A | N/A | empty list row | |
| Error | N/A | N/A | N/A | N/A | N/A | Not implemented |
| Expanded | N/A | N/A | N/A | ✓ | list open | |
| Collapsed | N/A | N/A | N/A | ✓ | list closed | focus leak **A11Y-002** |

---

## 16. Evidence index and limitations

### Evidence files

| File | Description |
|------|-------------|
| [`evidence/06c2/calendar-period.png`](evidence/06c2/calendar-period.png) | Sports time filter + period panel + calendar @ 1920 |
| [`evidence/06c2/clear-slip-dialog.png`](evidence/06c2/clear-slip-dialog.png) | Clear bet slip confirmation (viewport capture) |
| [`evidence/06c2/clear-slip-overlay-crop.png`](evidence/06c2/clear-slip-overlay-crop.png) | Modal overlay dimming (full viewport) |
| [`evidence/06c2/skip-link-cdp-focus.png`](evidence/06c2/skip-link-cdp-focus.png) | 06C.2A — skip link programmatic focus; sidebar collapse focused (no on-screen skip) |
| [`evidence/06c2/mobile-sheet-registration-390.png`](evidence/06c2/mobile-sheet-registration-390.png) | 06C.2A — @ 390×844 after Escape closes registration sheet |

### Browser logs (session artefacts, not committed)

- `browser-logs/snapshot-2026-12-20T13-26-05-*.log` — initial 1920 inventory  
- `snapshot-2026-12-20T13-27-25-*` — Draw dropdown open  
- `snapshot-2026-12-20T13-32-22-*` — Calendar grid nodes  

### Limitations

- No NVDA/JAWS/VoiceOver sessions.  
- No automated axe-core scan.  
- Keyboard visual focus rings **inconclusive** in Electron CDP (`:focus-visible` false while `activeElement` set).  
- Tablet/mobile viewports: **targeted 06C.2A samples only** — not a full 04B matrix.
- 06C.2A used port **3000** because **3001 was down**; headers showed dev `no-store`.  
- Dev Next.js overlay polluted snapshots (“Open 1 issue”, hydration snippet).  
- Git advanced to `9a01362` during session; all code refs validated against that tree.  
- Production build on port **3000** intentionally excluded.  

### Cross-references

| Prior ID | Reuse in 06C.2 |
|----------|----------------|
| SEO-003 / SEO-004 / SEO-008 / SEO-009 | §4, A11Y-005, A11Y-020 |
| LAY-006 / LAY-012 / LAY-013 | §7 |
| DS-008 / DS-009 | Font/size locks affect touch targets |
| ARCH-009 | Hydration (promo dismiss) — not re-tested |
| 04B Escape odds | A11Y-018 |

---

## 17. Step 06C.2A — Revalidation pass

**Date:** 2026-12-21  
**Purpose:** Close **INSUFFICIENT EVIDENCE** / deferred runtime rows from §5, §6, §10, and §12 without repeating completed 06C.2 scenarios (§12 bullets 1–8).  
**Git HEAD:** `9a01362464f4eef7269f153aaa80121c1fe49f82` with local modifications per §2.  
**Runtime URL:** `http://127.0.0.1:3000/` (`Cache-Control: no-store`; active `npm run dev`). **Port 3001:** not listening.  
**Browser:** Cursor **3.35.11**, Chrome **150.0.7871.250**, Electron **43.8.9**.  
**Restrictions honoured:** no application source, CSS, dependency, build, or commit changes.

### Revalidation checklist

| ID | Target | Method | Result | Finding update |
|----|--------|--------|--------|----------------|
| **2A-01** | Skip-link on-screen reveal | CDP `focus()` + `getBoundingClientRect` @ 1920 | `left` **−9999**; `:focus` / `:focus-visible` **false** in CDP while `activeElement` is skip link | **A11Y-019** remains **INSUFFICIENT EVIDENCE** |
| **2A-02** | Focus indicator sample | CDP on Collapse block @ 1920 | Computed outline **2.4px** rgb(161,188,212); no visible ring in screenshot `skip-link-cdp-focus.png` | **A11Y-019** — Electron/CDP inconclusive |
| **2A-03** | Tablet **768×1024** | CDP device metrics | No horizontal overflow; collapse **176×32** | §10 updated |
| **2A-04** | Mobile **390×844** DPR 2 | CDP + click Registration | Sheet opens; focus → **Close**; **Escape** closes dialog | §6 BottomSheet row |
| **2A-05** | Mobile focus restore | After Escape on sheet | `activeElement` → **`body`** (not Registration button) | Document gap — no **UX-xxx** assigned |
| **2A-06** | Narrow **360×800** | CDP metrics | Registration edge **35×112**; no horizontal overflow | §10 updated |
| **2A-07** | 200% zoom | `Page.setPageScaleFactor` | **Denied** by CDP surface | **Proxy:** 960×540 CSS px — no horizontal overflow |
| **2A-08** | **320px** reflow | CDP **320×800** | `scrollWidth` **320** — no horizontal overflow | §10 updated |
| **2A-09** | Stake **Settings** popover | Open @ 1920 with selection in slip | `role="dialog"` popover; **Escape** closes | §6 SbPopoverCard |
| **2A-10** | Popover focus return | After Escape | Focus → **Settings** button (`aria-label`) | §6 |
| **2A-11** | Markets drawer Escape | Open “Show all markets”; Escape | `aria-expanded` remains **true** | §6 — confirms no global Escape |
| **2A-12** | Radix tooltip | Focus Maximize control **300 ms** | No tooltip node in DOM | **INSUFFICIENT EVIDENCE** (hover path not run) |
| **2A-13** | 04B two-Escape odds-change | — | **Skipped** (closed in 06C.2 **A11Y-018**) | No change |

### 06C.2A evidence added

- [`evidence/06c2/skip-link-cdp-focus.png`](evidence/06c2/skip-link-cdp-focus.png)  
- [`evidence/06c2/mobile-sheet-registration-390.png`](evidence/06c2/mobile-sheet-registration-390.png)

### 06C.2A limitations

- Not real OS/browser **200% zoom** — width-halving proxy only.  
- No screen reader, axe, or Playwright.  
- Dev server port differs from 06C.2 (**3000** vs **3001**) but response headers indicate **development**, not cached production.  
- Tooltip dismissal on hover/focus still **unverified**.

---

**End of Step 06C.2 + 06C.2A.**  
**Final audit status:** **06C.2 COMPLETE** · **06C.2A COMPLETE** (all scoped gap checks executed; **A11Y-019** and tooltip sample remain **INSUFFICIENT EVIDENCE** in Electron CDP).  
**Final git check (2026-12-21):** `git status` → modified `match-dashboard-shell.tsx`, `match-dashboard-toolbar.tsx`, `references/user-intake/manifest.json`; untracked `docs/audit/06c2-accessibility-ux.md`, `docs/audit/evidence/06c2/`, P8 intake assets.  
**Report path:** `D:\Work\office\sportbook\docs\audit\06c2-accessibility-ux.md`