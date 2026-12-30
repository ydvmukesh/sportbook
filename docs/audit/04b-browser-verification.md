# Step 04B — Browser and Visual Verification

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `54a1ae5c29f297732640e9c3afb5eefd082329d8`  
**Branch:** `main`  
**Stage:** runtime verification only — no application, CSS, token, dependency, build, or commit changes

This report executes the Step 04A browser matrix in [`docs/audit/04a-layout-architecture.md`](04a-layout-architecture.md) Section 12. Static architecture is not repeated.

Owner scrollbar requirements used for PASS/FAIL:

- Vertical thickness exactly **4 CSS px**
- Horizontal thickness exactly **4 CSS px**
- Content-to-scrollbar gap exactly **3 CSS px**

Unresolved product locks are recorded as **OBSERVED**, not converted into failures.

---

## 1. Executive Summary

Runtime measurement confirms the shared Radix scrollbars render at **4px**, and the content-to-bar gap renders at **1.4375px**, not the required **3px**. Viewport padding is **5.44px** (`4 + 1.44`), matching `--scrollbar-gap: 0.09rem` at a 16px root.

Other confirmed runtime results:

- Collapsed rails measure **32px**.
- Desktop sticky top is **98px** = measured header **90px** + **8px**. Rails did not overlap the header at top, middle, or bottom document scroll.
- Visible column gaps measured **8px** in expanded and collapsed combinations. Rails did not overlap main.
- Auto-collapse settles to collapsed rails in the 1024–1278 band and expands at ≥1280. A manual collapse at 1280 was overwritten to expanded after leaving the band.
- First-paint collapse remains **UNVERIFIED**.
- Promo dismiss reproduces a Next.js hydration mismatch: server HTML includes `betting-panel-mobile-app`; client omits it.
- Home ↔ live navigation resets slip selections and sidebar collapse. Saved coupon remains in `localStorage`.
- `text-lg` computes to **18px**. `SbButton` `sm` computes to **28px**. Clear-slip panel computes to **312.7375 × 211.9**. Hover emphasis computes to **`#246094`**.
- Local dev response has no `X-Frame-Options` or CSP `frame-ancestors`. A bounded iframe follows iframe dimensions.
- Sidebar loading/error skeletons remain **BLOCKED**: current routes never expose `sidebarState`.

No fixes were implemented.

---

## 2. Environment and Git Baseline

| Item | Value |
|------|--------|
| Git HEAD | `54a1ae5c29f297732640e9c3afb5eefd082329d8` |
| Branch | `main` tracking `origin/main` |
| Working tree at start | Untracked `docs/` only |
| Application URL | `http://127.0.0.1:3001/` |
| Also responds | `http://localhost:3001/` status 200 |
| Port 3000 | Not listening |
| Server | Existing `npm run dev` (Next.js development / Turbopack) |
| Production build | Not run |
| Browser | Cursor IDE browser: `Cursor/3.34.14 Chrome/150.0.7871.250 Electron/43.8.9` |
| Measurement | CDP `Runtime.evaluate` + `getBoundingClientRect` + computed style |
| Viewport method | CDP `Emulation.setDeviceMetricsOverride` |
| DPR requested | 1 |
| DPR observed | `1.0000000149011612` |
| Computed root font size | `16px` |
| Body font size | `16px` |
| Isolation | Dedicated Cursor tab; page `localStorage` used for promo/coupon tests. Cursor browser does not expose a separate user-profile context. User Chrome profile was not modified. |
| Playwright | Not used. CDP succeeded. |

Token values read at runtime, **not** treated as rendered geometry:

| Variable | Computed |
|----------|----------|
| `--scrollbar-size` | `.25rem` |
| `--scrollbar-gap` | `.09rem` |
| `--site-header-actual-height` | `90px` after settle at desktop |
| `--sticky-sidebar-top` | `calc(90px + .5rem)` |
| `--sidebar-max-height` | `calc(100vh - 90px - 1rem)` → used height `974px` at 1080 |

Document scrollbar consumed **15px**: `innerWidth 1920`, `clientWidth 1905`.

Panel screenshots from the IDE browser are cropped to the visible pane and are **not** 1920-wide captures. Geometry below comes from CDP boxes, not from those crops. CDP `Page.captureScreenshot` produced tiled/unusable images in this Electron surface and was discarded.

---

## 3. Viewport Coverage

All core viewports were measured at DPR 1 after layout settle. No unexpected document horizontal overflow was observed.

| Viewport | Fresh/resize | Header h | Left | Right | Main w | Overflow-x | Notes |
|----------|--------------|----------|------|-------|--------|------------|-------|
| 1920×1080 | resize + later reload | 90 | 254 expanded | 254 expanded | 1364.8 | no | grid `254px 8px 1364.8px 8px 254px` |
| 1440×900 | resize | 90 | 254 | 254 | 884.8 | no | expanded |
| 1366×768 | resize | 90 | 254 | 254 | 811.2 | no | expanded; 1366 is outside the 1279 band |
| 1280×720 | resize | 90 | 254 | 254 | 724.8 | no | `matchMedia` band false |
| 1024×768 | resize + fresh load settle | 90 | 32 collapsed | 32 collapsed | 912.8 | no | auto-collapse band |
| 768×1024 | resize | 38.6625 | 176 | hidden | 552.8 | no | tablet flex; bottom bar 53.9375 |
| 390×844 | resize | 33.1375 | hidden | hidden | 298.4 | no | icon 48, edge 44 |
| 360×800 | resize | 33.1375 | hidden | hidden | 268 | no | grid `48px 268px 44px` |

### Breakpoint transitions (resize)

| Width | Observed |
|-------|----------|
| 767 | Mobile grid `48px 660px 44px`; left/right desktop rails `display:none`; icon rail visible |
| 768 | Tablet flex; left `176`; right hidden; icon hidden |
| 1023 | Tablet flex; left `176`; right hidden; `min-width: 1024px` false |
| 1024 | Desktop grid; settled collapsed `32 / 32` |
| 1278 | Band true; collapsed `32` |
| 1279 requested | `innerWidth 1279`, but `(max-width: 1279px)` was **false** and `(max-width: 1280px)` **true**. Rails stayed expanded `254`. See limitations. |
| 1280 | Band false; expanded `254` |

Fresh load at 1024 settled collapsed. First observable pre-JS layout was **UNVERIFIED** because early instrumentation did not survive reload.

Header height is **90px** only at `lg+`. Below `lg` the placeholder header shrinks to content height (`38.6625` tablet, `33.1375` mobile).

Evidence: [`evidence/04b/b04-1024-collapsed.png`](evidence/04b/b04-1024-collapsed.png), [`evidence/04b/b04-768-tablet.png`](evidence/04b/b04-768-tablet.png), [`evidence/04b/b04-390-mobile.png`](evidence/04b/b04-390-mobile.png).

---

## 4. B04-01 through B04-18 Results

### B04-01 — Left/right vertical scrollbars

- **Viewport:** 1920×1080
- **Preconditions:** expanded rails; left and right `SbScrollArea` overflowing
- **Actions:** measure track, thumb, padding, content edge, gap
- **Expected:** thickness 4px; gap 3px (owner requirement)
- **Actual:**
  - Left track `4 × 974`, thumb `4 × 510.8625`
  - Right track `4 × 974`, thumb `4 × 823.5`
  - Viewport padding-right `5.44px`
  - Content right to bar left: **1.4375px** both rails
  - Thumb `::before` hit area `min-width/min-height: 20px`
- **Result:** **FAIL** on gap. Thickness **PASS**.
- **Findings:** LAY-002, LAY-003, DS-011
- **Evidence:** CDP boxes at 1920; left bar `left 263.4375–267.4375`

### B04-02 — Horizontal game strip

- **Viewport:** 1920×1080
- **Preconditions:** game strip overflowing (`scrollWidth 1774`, `clientWidth 1365`)
- **Actions:** measure horizontal track and gap
- **Expected:** height 4px; gap 3px
- **Actual:** track height **4**; thumb height **4**, width `1050.2875`; viewport padding-bottom `5.44px`; content bottom to bar top **1.4375px**
- **Result:** **FAIL** on gap. Thickness **PASS**.
- **Findings:** LAY-002, LAY-003, DS-011

### B04-03 — Collapsed rail width

- **Viewport:** 1280×720 user collapse, and 1024×768 auto-collapse
- **Expected:** 32px current layout contract
- **Actual:** left and right **32**; grid tracks `32px`
- **Result:** **PASS**
- **Findings:** LAY-019
- **Evidence:** [`evidence/04b/b04-1024-collapsed.png`](evidence/04b/b04-1024-collapsed.png)

### B04-04 — Auto-collapse band

- **Viewports:** 1024×768, 1278, 1279 requested, 1280×720
- **Expected:** 1024–1279 collapsed after settle; ≥1280 expanded unless user collapsed
- **Actual:**
  - 1024 settle: collapsed 32/32
  - 1278: collapsed
  - 1279 requested: media query behaved as width 1280; expanded
  - 1280: expanded
  - Manual collapse at 1280, then 1278, then 1440: left returned to expanded 254
  - First paint: **UNVERIFIED**
- **Result:** settled band behaviour **OBSERVED**. First paint **UNVERIFIED**. Manual preference **not preserved** across band exit.
- **Findings:** LAY-005, LAY-006, ARCH-008

### B04-05 — Header and sticky

- **Viewport:** 1920×1080
- **Expected:** sticky top = header + 8px; no overlap/clip
- **Actual:**
  - Header box `0,0,1904.8×90`
  - `--site-header-actual-height: 90px`
  - Left/right sticky top **98** at scrollY 0, 732.8, and 1464.8
  - Rail height **974**; bottom **1072**
  - No header overlap
  - STATISTICS/RESULTS initially at y `1868.25`, outside the rail viewport; after left-rail scroll `scrollTop 882.4` they were visible (`Statistics` y `994.65`, `Results` y `1030.65`)
- **Result:** **PASS**
- **Findings:** LAY-009

### B04-06 — Column gaps

- **Viewport:** 1920×1080
- **Expected:** record visible gaps; fail only on overlap
- **Actual visible gap** `main.left - left.right` and `right.left - main.right`:
  - Both expanded: **8** / **8**
  - Left collapsed: **8** / **8**
  - Right collapsed: **8** / **8**
  - Both collapsed: **8** / **8**
- Grid tracks remained 8px. No overlap.
- Scrollbars sit on the rail edge and extend into the 8px gutter / outer padding. See Section 6.
- **Result:** **OBSERVED**. No overlap.
- **Findings:** LAY-010, LAY-011

### B04-07 — `SbButton` small height

- **Viewport:** 1920×1080
- **Expected:** 32px lock unless approved exception — exception not confirmed
- **Actual:** “Add to bet slip” and “Free download” height **28**
- **Result:** **OBSERVED**
- **Findings:** DS-009

### B04-08 — `text-lg`

- **Viewport:** 1920×1080
- **Expected:** 16px lock or recorded exception
- **Actual:** game-card labels (`1xGames`, `Crash`, …) **18px**; clear-slip `?` **18px**
- **Result:** **OBSERVED**
- **Findings:** DS-008

### B04-09 — Clear-slip modal

- **Viewport:** 1920×1080
- **Preconditions:** 4 slip selections; dialog opened
- **Expected:** inspected 304×292 if still required — still an open lock
- **Actual:** panel **312.7375 × 211.9**; overlay `1904.8 × 1080`; Clear/Cancel buttons **32** high
- **Result:** **OBSERVED**
- **Findings:** DS-012
- **Evidence:** [`evidence/04b/b04-clear-modal.png`](evidence/04b/b04-clear-modal.png) (pane crop; modal not fully in pane)

### B04-10 — Skeletons

- **Preconditions:** looked for a route, query, or fixture that sets `sidebarState`
- **Actual:** `/` and `/en/live/ind-sl-odi-2` render loaded sidebars only
- **Result:** **BLOCKED**
- **Minimum future harness:** a non-production route or query that passes `sidebarState=loading|empty|error` without artificial delays
- **Findings:** LAY-013

### B04-11 — Route state

- **Viewport:** 1920×1080
- **Actions:** add 4 selections; save coupon; collapse left; open `/en/live/ind-sl-odi-2`; return `/`
- **Actual:**
  - Live page: slip empty; left expanded 254; coupon key still present
  - Home return: slip empty; left expanded
- **Result:** **OBSERVED**. Persistence requirement not confirmed, so reset is not classified as a defect.
- **Findings:** ARCH-012

### B04-12 — Promo hydration

- **Viewport:** 1920×1080
- **Actions:** confirm promo visible; dismiss; reload
- **Actual:**
  - After dismiss, promo gone; `sportbook:betting-panel-app-promo:dismissed=1`
  - Reload: Next.js overlay **Recoverable Error / Hydration failed**
  - Diff text: server rendered `section data-region="betting-panel-mobile-app"`; client omitted it
  - Fetched HTML still contained the promo; client DOM did not
- **Result:** **FAIL**
- **Findings:** ARCH-009, LAY-020
- **Evidence:** overlay text via CDP; [`evidence/04b/b04-hydration-overlay.png`](evidence/04b/b04-hydration-overlay.png)

### B04-13 — Hover colour

- **Viewport:** 1920×1080
- **Actions:** idle measure, then `CSS.forcePseudoState` hover on Collapse block
- **Actual:** idle `rgb(32, 85, 131)` = `#205583`; hover `rgb(36, 96, 148)` = `#246094`; primitive `--palette-primary-emphasis: #246094`
- **Result:** **OBSERVED**. `#2c77ba` was not the rendered hover colour. Authority remains open.
- **Findings:** DS-007

### B04-14 — Tablet contract

- **Viewport:** 768×1024
- **Actual:** left **176**; right `display:none`; bottom bar `display:flex`, height **53.9375**; Register visible; header **38.6625**
- **Result:** **OBSERVED** current contract. Reference tablet match not claimed.
- **Findings:** LAY-018
- **Evidence:** [`evidence/04b/b04-768-tablet.png`](evidence/04b/b04-768-tablet.png)

### B04-15 — Mobile contract

- **Viewports:** 390×844 and 360×800
- **Actual:** icon rail **48**; edge rail **44**; desktop rails hidden; Registration edge control present; no document overflow-x
- **Result:** **OBSERVED** current contract
- **Findings:** LAY-001, LAY-017
- **Evidence:** [`evidence/04b/b04-390-mobile.png`](evidence/04b/b04-390-mobile.png)

### B04-16 — Nested bet-slip scroll

- **Viewport:** 1920×1080
- **Preconditions:** 4 selections
- **Actual:**
  - Right rail viewport `scrollHeight 1201` / `clientHeight 974`, bar 4px, gap 1.4375
  - Inner bet-slip viewport `864` / `734`, bar 4px, gap 1.4375
  - Empty inner slip previously did **not** overflow (`344/344`, padding 0, no bar)
- **Result:** **OBSERVED** nested dual scroll. Not classified unusable from this pass.
- **Findings:** LAY-012
- **Evidence:** [`evidence/04b/b04-1920-filled-slip.png`](evidence/04b/b04-1920-filled-slip.png)

### B04-17 — Bounded iframe

- **Host:** temporary same-origin iframe created in the browser, not as a project file
- **Actual 1280×720 iframe:** inner `1280×720`; header 90; rails 254 expanded; sticky; no overflow-x
- **1024×600 after 1s:** collapsed 32/32
- **768×900:** left 176; right hidden; header 38.6625
- **390×844:** icon 48; header 33.1375; header var `33px`
- **Result:** **PASS** for bounded iframe following iframe viewport
- **Findings:** LAY-008, LAY-016
- **Evidence:** [`evidence/04b/b04-iframe-host.png`](evidence/04b/b04-iframe-host.png)

### B04-18 — 767/768 swap

- **Actual:** 767 mobile rails; 768 tablet sidebar 176; never both desktop+mobile left nav
- **Result:** **PASS**
- **Findings:** LAY-001

---

## 5. Actual Scrollbar Measurements

Root font size **16px**. Tokens: size `.25rem`, gap `.09rem`.

### Overflowing vertical — left sidebar @ 1920

| Metric | Raw value |
|--------|-----------|
| Track width | 4 |
| Thumb | 4 × 510.8625183105469 |
| Viewport padding-right | 5.44px |
| Content right | 262 |
| Bar left | 263.4375 |
| Content-to-bar gap | **1.4375** |
| Root margin-right | -5.44px |
| Root width | 259.4375 vs sidebar 254 |
| scrollHeight / clientHeight | 1857 / 974 |
| scrollWidth / clientWidth | 259 / 259 |

### Overflowing vertical — right rail @ 1920 empty+promo

| Metric | Raw value |
|--------|-----------|
| Track width | 4 |
| Thumb | 4 × 823.5 |
| Padding-right | 5.44px |
| Content right | 1895.362548828125 |
| Bar left | 1896.800048828125 |
| Gap | **1.4375** |
| Root margin-right | **-4px** (not size+gap) |
| scrollHeight / clientHeight | 1152 / 974 |

### Horizontal game strip

| Metric | Raw value |
|--------|-----------|
| Track height | 4 |
| Thumb | 1050.2874755859375 × 4 |
| Padding-bottom | 5.44px |
| Content bottom | 470.9375 |
| Bar top | 472.375 |
| Gap | **1.4375015497207642** |
| scrollWidth / clientWidth | 1774 / 1365 |

### Non-overflow cases

| Surface | Condition |
|---------|-----------|
| Inner empty bet slip | `scrollHeight 344` / `clientHeight 344`; padding 0; no bar |
| Odds-change list | height 90.1; not overflowing; no bar |
| Markets drawer | max-height 850; content height 390.825; not overflowing; no bar |
| Collapsed left | scrollbar hidden by class; not remeasured as a visible bar |

Hit area: thumb `::before` **20×20**. That is pointer geometry, not visible thickness.

Required 3px gap was **not** observed on any overflowing `SbScrollArea`.

---

## 6. Column Spacing Measurements

1920×1080, document client width 1905.

Expanded both rails:

| Anchor | x |
|--------|---|
| Grid padding left | 8 |
| Left sidebar | 8 → 262 (254) |
| Main | 270 → 1634.8 (1364.8) |
| Right rail | 1642.8 → 1896.8 (254) |
| Grid padding right | 8 |
| Left visible gap | **8** |
| Right visible gap | **8** |

Left scrollbar occupies `263.4375–267.4375`, which is **1.4375px** inside the 8px gutter that starts at 262.

Right rail box ends at 1896.8. Right scrollbar occupies `1896.8–1900.8`, extending **4px** into the 8px outer padding because the right root uses `margin-right: -4px` while padding is `5.44px`.

Collapsed combinations kept **8px** visible gaps from rail box to main. Negative margins and scrollbar overflow mean the **visible content-edge gap is not automatically equal to the 8px track**. The 8px figure above is rail-box to main-box, not content-to-content after scrollbar reserve.

Grid computed columns expanded: `254px 8px 1364.8px 8px 254px`.

---

## 7. Responsive Behaviour

- `<768`: icon rail + main + edge rail. Confirmed at 360, 390, 767.
- `768–1023`: left 176, no desktop right rail, tablet bottom bar. Confirmed at 768 and 1023.
- `≥1024`: 5-track grid. Confirmed at 1024, 1280, 1366, 1440, 1920.
- Auto-collapse after settle: 1024 and 1278 collapsed; 1280+ expanded.
- Resize 1024 immediate sample already showed collapsed 32/32. That is settled-or-near-settled, not first paint.
- No document horizontal overflow at the tested widths.
- Tablet left sidebar height equalled main content height (`2993.66` at 768×1024), unlike desktop sticky max-height. OBSERVED interim tablet contract.

---

## 8. Skeleton Verification

**BLOCKED.** Current pages do not pass `sidebarState`. Loading/error/empty-success skeletons were not rendered, so bounding-box comparison was not possible.

Do not treat source inspection as skeleton verification.

Minimum future harness: expose `loaded | loading | empty | error` without changing production data timing.

Live route `Suspense fallback={null}` was not separately timed. Live page eventually rendered `India vs Sri Lanka`. Layout-shift from the null fallback remains **UNVERIFIED**.

---

## 9. Hydration and State Results

### Promo hydration — FAIL

Dismiss + reload produced:

```text
Recoverable Error
Hydration failed because the server rendered HTML didn't match the client.
...
- <section
- data-region="betting-panel-mobile-app"
```

Server HTML still contained the promo. Client DOM did not. This confirms ARCH-009 / LAY-020.

### Coupon

Save wrote `sportbook:coupon:v1` with 4 selections. After navigation the key remained. In-memory slip did not restore automatically. Load-tab restore was not fully exercised after the hydration overlay.

### Route state — OBSERVED

Home → live → home reset slip selections and left collapse. Sports filter persistence was not independently confirmed.

---

## 10. Iframe Verification

| Case | Result |
|------|--------|
| Local framing headers | No `X-Frame-Options`, no CSP on `HEAD /` |
| `about:blank` host + iframe `127.0.0.1:3001` | App rendered visually. Inner DOM inaccessible (`origin null`) |
| Same-origin host, one iframe 1280×720 | Inner viewport matched iframe; desktop layout |
| Same-origin resize 1024 / 768 / 390 | Layout followed iframe width after settle |
| Two iframe documents at 640 | Each had its own document, one grid, mobile icon rail, header var `33px` |
| Multiple mounts in one document | **UNVERIFIED** — cannot create without source changes |
| Production embed policy | **UNVERIFIED** |
| Cross-origin `localhost` vs `127.0.0.1` inner measure | Not completed after visual `about:blank` frame success |

Iframe `100vh` resolved to iframe height: 1280×720 rails used header 90 and sticky. No host-header leak observed.

At 1024 iframe resize, a 400ms sample still showed expanded rails; after 1000ms they were collapsed. Iframe resize can lag the standalone resize path.

---

## 11. Design-System Runtime Findings

| ID | Selector / surface | Computed | Notes |
|----|--------------------|----------|-------|
| DS-007 | Collapse block hover | `#246094` | Idle `#205583`. `#2c77ba` not observed |
| DS-008 | `.text-lg` game labels and modal `?` | `18px` | Lock is 16px; approval unresolved |
| DS-009 | `h-7` small buttons | `28px` | 32px lock unresolved for `sm` |
| DS-011 | ScrollArea gap | `1.4375px` | Thickness `4px` matches |
| DS-012 | `.w-clear-modal` panel | `312.7375 × 211.9` | Inspected 304×292 not observed |

Collapse button height **32**. STATISTICS/RESULTS buttons **32**.

---

## 12. Interaction Issues

| Check | Result |
|-------|--------|
| Left hover-peek | `data-hover-peek=true`; panel width **254** while rail stayed **32** |
| Collapsed right Registration click | Expanded the rail to 254 rather than leaving a separate flyout open |
| Odds-change dropdown | Opened; list 229.525 × 90.1; not overflowing |
| Escape on odds-change | First Escape left `aria-expanded=true`; second Escape closed it |
| Time filter | Dropdown `238 × 138` at `16, 510.21`; submenu `272 × 79.1` at `253.2, 613.91`; not clipped at 1920 |
| Calendar grid | **UNVERIFIED** — `sb-calendar` did not mount in this pass |
| Clear-slip Escape | Closed dialog; 4 selections remained |
| Nested slip scroll | Dual overflowing scroll areas when slip filled |
| Mobile registration sheet | Dialog `390.4 × 376.4375`; Escape closed it |
| STATISTICS/RESULTS | Reachable after left-rail scroll |
| Tooltip edge cases | Not exhaustively measured |

Programmatic `scrollTop` on the Radix viewport did not stick; UI `scrollIntoView` did scroll the left rail.

---

## 13. Screenshot Evidence Index

Panel crops are supporting visuals only. CDP numbers are authoritative.

| File | What it shows |
|------|----------------|
| [`evidence/04b/b04-1920-home.png`](evidence/04b/b04-1920-home.png) | Desktop home pane crop |
| [`evidence/04b/b04-1366-home.png`](evidence/04b/b04-1366-home.png) | 1366 pane crop |
| [`evidence/04b/b04-1024-collapsed.png`](evidence/04b/b04-1024-collapsed.png) | Auto-collapsed 32px left rail |
| [`evidence/04b/b04-768-tablet.png`](evidence/04b/b04-768-tablet.png) | Tablet 176px sidebar, Register |
| [`evidence/04b/b04-390-mobile.png`](evidence/04b/b04-390-mobile.png) | Mobile icon + edge rails |
| [`evidence/04b/b04-390-registration-sheet.png`](evidence/04b/b04-390-registration-sheet.png) | Mobile registration sheet |
| [`evidence/04b/b04-1920-filled-slip.png`](evidence/04b/b04-1920-filled-slip.png) | Scrolled left rail / markets area |
| [`evidence/04b/b04-clear-modal.png`](evidence/04b/b04-clear-modal.png) | Clear-slip attempt pane crop |
| [`evidence/04b/b04-hydration-overlay.png`](evidence/04b/b04-hydration-overlay.png) | Post-reload home after promo dismiss |
| [`evidence/04b/b04-iframe-host.png`](evidence/04b/b04-iframe-host.png) | App rendered inside iframe |

### Reference comparison

| Reference | Comparability |
|-----------|----------------|
| [`references/desktop.png`](../../references/desktop.png) | 1920×6707 full-page capture, not a 1920×1080 viewport. App header is a 90px placeholder, not the reference chrome. |
| [`references/mobile.webp`](../../references/mobile.webp) | 728×12186 full-page capture. App mobile compare used 390×844 CSS px at DPR 1, not the reference file scale. |
| P8 crops | Not used as acceptance. No P8 task marked ACCEPTED. |

No visual similarity scores were calculated.

Structural differences vs reference remain: placeholder header, mock data, tablet interim widths. Spacing mismatch confirmed for scrollbar gap. Colour/typography runtime notes: hover `#246094`, `text-lg` 18px.

---

## 14. Confirmed Defects

1. **Scrollbar gap 1.4375px vs required 3px** on overflowing left rail, right rail, filled bet slip, and horizontal game strip. Thickness 4px is confirmed. LAY-002 / DS-011.
2. **Promo hydration mismatch** after dismiss + reload. ARCH-009 / LAY-020.
3. **Betting-panel scrollbar compensation asymmetry:** right root margin `-4px` vs left `-5.44px`, with the right bar extending into outer padding. LAY-011. Visual severity OBSERVED; geometry confirmed.

Not classified as defects without owner approval:

- `text-lg` 18px
- `sm` button 28px
- clear-slip 312.74 × 211.9
- route state reset
- 8px visible rail-to-main gaps

---

## 15. Unverified or Blocked Scenarios

- First-paint / pre-hydration collapse and CLS. Early marks did not survive reload.
- B04-10 skeleton geometry: **BLOCKED**
- Live `Suspense fallback={null}` shift: **UNVERIFIED**
- Calendar day grid: **UNVERIFIED**
- Tooltip collision at viewport edges: not fully run
- Load-coupon UI restore after save: not completed after overlay
- Multiple Sportbook mounts in one document: **UNVERIFIED**
- Production iframe headers: **UNVERIFIED**
- 1279px requested width: media queries behaved as 1280 in this browser (`dpr 1.0000000149`). Treat 1279 boundary as **UNVERIFIED** pending a cleaner viewport.
- Reference pixel match: **UNVERIFIED** / not comparable as viewport screenshots
- Keyboard tab order beyond Escape checks: partial

---

## 16. Recommended Correction Priorities

Do not implement in this step.

1. Change scrollbar gap to a rendered **3px** and remeasure rails, slip, and game strip. Recheck left/right negative-margin math after the gap change.
2. Fix promo dismiss hydration so server and client agree on first paint.
3. Decide owner locks for `text-lg`, `sm` height, clear-slip size, and emphasis hover hex, then correct only approved mismatches.
4. Preserve or intentionally reset collapse/slip across route changes; current reset is observed, not yet a confirmed defect.
5. Add a skeleton test harness before claiming loading-layout match.
6. Keep iframe work on a bounded-height host contract. Scope document-global selectors before multi-mount embeds.
7. Re-test the 1279 boundary in a browser whose CSS viewport equals the requested width.

---

Step 04B verification complete. No implementation. No Step 04C or correction work started.
