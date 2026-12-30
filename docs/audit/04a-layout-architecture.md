# Step 04A — Layout, Responsive, Iframe and UI State Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main`  
**Audience:** external layout / embed architect without repository access  
**Stage:** static layout audit only — no browser measurement, no implementation

This report continues from [`docs/audit/01-project-discovery.md`](01-project-discovery.md), [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md), and [`docs/audit/03-design-system.md`](03-design-system.md). Architecture and token inventories are reused, not repeated.

Owner-approved scrollbar requirements for this step:

- Vertical thickness **exactly 4px**
- Horizontal thickness **exactly 4px**
- Content-to-scrollbar gap **exactly 3px**

Those requirements are valid even though earlier repository docs did not record the 3px gap.

---

## 1. Executive Summary

Sportbook’s layout is a document-scrolling Next.js shell with three responsive contracts:

- **`< md` (<768px):** mobile icon rail + main + edge rail
- **`md`–`lg-1` (768–1023px):** tablet flex row, left sidebar `w-44`, no desktop right rail, tablet bottom bet-slip bar
- **`≥ lg` (≥1024px):** five-track desktop grid, sticky sidebars, collapse rails

A shared Radix [`SbScrollArea`](../../src/components/ui/sb-scroll-area.tsx) owns most internal scrolling. Document/`body` scroll is still available because `html`/`body` do not lock overflow.

Static findings that do not need a browser to establish:

1. **CONFIRMED REQUIREMENT MISMATCH:** `--scrollbar-gap: 0.09rem` is about **1.44px** at a 16px root, not the owner **3px** gap.
2. **SUITABLE IMPLEMENTATION (token):** `--scrollbar-size: 0.25rem` is **4px** at a 16px root. Rendered thickness is still unverified.
3. Collapse state is copied onto the grid through `document.querySelector` after paint (ARCH-008 still present). First paint can use expanded tracks.
4. Rails start expanded, then auto-collapse in the 1024–1279px band after mount.
5. Sidebar loading/error skeletons exist, but current routes never pass `sidebarState`, so those states are unreachable in the live app.
6. Iframe embedding is not blocked by app headers, but layout depends on `100vh`, `document.documentElement`, and first-match `querySelector`. Missing `postMessage` is not proof of incompatibility.

No visual measurements were taken. Step 04B must measure scrollbar geometry, gaps, header offsets, skeletons, and the unresolved Step 03 items.

---

## 2. Git Baseline and Scope

| Item | Previous baseline | This report |
|------|-------------------|-------------|
| HEAD | `54a1ae5c29f297732640e9c3afb5eefd082329d8` | Same commit |
| Branch | `main` tracking `origin/main` | Same |
| Working tree | Untracked `docs/` | Untracked `docs/` (`01`–`03` plus this file after write) |
| Application source | Unchanged | Unchanged |

**In scope:** layout hierarchy, responsive rules, both sidebars, scrollbars, column spacing, header/height, skeletons/UI state, iframe/container readiness, overlays, Step 04B matrix.

**Out of scope:** source/CSS/token changes, build, Playwright, browser automation, screenshots, Step 04B execution.

**Static vs runtime:** every pixel claim below is either a token/CSS calculation or marked unverified. No CDP or screenshot evidence was collected.

---

## 3. Layout Hierarchy

```mermaid
flowchart TD
  html["html h-full data-theme=default"]
  body["body flex min-h-full flex-col"]
  providers["BetSlip / SportsNav / NavSidebar / BettingPanel / Tooltip providers"]
  shell["SportbookShell max-w 1920 flex col"]
  chrome["SiteChrome sticky lg header"]
  grid["BettingLayoutGrid"]
  mobileLeft["MobileIconRail max-md"]
  left["SportsSidebar md+"]
  main["main#main-content"]
  mobileRight["MobileEdgeRail max-md"]
  right["BettingPanel lg+"]
  tabletBar["MobileBottomBar md to lg-1"]
  support["FloatingSupportButton"]

  html --> body
  body --> providers
  providers --> shell
  shell --> chrome
  shell --> grid
  grid --> mobileLeft
  grid --> left
  grid --> main
  grid --> mobileRight
  grid --> right
  shell --> tabletBar
  shell --> support
```

### html / body / root layout

```17:21:src/app/layout.tsx
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="default" className={`h-full ${roboto.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
```

- `html` is `h-full`. `body` is a column flex with `min-h-full`.
- Neither sets `overflow: hidden`. **Document scroll ownership remains with the viewport/document.**
- Body background/font come from `globals.css`.

### SportbookShell

[`sportbook-shell.tsx`](../../src/components/layout/shell/sportbook-shell.tsx) is a Server Component that mounts client providers, then:

- skip link
- `SiteChrome` + placeholder header
- `BettingLayoutGrid` with grid-sync, mobile rails, sidebars, main
- tablet bottom bar
- floating support button

Shell wrapper:

```59:59:src/components/layout/shell/sportbook-shell.tsx
            <div className="relative mx-auto flex min-h-full w-full max-w-[var(--viewport-desktop-compare-width)] flex-col bg-page pb-0 md:pb-14 lg:pb-0">
```

- Max width token is 1920px.
- `md:pb-14` reserves space for the tablet bottom bar.
- Main column: `overflow-x-clip` and desktop min-height using `100vh` minus header and `--space-4`.

### Flex / grid responsibilities

| Region | Display | Role |
|--------|---------|------|
| `body` | flex column | page stack |
| Shell | flex column | chrome + grid |
| Grid `<md` | CSS grid 3 columns | icon rail / main / edge |
| Grid `md–lg` | flex row | left sidebar + main |
| Grid `≥lg` | CSS grid 5 tracks | sidebar / gap / main / gap / rail |
| Sidebars | flex column + sticky `@lg` | internal scroll via `SbScrollArea` |
| Main | min-w-0 | document-flow content |

### Width / height / overflow / sticky / z-index

| Concern | Implementation |
|---------|----------------|
| Sidebar widths | `--layout-sidebar-width` / `--layout-betting-panel-width` = `15.875rem` (254px). Tablet left `md:w-44`. Collapsed `2rem`. |
| Max heights | `--sidebar-max-height: calc(100vh - header - --space-4)` |
| Sticky | `SiteChrome` `lg:sticky lg:top-0 lg:z-30`; sidebars `lg:sticky` at `--sticky-sidebar-top`; champ heads sticky under header |
| Overflow ancestors | `SbScrollArea` root `overflow-hidden`; left collapsed `@lg` `overflow-visible` for hover-peek; main `overflow-x-clip` |
| Z-index | header 30, hover-peek/champ 40, collapsed flyouts 50, tooltip 60, skip link 100. No z-index tokens. |
| Container | shell max 1920, centered. Grid padding `px-2 pt-2 pb-2` except mobile `px-0 pb-0`. |

### Document vs element scroll

- **Document:** long main content can scroll the page. Championship sticky headers listen to `window.scrollY`.
- **Left/right rails `@lg`:** internal `SbScrollArea`, max height `--sidebar-max-height`.
- **Bet slip:** nested `SbScrollArea` inside the betting-panel scroll area.
- **Mobile icon rail:** native `overflow-y-auto`, not `SbScrollArea`.
- **Game cards:** horizontal `SbScrollArea`.

---

## 4. Responsive Architecture

### Actual breakpoints

| Source | Query | Effect |
|--------|-------|--------|
| Tailwind `md` | 768px | left sidebar appears; mobile rails hide; tablet bottom bar |
| Tailwind `lg` | 1024px | desktop 5-track grid; right rail appears; tablet bar hides |
| JS auto-collapse | `(min-width: 1024px) and (max-width: 1279px)` | both rails collapse after mount |
| Token `--breakpoint-*` | 768 / 1024 | declared, unused by layout CSS |

There is no `xl` layout switch. 1280px is only the auto-collapse band exit.

### Behaviour by viewport class

| Class | Left | Main | Right | Notes |
|-------|------|------|-------|-------|
| Mobile 360–767 | icon rail 48px | fluid | edge rail 44px | sheets for reg/slip |
| Tablet 768–1023 | `w-44` (176px) | flex-1 | hidden | bottom bar; header Register |
| Small desktop 1024–1279 | auto-collapsed 32px after JS | remaining | auto-collapsed 32px after JS | hover-peek left; click-expand right |
| Standard/large desktop ≥1280 | expanded 254px unless user collapses | remaining | expanded 254px unless user collapses | sticky rails |
| Wide iframe | same as viewport width | same | same | media queries use iframe viewport |
| Narrow iframe | same as mobile/tablet rules | same | same | host width ≠ iframe width unless host sizes the iframe |

### Conditional rendering / visibility

- `layoutColumnLeft`: `hidden md:flex`
- `layoutColumnRight`: `hidden lg:flex`
- Mobile rails: `md:hidden`
- Tablet bar: `hidden md:flex lg:hidden`
- Header Register: `md:inline-flex lg:hidden`
- Support button: `lg:flex`

### Conflicting / duplicate logic

- CSS `lg` collapse tracks depend on `data-*-collapsed` attributes that are absent until effects run.
- JS auto-collapse uses 1279px, which is not a Tailwind breakpoint.
- Auto-collapse `setCollapsed(event.matches)` overwrites a manual expand when the media query changes.
- Initial state is always `collapsed = false`, including SSR/first client paint.

### Unsupported gaps

- No container queries. An iframe narrower than the host still follows iframe width, which is correct for media queries, but `100vh` follows the iframe viewport height.
- Tablet layout is an interim contract (`w-44`, no right rail). Reference tablet match is unverified.

Do not assume runtime behaviour from CSS alone. First paint, auto-collapse, and sticky offsets need Step 04B.

---

## 5. Sidebar Architecture

### Expanded / collapsed

Left [`NavSidebarShell`](../../src/components/layout/shell/nav-sidebar-shell.tsx):

- `data-collapsed` from React context
- collapsed width `w-collapsed-rail`
- `@lg` collapsed: overflow visible for peek
- hover/focus peek expands an absolute 254px panel over main (`z-40`)

Right [`BettingPanel`](../../src/components/layout/betting-panel/betting-panel.tsx):

- collapsed: toolbar + vertical edge strips / flyouts
- expanded: `SbScrollArea` with registration (if slip empty), slip, mobile app
- no hover-peek; collapsed edge click expands

### Automatic vs manual collapse

```20:26:src/components/layout/shell/nav-sidebar-provider.tsx
export function NavSidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  useLgAutoCollapse(setCollapsed);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);
```

Same pattern in `BettingPanelProvider`. Manual toggle works until the next `matchMedia` change, which forces collapsed true inside 1024–1279 and false outside that band.

### Hover-peek, popovers, nested menus

- Left peek is local `useState` in the shell, not context.
- Right collapsed flyouts live in `BettingPanelCollapsedEdge`; slip popover measures `getBoundingClientRect` and caps height with `100vh`.
- Sports tree expand is `SportsNavProvider` state.
- Nested championship rows expand inside the left scroll area.

### Sticky / available height / scroll ownership

Both rails `@lg`:

- `sticky` at `--sticky-sidebar-top` = measured header + 8px
- `max-h-[var(--sidebar-max-height)]`
- scroll inside `SbScrollArea`

If measured header is taller than the token fallback, sticky offset updates after `SiteChrome`’s effect. First paint uses `--layout-site-header-height`.

### Grid synchronization (ARCH-008)

```10:16:src/components/layout/shell/nav-sidebar-grid-sync.tsx
  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute("data-left-collapsed", collapsed ? "true" : "false");
    return () => {
      grid.removeAttribute("data-left-collapsed");
    };
  }, [collapsed]);
```

Right sync is the same for `data-right-collapsed`.

Static consequences:

- Grid CSS defaults to expanded 254px tracks until attributes exist.
- Combined with auto-collapse after mount, 1024–1279 can paint expanded then snap collapsed.
- `querySelector` returns the **first** matching grid in the document. Two shells in one document would fight over one grid, and the second grid would never receive attributes.
- Current app mounts one shell per page, so this is a multiple-instance / embed risk, not a confirmed single-page defect.

### Resize

- Auto-collapse listens to `matchMedia` change.
- Header ResizeObserver updates sticky math.
- Overlay positioners listen to `window` resize/scroll.

### Confirmed vs potential

| Item | Status |
|------|--------|
| Grid attrs applied in `useEffect` | Confirmed static |
| First-paint expanded tracks | Potential layout shift; needs 04B |
| Auto-collapse after mount | Confirmed static; shift potential |
| Multiple-instance `querySelector` | Confirmed code hazard; current app has one grid |
| Hover-peek clipping | Potential; collapsed overflow is visible `@lg` |

---

## 6. Scrollbar and Spacing Analysis

### SbScrollArea geometry

```53:58:src/components/ui/sb-scroll-area.tsx
      className={cn(
        "relative flex flex-col overflow-hidden",
        showVertical &&
          "[&:has(>[data-ui=sb-scrollbar-vertical])>[data-radix-scroll-area-viewport]]:pr-[calc(var(--scrollbar-size)+var(--scrollbar-gap))]",
        showHorizontal &&
          "[&:has(>[data-ui=sb-scrollbar-horizontal])>[data-radix-scroll-area-viewport]]:pb-[calc(var(--scrollbar-size)+var(--scrollbar-gap))]",
```

| Part | Implementation |
|------|----------------|
| Root | `relative flex flex-col overflow-hidden` |
| Viewport | hides native scrollbars; flex-1 |
| Vertical track | `w-[var(--scrollbar-size)]` overlay, `z-10` |
| Horizontal track | `h-[var(--scrollbar-size)]` |
| Thumb | `bg-scrollbar-thumb`, min hit area `before:min-h-5/min-w-5` |
| Visibility | `type="auto"` at call sites |
| Content padding | applied only when the scrollbar node exists (`:has`) |
| Native hide | `scrollbar-width: none` + webkit hide |

### Token math vs owner requirements

```75:76:src/styles/tokens.css
  --scrollbar-size: 0.25rem;
  --scrollbar-gap: 0.09rem;
```

At the locked 16px root:

| Requirement | Token | Calculated | Static verdict |
|-------------|-------|------------|----------------|
| Vertical 4px | `0.25rem` | 4px | matches token; rendered size unverified |
| Horizontal 4px | same token | 4px | matches token; rendered size unverified |
| Gap 3px | `0.09rem` | 1.44px | **CONFIRMED REQUIREMENT MISMATCH** |

Comment on `SbScrollArea` still says “thin (6px)”. That comment is stale relative to the token.

If root font size is not 16px, rem tokens would scale. Body font is 16px; computed root size was not measured.

### Usages

| Consumer | Orientation | Extra compensation |
|----------|-------------|--------------------|
| Left sidebar shell | vertical | expanded/peek: `mr` of `-(size+gap)`; collapsed: hide bar, `!pr-0` |
| Right rail expanded | vertical | `mr` of `-size` only |
| Bet slip / My bets | vertical default | none |
| Scroll select list | vertical | maxHeight style |
| Markets drawer | vertical | custom track/thumb classes |
| Game cards strip | horizontal | none |

### Overflow cases (static)

| Case | Expected from code |
|------|--------------------|
| Content overflows | Radix shows scrollbar (`type=auto`); viewport gets `size+gap` padding |
| Content does not overflow | scrollbar node absent; `:has` padding not applied |
| Scrollbar hidden | left collapsed forces hide + `!pr-0` |
| Sidebar collapsed | left rail 32px; right rail unmounts its `SbScrollArea` |
| Both directions | supported by `orientation="both"`; no current caller uses `both` |

### Double-counting / negative margins

Do not assume negative margins are necessary.

Left expanded reserve, static:

1. Viewport padding-right = `size + gap` when bar present (~5.44px today, 7px if gap becomes 3px).
2. Root negative margin-right = `-(size + gap)`.
3. Column gap track remains `--layout-column-gap` (8px).

If (1) and (2) cancel, content width returns toward the rail width, and the overlay bar sits in the cancelled padding. Whether the **visible** gap to main content stays 8px is a 04B measurement.

Right rail negative margin is only `-size`, while padding is `size+gap`. That is asymmetric with the left rail. Possible leftover gap or overflow into the column gutter. Unverified visually.

Bet slip nests a second `SbScrollArea` inside the betting-panel scroller. Nested overflow ownership can produce dual scrollbars. Needs 04B.

### Column spacing calculation

Desktop `@lg` visible structure, left to right:

```text
grid padding-left 8px (px-2)
+ left track: 254px expanded or 32px collapsed
+ gap track: --layout-column-gap = 8px
+ main track: remainder
+ gap track: 8px
+ right track: 254px or 32px
+ grid padding-right 8px
```

Additional contributors to **visible content-edge distance**:

- Left expanded negative margin `-(size+gap)` and inner scroll padding
- Right rail negative margin `-size` and inner scroll padding
- Main has no extra horizontal padding in the shell; hero block uses negative margin/`px` of its own
- Header is full shell width inside `SiteChrome`, not inside the grid padding

Grid `gap` is `0` at `lg`; the gap tracks are explicit columns. Tablet uses flex `gap-[var(--layout-column-gap)]`. Mobile uses `gap-0`.

Comment drift:

```8:10:src/components/layout/shell/betting-layout-grid.tsx
/**
 * P2.2 — desktop: 5-track grid (sidebar | 12px | main | 8px | right rail).
 * Gutter tracks show page background between columns.
 */
```

Both tracks use the same 8px token. The 12px comment is stale. AGENTS also still mentions ~12px / 8px in older notes.

`--layout-gutter-width` (10px) and `--layout-gutter` (8px) are not the grid gap. Grid gap is `--layout-column-gap`.

---

## 7. Header and Height Management

### Active values

| Value | Status | Evidence |
|-------|--------|----------|
| `--layout-site-header-height: 5.625rem` (90px) | Active min-height token | `tokens.css:139`; `SiteChrome` `lg:min-h-[var(--layout-site-header-height)]` |
| `--site-header-actual-height` | Runtime measured | `site-chrome.tsx:18-20` writes rounded `getBoundingClientRect().height` on `document.documentElement` |
| `--sticky-sidebar-top` | Active | measured header + `--space-2` |
| `--sidebar-max-height` | Active | `100vh - header - --space-4` |
| Collapsed rail `2rem` | Active | consumed by `w-collapsed-rail` and grid tracks |
| Historical 146px | Documentation / comment only | `SiteChrome` comment; AGENTS P1.5 |
| `--header-height: 96` | Unused | `tokens.css:154` |

The current header is a compact placeholder (`px-4 py-2 text-sm`), not a 146px reference chrome. Actual rendered height is whatever that header plus min-height produce. **Not measured this step.**

`SiteChrome` measures the **internal application header**, not an iframe host header.

### Overflow / clipping if header height changes

Sticky offsets and max-heights already key off the measured variable, with token fallback. A taller internal header should update after ResizeObserver. Risks:

- First paint uses fallback 90px until the effect runs.
- `100vh` includes the iframe/browser chrome viewport, not remaining host space.
- Championship sticky `lg:top` uses the same measured header.
- `--site-header-actual-height` is document-global. Two instances would overwrite each other.

Changing internal header height can clip rails if max-height is stale for a frame. Whether current placeholder + 90px min causes overflow is unverified.

---

## 8. Skeleton and UI State Matrix

`SidebarLoadState = "loaded" | "loading" | "empty" | "error"`.

Current routes:

- [`page.tsx`](../../src/app/page.tsx) renders `<SportbookShell data={data} />` with default `sidebarState="loaded"`.
- Live page also omits `sidebarState`.
- Empty left menu is derived if all sports-menu arrays are empty. That is empty success, not loading.

| Surface | Expanded loading | Expanded loaded | Collapsed loading | Collapsed loaded | Empty | Error |
|---------|------------------|-----------------|-------------------|------------------|-------|-------|
| Left sidebar | `NavSidebarExpandedSkeleton` | deck + tabs + tree | `NavSidebarCollapsedSkeleton` | `NavSidebarCollapsedRail` | status card / collapsed `—` | status card / collapsed `!` |
| Right rail | `BettingPanelExpandedSkeleton` | reg/slip/app | `BettingPanelCollapsedSkeleton` | collapsed edge | status card | status card |
| Main dashboard | none | hero + feed + express | n/a | n/a | row-level empty odds | none at shell |
| Live route | `Suspense fallback={null}` | live detail | n/a | n/a | missing match UI in detail view | none |

### Source-level comparison

Left expanded skeleton duplicates deck + tabs + 8 tree rows + bottom actions. It does **not** reuse loaded components. Width is implicit from the parent rail, not a shared 254px constant.

Differences vs loaded UI (static):

- Skeleton sports panel uses `rounded-b-xl` like loaded panel.
- Skeleton tab row uses `min-h-8`; loaded tabs use `h-control`.
- Skeleton omits live-header ALL/stream chrome; it uses a generic band.
- Loading hides the real deck (`deck = null`) and puts the combined skeleton in `children`.

Collapsed skeletons use `min-h-8` icon slots and claim 32px rail width via parent `w-collapsed-rail`. Geometry vs loaded collapsed rail is unverified.

Right expanded skeleton uses `h-9` fields while some loaded controls use `h-control` (32px). That can shift on load if loading ever becomes reachable.

### Reachability and shifts

- Loading/error UI is implemented but **unreachable** from current pages.
- Live `fallback={null}` can blank main content during suspend.
- No `loading.tsx` / `error.tsx`.
- Empty successful menu shows status UI, not a skeleton. Correct distinction in code.
- Collapsed vs expanded skeletons exist and respect `collapsed` in `SportsSidebar` / `BettingPanel`.
- Because loading is unreachable, current users never see those skeletons. Layout-shift risk is latent until API/loading wiring.

Main dashboard, cards, and navigation have no dedicated loading skeletons.

---

## 9. Iframe Readiness

### Modes

| Mode | Current readiness |
|------|-------------------|
| Standalone | Implemented |
| Same-origin iframe | Statically plausible; not implemented or tested |
| Cross-origin iframe | No CSP/`X-Frame-Options` in `next.config.ts`; host headers unknown |
| Different iframe dimensions | Media queries follow iframe viewport |
| Dynamic host resize | `matchMedia`, ResizeObserver, window resize listeners exist |
| Different host header heights | Irrelevant unless host overlays the iframe; app uses its own header |
| Multiple embedded instances | Unsafe with current document-global sync |

Missing `postMessage` is **not** classified as incompatibility.

### Static dependencies

| Dependency | Risk in iframe |
|------------|----------------|
| `100vh` | Equals iframe viewport, not host page. OK for bounded iframe; wrong if host expects content-sized iframe without a defined height |
| `document.querySelector` grid/chrome | First match in the iframe document; multiple apps in one document collide |
| `document.documentElement` header var | Per document; OK for one iframe document, not for multiple in-page mounts |
| `window` scroll/resize | Iframe window, not host, unless same-origin host scripts interfere |
| `localStorage` | Per origin; third-party iframe storage may be blocked |
| Media queries | Iframe viewport |
| `position: sticky` | Sticks within the iframe scrollport |
| Portals to `document.body` | Stay inside the iframe document |
| Theme | `data-theme` on iframe `html`; host theme does not apply unless duplicated |

### Bounded vs content-sized iframe

- **Bounded iframe with independent scrolling:** closest to current `100vh` + sticky + internal rail scroll. Host must give the iframe an explicit height.
- **Iframe height expands with content:** current `100vh` and sticky rails assume a viewport. This mode is not implemented. Do not assume it is required.

### Minimum host integration contract (documentation only)

1. Load the app URL in an iframe with explicit width and height.
2. Allow the iframe document to run scripts and, if persistence is required, storage.
3. Do not rely on host CSS variables; the iframe has its own document.
4. Size the iframe; do not expect the app to post its content height today.
5. One app instance per document unless grid/header sync is later scoped.

No response-header configuration exists in `next.config.ts`. Whether a host can iframe the deployed app depends on hosting headers not present in this repo.

---

## 10. Interactive Component Behaviour

Reuse Step 02/03: portals inherit `html` tokens; nested themes would miss them.

| Component | Placement | Clipping / stack | Focus / dismiss | Scroll interaction |
|-----------|-----------|------------------|-----------------|--------------------|
| Tooltip | Radix portal, `z-[60]` | collision padding 8 | hover/focus | portal avoids rail overflow |
| Scroll select | `createPortal` to `document.body`, `z-20` | outside-click `mousedown`; resize/scroll capture | search focus | repositions on scroll |
| Calendar / time menus | portal `document.body` | viewport clamp via `innerWidth` / `getViewportSafeTop` | outside click | capture scroll |
| Clear-slip modal | portal `document.body`, `z-50` | full-viewport overlay | Escape; focuses confirm via `querySelector` | page behind |
| Collapsed right flyouts | absolute, `z-50`, parent overflow visible `@lg` | hover group | click expands rail | slip max-height uses `100vh` |
| Left hover-peek | absolute over main, `z-40` | needs overflow visible | mouse/focus | internal scroll remains |
| Markets drawer | in-row expand + inner `SbScrollArea` | champ `overflow-x-clip` | local | nested in main document scroll |
| Mobile sheets | `fixed inset-0 z-50` | `lg:hidden` | Escape | body behind |

`getViewportSafeTop` also uses first-match `querySelector('[data-layout="site-chrome"]')`.

Clear-slip confirm focus uses a document-wide selector. Multiple dialogs would be ambiguous; current app has one.

Championship sticky uses `window.scrollY`, which is document scroll, not rail scroll. That matches main-column document ownership.

---

## 11. Previous Findings Verification

| Prior ID | Still true? | Layout relevance | 04A status |
|----------|-------------|------------------|------------|
| ARCH-008 grid DOM sync | Yes | First paint / multi-instance | Reconfirmed statically; shift unverified |
| ARCH-009 promo hydration | Yes | Betting-panel layout jump if dismissed promo hydrates wrong | Still a confirmed code defect from Step 02; browser warning not captured |
| ARCH-012 provider remount | Yes | Route change resets collapse/slip | Static App Router inference; 04B should navigate home ↔ live |
| DS scrollbar 4px / gap | Size token still 4px; gap still `0.09rem` | Owner now requires 3px gap | Gap is now a confirmed requirement mismatch |
| DS collapsed rail 32px | Token/classes still 32px | Layout width | Static match; rendered width unverified |
| DS header 90px token vs 146 docs | Still true | Sticky math uses measured height | Actual header height unverified |
| DS `SbButton` `sm` `h-7` | Still true | Compact CTA height | Unverified |
| DS `text-lg` unmapped | Still true | Type size | Unverified |
| DS `w-clear-modal` | Still unmapped | Modal width | Unverified |
| DS emphasis `#2c77ba` vs `#246094` | Still true | Hover colour | Unverified computed colour |

---

## 12. Browser Test Matrix

Do **not** execute these in Step 04A. This is the Step 04B backlog.

Measurement method for all geometry tests: CDP/`getBoundingClientRect` + computed style at DPR 1 unless noted. Pass/fail uses owner requirements or current tokens where no owner pixel exists.

### Viewport coverage

Run the core layout set at:

`1920×1080`, `1440×900`, `1366×768`, `1280×720`, `1024×768`, `768×1024`, `390×844`, `360×800`

Boundary tests: `767/768`, `1023/1024`, `1279/1280`.

### Tests

| Test ID | Component | Viewport | Preconditions | Actions | Expected | Measurement | Pass/fail |
|---------|-----------|----------|---------------|---------|----------|-------------|-----------|
| B04-01 | Left/right `SbScrollArea` | 1920×1080 | expanded rails, overflowing menus | scroll rails | vertical bar thickness 4px; gap 3px | computed track width + content-to-thumb gap | fail if ≠ 4px / 3px |
| B04-02 | Game cards strip | 1920×1080 | strip overflowing | scroll horizontally | bar height 4px; gap 3px | computed track height + gap | fail if ≠ 4/3 |
| B04-03 | Collapsed rails | 1280×720 | user collapse or auto band exit | collapse both | rail width 32px | aside box width | fail if ≠ 32px |
| B04-04 | Auto-collapse band | 1024×768 and 1279 / 1280 | fresh load | load, then resize across 1279/1280 | 1024–1279 collapsed after settle; ≥1280 expanded unless user collapsed | `data-collapsed` + track width | record first-paint vs settled |
| B04-05 | Header / sticky | 1920×1080 | home loaded | measure header, sticky top, rail max-height | sticky top = header + 8px; rails not clipped | boxes + CSS vars | fail on overlap/clip |
| B04-06 | Column gaps | 1920×1080 | expanded | measure left content edge to main, main to right | compact consistent gaps; record vs 8px tracks | content-edge distances | document actual; fail if rails overlap main |
| B04-07 | `SbButton` `sm` | 1920×1080 | favorite bet / slip save visible | measure button height | 32px lock unless approved exception | border-box height | fail if unexpected |
| B04-08 | `text-lg` | 1920×1080 | clear-slip open; game card label | computed font-size | 16px lock or recorded exception | computed font-size | fail if 18px against lock |
| B04-09 | Clear modal | 1920×1080 | open clear dialog | measure dialog width | inspected 304px if still required | box width | fail if unconstrained/wrong |
| B04-10 | Skeletons | 1920×1080 | force `sidebarState=loading` if a harness exists; else inspect unreachable | compare loading vs loaded boxes | expanded/collapsed skeletons match loaded geometry | box compare | fail on material shift |
| B04-11 | Route state | 1920×1080 | add slip selection, collapse rail | client-navigate to live and back | record whether slip/collapse reset | UI state | fail if product requires persistence |
| B04-12 | Promo hydration | 1920×1080 | dismiss mobile app promo, reload | observe first paint | no hydration mismatch / jump | console + box | fail on mismatch |
| B04-13 | Hover colour | 1920×1080 | hover collapse button | computed background | record `#246094` vs `#2c77ba` | computed background | record; authority still open |
| B04-14 | Tablet contract | 768×1024 | home | observe left `w-44`, no right rail, bottom bar | current contract | visibility + widths | record vs reference later |
| B04-15 | Mobile contract | 390×844 and 360×800 | home | icon rail, edge rail, sheets | current contract | visibility | record |
| B04-16 | Nested slip scroll | 1920×1080 | filled slip overflowing | scroll rail and slip | one clear scroll owner or documented nest | overflow observation | fail if unusable dual scroll |
| B04-17 | Iframe bounded | 1280×720 iframe | host page with iframe height set | load `/` in iframe | layout uses iframe viewport; sticky works | iframe inner measurements | fail if host header math leaks |
| B04-18 | Breakpoint 767/768 | 767 and 768 | home | resize | mobile rails vs tablet sidebar swap | visibility | fail if both or neither |

---

## 13. Consolidated Findings Register

### LAY-001 — Responsive three-contract shell

- **Classification:** SUITABLE IMPLEMENTATION
- **Files:** `betting-layout-classes.ts:6-14`, `sportbook-shell.tsx:69-107`
- **Observed:** mobile grid, tablet flex, desktop 5-track grid.
- **Evidence:** static classes. Runtime layout unverified.
- **Expected:** desktop/tablet/mobile support.
- **Impact:** current product layout works as coded.
- **Action:** preserve; verify visually in 04B.
- **Priority:** n/a keep.
- **Regression risk:** high if rewritten.
- **Browser verification:** B04-14, B04-15, B04-18.

### LAY-002 — Scrollbar gap is not 3px

- **Classification:** CONFIRMED REQUIREMENT MISMATCH
- **Files:** `tokens.css:76`; consumed in `sb-scroll-area.tsx:56-58`
- **Observed:** `--scrollbar-gap: 0.09rem` ≈ 1.44px at 16px root.
- **Evidence:** static token math. Rendered gap not measured.
- **Expected:** content-to-scrollbar gap exactly 3px.
- **Impact:** rails/strips reserve less gap than the owner requirement.
- **Action:** later token change to 3px plus visual compare. Do not change in this step.
- **Priority:** high; explicit owner requirement.
- **Regression risk:** high; gap affects rail content width and negative-margin math.
- **Browser verification:** B04-01, B04-02.

### LAY-003 — Scrollbar size token is 4px

- **Classification:** SUITABLE IMPLEMENTATION
- **Files:** `tokens.css:75`, `sb-scroll-area.tsx:79,92`
- **Observed:** vertical width and horizontal height both use `--scrollbar-size`.
- **Evidence:** static. Rendered thickness unverified.
- **Expected:** 4px both orientations.
- **Impact:** token matches requirement if 16px root holds.
- **Action:** measure in 04B; keep shared component.
- **Priority:** measure before any scrollbar restyle.
- **Regression risk:** medium.
- **Browser verification:** B04-01, B04-02.

### LAY-004 — Shared Radix ScrollArea

- **Classification:** SUITABLE IMPLEMENTATION
- **Files:** `sb-scroll-area.tsx`; usages listed in Section 6
- **Observed:** one reusable overlay scrollbar; native bars hidden.
- **Evidence:** import tracing.
- **Expected:** centralized reusable Radix ScrollArea.
- **Impact:** meets owner reuse requirement, with exceptions: mobile icon rail native overflow.
- **Action:** preserve; consider icon rail later only if required.
- **Priority:** keep.
- **Regression risk:** high.
- **Browser verification:** B04-01, B04-16.

### LAY-005 — Grid collapse sync after paint

- **Classification:** POTENTIAL RISK
- **Files:** `nav-sidebar-grid-sync.tsx:10-16`, `betting-panel-grid-sync.tsx:10-16`, `betting-layout-classes.ts:11-13`
- **Observed:** attributes set in `useEffect`; CSS has no SSR collapsed attrs.
- **Evidence:** static. Shift not filmed.
- **Expected:** no unnecessary layout shift.
- **Impact:** first paint may use 254px tracks, then collapse.
- **Action:** 04B first-paint capture; later consider rendering attrs from React.
- **Priority:** high for shift requirement.
- **Regression risk:** medium.
- **Browser verification:** B04-04.

### LAY-006 — Auto-collapse after mount and media overwrite

- **Classification:** POTENTIAL RISK
- **Files:** `use-lg-auto-collapse.ts:5-20`, providers initial `useState(false)`
- **Observed:** 1024–1279 starts expanded, then collapses; later media changes overwrite manual state.
- **Evidence:** static.
- **Expected:** stable layout; preserve intended collapse behaviour.
- **Impact:** possible shift and lost manual expand on resize.
- **Action:** 04B at 1024 and 1279/1280.
- **Priority:** high.
- **Regression risk:** medium.
- **Browser verification:** B04-04.

### LAY-007 — Document-global grid querySelector

- **Classification:** POTENTIAL RISK
- **Files:** both grid-sync files line 11
- **Observed:** first `[data-layout="betting-grid"]` in the document.
- **Evidence:** static. Current pages mount one grid.
- **Expected:** future multi-site / multi-embed reuse.
- **Impact:** two instances in one document would desynchronize.
- **Action:** scope sync to the local grid if multi-instance becomes real.
- **Priority:** medium for embed goal; low for current standalone.
- **Regression risk:** medium.
- **Browser verification:** only if a multi-instance harness is added.

### LAY-008 — 100vh height model

- **Classification:** POTENTIAL RISK
- **Files:** `tokens.css:160`, `betting-layout-classes.ts:9`, `sportbook-shell.tsx:88`, `bet-slip-panel.tsx:165`
- **Observed:** rail/grid/slip heights use `100vh`.
- **Evidence:** static.
- **Expected:** works in standalone and bounded iframe with explicit height.
- **Impact:** mobile browser chrome / iframe sizing can clip or leave gaps.
- **Action:** 04B measure; do not switch to `dvh` without a visual task.
- **Priority:** medium.
- **Regression risk:** high.
- **Browser verification:** B04-05, B04-17.

### LAY-009 — Header measurement on documentElement

- **Classification:** SUITABLE IMPLEMENTATION for standalone; POTENTIAL RISK for multi-instance
- **Files:** `site-chrome.tsx:12-32`, `tokens.css:159-160`
- **Observed:** ResizeObserver writes `--site-header-actual-height` on `<html>`.
- **Evidence:** static. Actual header px unverified.
- **Expected:** sticky offsets follow internal header, not host header.
- **Impact:** good standalone adaptation; global var collides across instances.
- **Action:** preserve measurement; scope later if multi-embed.
- **Priority:** medium.
- **Regression risk:** medium.
- **Browser verification:** B04-05.

### LAY-010 — Stale 12px / 8px gap comment

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `betting-layout-grid.tsx:9`; both tracks use `--layout-column-gap` 8px
- **Observed:** comment says 12px | 8px.
- **Evidence:** static.
- **Expected:** compact consistent spacing; docs match code.
- **Impact:** engineers may “restore” 12px from comments/AGENTS.
- **Action:** later comment/doc fix; measure visible gaps first.
- **Priority:** low for runtime, medium for agent accuracy.
- **Regression risk:** high if 12px is restored blindly.
- **Browser verification:** B04-06.

### LAY-011 — Left/right scrollbar compensation asymmetry

- **Classification:** POTENTIAL RISK
- **Files:** `nav-sidebar-shell.tsx:112-113`, `betting-panel.tsx:113`
- **Observed:** left subtracts `size+gap`; right subtracts `size` only.
- **Evidence:** static. Necessity of negative margins unverified.
- **Expected:** consistent column spacing; no double-counted reserve.
- **Impact:** visible gaps may differ left vs right.
- **Action:** 04B measure before changing margins.
- **Priority:** medium.
- **Regression risk:** high.
- **Browser verification:** B04-06.

### LAY-012 — Nested bet-slip ScrollArea

- **Classification:** POTENTIAL RISK
- **Files:** `betting-panel.tsx:110-167`, `bet-slip-panel.tsx:199,696`
- **Observed:** slip scroller inside rail scroller.
- **Evidence:** static.
- **Expected:** usable scroll ownership.
- **Impact:** nested overflow / dual bars possible when slip is filled.
- **Action:** 04B with selections present.
- **Priority:** medium.
- **Regression risk:** medium.
- **Browser verification:** B04-16.

### LAY-013 — Sidebar skeletons unreachable

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `page.tsx:6`, live page omits `sidebarState`, `sportbook-shell.tsx:37`
- **Observed:** loading/error UI exists; routes always load data then default `loaded`.
- **Evidence:** static.
- **Expected:** skeletons match loaded layouts when loading is used.
- **Impact:** skeleton geometry is untested in the running app; future API loading may shift.
- **Action:** 04B harness or later loading wiring; do not treat empty menu as loading.
- **Priority:** medium before API.
- **Regression risk:** medium.
- **Browser verification:** B04-10.

### LAY-014 — Live Suspense fallback null

- **Classification:** POTENTIAL RISK
- **Files:** `src/app/en/live/[matchId]/page.tsx:60`
- **Observed:** `fallback={null}`.
- **Evidence:** static.
- **Expected:** avoid unnecessary layout shifts.
- **Impact:** main column can blank during suspend.
- **Action:** 04B navigate to live; later add a dimension-stable fallback if shift is visible.
- **Priority:** medium.
- **Regression risk:** low.
- **Browser verification:** B04-11.

### LAY-015 — No main-column skeleton

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** shell main composition; no dashboard skeleton component
- **Observed:** sidebars have skeletons; main does not.
- **Evidence:** static.
- **Expected:** consistent loading if main data becomes async.
- **Impact:** future main loading would pop in.
- **Action:** defer until main loading exists.
- **Priority:** low now.
- **Regression risk:** low.
- **Browser verification:** none until loading exists.

### LAY-016 — Iframe not blocked, not contracted

- **Classification:** INSUFFICIENT EVIDENCE
- **Files:** `next.config.ts`; no frame headers in repo
- **Observed:** app can be framed unless host/deploy headers forbid it. No embed helper.
- **Evidence:** absence of config is not proof of allow or deny.
- **Expected:** future iframe reuse.
- **Impact:** bounded iframe is the plausible mode; content-sized iframe is unsupported by `100vh`.
- **Action:** document host contract; 04B bounded-iframe smoke only.
- **Priority:** medium for embed goal.
- **Regression risk:** n/a.
- **Browser verification:** B04-17.

### LAY-017 — Mobile icon rail bypasses SbScrollArea

- **Classification:** MAINTAINABILITY CONCERN
- **Files:** `mobile-icon-rail.tsx:37` `overflow-y-auto`
- **Observed:** native vertical scroll on the 48px rail.
- **Evidence:** static.
- **Expected:** centralized ScrollArea where internal scrolling is required.
- **Impact:** mobile rail scrollbar will not follow 4px/3px tokens.
- **Action:** confirm whether the short rail overflows; then decide if Radix is required.
- **Priority:** low unless overflow is visible.
- **Regression risk:** medium.
- **Browser verification:** B04-15.

### LAY-018 — Tablet interim widths

- **Classification:** INSUFFICIENT EVIDENCE
- **Files:** `nav-sidebar-shell.tsx:82` `md:w-44`; right rail `hidden lg:flex`
- **Observed:** tablet is not the 254px desktop contract.
- **Evidence:** static. Reference tablet match unverified.
- **Expected:** support tablet layouts; match reference when evidence exists.
- **Impact:** tablet may be intentionally interim.
- **Action:** 04B record; do not restyle without reference.
- **Priority:** low until tablet reference task.
- **Regression risk:** high if widened without evidence.
- **Browser verification:** B04-14.

### LAY-019 — Collapsed rail token 32px

- **Classification:** SUITABLE IMPLEMENTATION
- **Files:** `tokens.css:136`, shells `w-collapsed-rail`, grid collapsed tracks
- **Observed:** 32px token is consumed.
- **Evidence:** static. Rendered width unverified.
- **Expected:** current accepted rail, not stale AGENTS 48px.
- **Impact:** layout uses 32px.
- **Action:** measure in 04B; do not restore 48px from docs.
- **Priority:** measure.
- **Regression risk:** high if docs win over tokens.
- **Browser verification:** B04-03.

### LAY-020 — Promo hydration still open

- **Classification:** CONFIRMED DEFECT (from Step 02; layout-visible)
- **Files:** `mobile-app-widget.tsx:35`
- **Observed:** dismiss state read during render from `localStorage`.
- **Evidence:** code path. Browser warning not captured in 04A.
- **Expected:** no hydration mismatch / layout jump.
- **Impact:** dismissed promo can disagree with server HTML.
- **Action:** 04B B04-12; fix remains outstanding from ARCH-009.
- **Priority:** high.
- **Regression risk:** medium.
- **Browser verification:** B04-12.

---

## 14. Recommended Improvements

Do not implement in this step.

1. Change `--scrollbar-gap` to 3px in a later visual task, then remeasure rails and strips (LAY-002).
2. Capture first paint at 1024–1279 and 1920 for collapse/grid sync (LAY-005, LAY-006).
3. Measure visible column gaps and left/right scrollbar compensation before touching negative margins (LAY-010, LAY-011).
4. Keep `SbScrollArea` as the shared scroller; decide mobile rail separately (LAY-004, LAY-017).
5. Wire or harness sidebar loading before relying on skeleton geometry (LAY-013).
6. For iframe, adopt a bounded-height host contract first; do not add `postMessage` unless content-sized iframes become a requirement (LAY-016).
7. Scope document-global queries/vars before multi-instance embeds (LAY-007, LAY-009).

---

## 15. Existing Implementations to Preserve

- Three-breakpoint shell and 5-track desktop grid
- Collapse attrs driving grid tracks
- Sticky rails with measured internal header
- Shared `SbScrollArea` with tokenized size/thumb
- Left hover-peek and right collapsed flyouts
- Distinct empty vs loading vs error sidebar states
- Document scroll for main content
- Portal overlays to `document.body`
- Current 32px collapsed rail token
- Standalone layout; iframe work should wrap this, not replace it

---

## 16. Evidence Index and Limitations

### Git

- `git rev-parse HEAD` → `54a1ae5c29f297732640e9c3afb5eefd082329d8`
- `git status -sb` → `main...origin/main`, untracked `docs/`

### Layout

- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/en/live/[matchId]/page.tsx`
- `src/components/layout/shell/sportbook-shell.tsx`
- `src/components/layout/shell/betting-layout-grid.tsx`
- `src/lib/betting-layout-classes.ts`
- `src/components/layout/shell/site-chrome.tsx`
- `src/components/layout/shell/nav-sidebar-shell.tsx`, `sports-sidebar.tsx`, `nav-sidebar-provider.tsx`, `nav-sidebar-grid-sync.tsx`
- `src/components/layout/betting-panel/betting-panel.tsx`, `betting-panel-provider.tsx`, `betting-panel-grid-sync.tsx`, `betting-panel-collapsed-edge.tsx`
- `src/hooks/use-lg-auto-collapse.ts`
- `src/components/layout/mobile/mobile-icon-rail.tsx`, `mobile-edge-rail.tsx`, `mobile-chrome.tsx`, `mobile-sheet.tsx`
- `src/components/ui/sb-scroll-area.tsx`
- `src/components/layout/sports-nav/sports-nav-skeleton.tsx`, `betting-panel-skeleton.tsx`
- `src/styles/tokens.css` layout/scrollbar/header tokens
- `src/lib/viewport-bounds.ts`
- `next.config.ts`

### Prior reports

- ARCH-008 / 009 / 012 in Step 02
- Scrollbar, header, rail, `text-lg`, `h-7`, modal width, emphasis hex in Step 03

### Limitations

- No browser, CDP, Playwright, build, or screenshots.
- 4px / 3px / 32px / header / gaps / modal / `text-lg` / `h-7` / hover hex are not runtime-measured.
- Rem-to-px assumes 16px root.
- First-paint shift is inferred from `useEffect`, not filmed.
- Iframe allow/deny depends on deploy headers not in repo.
- Skeleton match cannot be observed on current routes without forcing `sidebarState`.
- Tablet/mobile reference match was not recompared.

---

Step 04A audit complete. No implementation. Do not start Step 04B from this report alone.
