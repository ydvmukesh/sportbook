# Step 06A.2 — Production Performance Measurement

| Field | Value |
|---|---|
| Date | 2026-12-20 |
| Mode | Laboratory measurement of the current working tree |
| Prior static audit | [06a1-static-performance.md](06a1-static-performance.md) M1–M18 and PERF-001–PERF-020 |
| Deliverables | This report and `docs/audit/evidence/06a2/` |
| Not claimed | Field Core Web Vitals, Lighthouse scores, improvement percentages |

Laboratory numbers below are not real-user field data. A single interaction duration is not an INP score.

---

## 1. Environment and Git baseline

Recorded at execution start, before the production build. Evidence: `docs/audit/evidence/06a2/baseline.json`.

| Item | Value |
|---|---|
| Commit | `54a1ae5c29f297732640e9c3afb5eefd082329d8` |
| Branch | `main` |
| Node | `v26.3.0` |
| npm | `11.16.0` |
| OS | Windows 11 Home Single Language `10.0.26300` |
| CPU | AMD Ryzen 5 4600H, 6 cores / 12 logical processors |
| RAM | 7,780,036 KiB total; 921,140 KiB free at baseline |
| Source files hashed | 122 files under `src/` (`ts`, `tsx`, `json`, `css`, `mjs`) |
| Source tree SHA-256 | `cadafaa51c88a9b5e938b7dafd64eab475fdf7d06348e10db88a1a99b94f613d` |
| Stale `.next/BUILD_ID` ignored | `vCeIZ0RSYlo95lpzNkl83` (2026-12-20 15:55:42) |
| Port 3000 | free |
| Port 3001 | existing `npm run dev` (node pid 2756), left running |
| Measurement browser | Cursor IDE browser, `Cursor/3.34.14 Chrome/150.0.7871.250 Electron/43.8.9` |
| Installed Chrome (not used) | `159.0.8154.110` |
| Browser version method | `Browser.getVersion` was denied; version taken from `navigator.userAgent` |
| Default viewport before emulation | 710×660, DPR 1.25 |
| CPU / network throttling | none |

### Working tree measured

This is not the committed `54a1ae5` tree and not the Step 06A.1 snapshot. Concurrent P8 work continued after 06A.1 and after the 06A.2 plan snapshot.

| Path | State | SHA-256 prefix | Bytes |
|---|---|---|---|
| `src/app/globals.css` | modified | `a9fa009c894da2cd` | 10,901 |
| `src/styles/tokens.css` | modified | `7e0beae465796ad8` | 8,913 |
| `src/components/bet-slip/bet-slip-panel.tsx` | modified | `3ac8b197e0d0a478` | 43,728 |
| `src/messages/en.json` | modified | `18faca2fe5e1e10b` | 26,841 |
| `src/components/bet-slip/baseline-odds-panel.tsx` | untracked | `5cf0a6c141cc7c6d` | 3,276 |
| `src/components/bet-slip/stake-settings-panel.tsx` | untracked, appeared after the plan snapshot | `f5144e4791f77862` | 2,998 |
| `src/components/ui/sb-checkbox.tsx` | untracked | `2479e44db50f4645` | 1,152 |
| `src/components/ui/sb-popover-card.tsx` | untracked | `4e938ef5e1ce17da` | 3,867 |
| `next.config.ts` | committed | `e82bae86a6e18d8f` | 326 |
| `package.json` | committed | `a40f4916e36c2a7a` | 2,111 |

Also dirty, not application runtime: `references/user-intake/manifest.json`, P8.34/P8.35/P8.36 intake images, and untracked `docs/`.

`git diff --stat` at baseline: 5 tracked files, 238 insertions, 79 deletions.

These hashes are the measurement baseline. They will be rechecked before the report is closed.

### Changes since the Step 06A.1 snapshot

06A.1 ended with P8.34 files plus `globals.css` / `tokens.css` popover keyframes. Since then the working tree also gained `sb-popover-card.tsx`, `sb-checkbox.tsx`, `stake-settings-panel.tsx`, a larger `bet-slip-panel.tsx` diff (228 changed lines vs 42 at the start of 06A.1), and a larger `en.json` (26,841 B vs 26,597 B). Measurements in this report apply only to the hashes above.

---

## 2. Production build results

Evidence: `docs/audit/evidence/06a2/build.log`, `docs/audit/evidence/06a2/build-inventory.json`.

| Item | Result |
|---|---|
| Command | `npm run build` |
| Exit code | 0 |
| Next.js | 16.5.1 (Turbopack) |
| Compile | 6.0s |
| TypeScript | 17.4s |
| Static pages | 5/5 in 1536ms |
| Fresh `BUILD_ID` | `uqlh9eStGA7qP92hLCtsk` (2026-12-20 18:16:27) |
| Flags printed | Cache Components enabled; Partial Prefetching enabled |
| Production server | `npx next start -p 3000`, Ready in 1054ms, pid 9204 |
| Dev server | port 3001 left running |
| `/` | HTTP 200 |
| `/en/live/ind-sl-odi-2` | HTTP 200 |

The build log route table does **not** print First Load JS sizes. Sizes below are emitted file bytes from the fresh `.next/static` tree. `.next/dev` files are excluded.

### M1 — Production route table and emitted JS

| Route | Build label |
|---|---|
| `/` | Static, prerendered |
| `/_not-found` | Static |
| `/en/live/[matchId]` | Partial Prerender |

| Emitted file | Bytes |
|---|---|
| `static/chunks/2cjtnc8ro6xsz.js` | 433,428 |
| `static/chunks/2n_x2qi7t-hbw.js` | 229,413 |
| `static/chunks/2l2el08-6a-k3.js` | 182,186 |
| `static/chunks/0cz1d0mv5g_q7.js` | 112,594 |
| `static/chunks/1xt7ni8k6v5g_.js` | 24,259 |
| `static/chunks/3-tnfsmfboyis.js` | 14,024 |
| `static/chunks/turbopack-2lihmh2pdnr2x.js` | 10,548 |
| build/ssg/middleware manifests | 219 + 115 + 96 |
| **All production JS files** | **1,006,882** across 10 files |

`build-manifest.json` lists the same `rootMainFiles` for `/` and `/en/live/[matchId]/page`: `1xt7ni8k6v5g_.js`, `2n_x2qi7t-hbw.js`, `2l2el08-6a-k3.js`, `turbopack-2lihmh2pdnr2x.js`. Polyfill file: `0cz1d0mv5g_q7.js`. Whether the 433,428 B chunk is requested on first load is a network question (M2/M4), not answered by the manifest alone.

Literal search of production JS: `DayPicker`, `sb_markets_drawer`, `BaselineOdds`, and `stake-settings` occur in `2cjtnc8ro6xsz.js`. `EventMarketsDrawer`, `CORE_MARKETS`, and `react-day-picker` were not found as literals (minification). This is attribution evidence only, not a recommendation to split.

### M18 — Compiled CSS

| File | Emitted bytes |
|---|---|
| `.next/static/chunks/1e9s_25ws2hmh.css` | **104,640** |

One production CSS chunk. Source `globals.css` is 10,901 B; emitted CSS is larger because Tailwind generates utilities. These are file bytes, not compressed transfer bytes.

### Shadow declaration in emitted CSS

Production CSS contains both declarations:

| Byte index | Declaration |
|---|---|
| 21445 | `--shadow-bet-slip-popover:var(--shadow-bet-slip-popover)` |
| 95351 | `--shadow-bet-slip-popover:0 .125rem .625rem #0003` |

The utility is `.shadow-bet-slip-popover{--tw-shadow:var(--shadow-bet-slip-popover);box-shadow:...}`. File order alone does not prove the computed value. Computed style is measured in section 7.

### HTML document size (not CDP)

PowerShell `Invoke-WebRequest` decoded body length: `/` 454,987 B; live route 307,124 B. These are decoded response lengths, not encoded network bytes, and they include RSC payload embedded in the HTML. CDP encoded sizes are in section 3.

---

## 3. Network and bundle measurements

Environment for this section: production `http://127.0.0.1:3000`, cache disabled for cold runs, no CPU or network throttling. Desktop viewport measured as 1920×1080, DPR 1.0000000149. Evidence: `docs/audit/evidence/06a2/network-load.json`.

`transferSize` is the Resource Timing transfer size and is larger than `encodedBodySize` by protocol overhead. HTML decoded size matches the earlier PowerShell body length. RSC bytes already inside the HTML are not counted again. Separate `?_rsc=` fetches are listed on their own.

`Page.addScriptToEvaluateOnNewDocument` did not leave the early collector on the navigated document. Load metrics below were read after navigation from Navigation Timing, Paint Timing, and Resource Timing.

### M2 — Initial JavaScript transfer on `/`

Cold desktop, three runs. Transfer totals were identical.

| Resource | Transfer B | Encoded B | Decoded B |
|---|---|---|---|
| `1xt7ni8k6v5g_.js` | 7,811 | 7,511 | 24,259 |
| `2n_x2qi7t-hbw.js` | 72,520 | 72,220 | 229,413 |
| `2l2el08-6a-k3.js` | 50,040 | 49,740 | 182,186 |
| `turbopack-2lihmh2pdnr2x.js` | 4,465 | 4,165 | 10,548 |
| `3-tnfsmfboyis.js` | 3,903 | 3,603 | 14,024 |
| `2cjtnc8ro6xsz.js` | 119,054 | 118,754 | 433,428 |
| **JS total** | **257,793** | **255,993** | **893,858** |

The 433,428 B chunk that contains `DayPicker`, `sb_markets_drawer`, `BaselineOdds`, and `stake-settings` **is requested on the initial `/` load**. Polyfill `0cz1d0mv5g_q7.js` was not in the cold resource list.

Warm desktop, three runs: JS transfer **0** (cached).

### M3 — `/` vs `/en/live/ind-sl-odi-2`

| Item | `/` cold | Live cold |
|---|---|---|
| HTML transfer | 37,147 | 35,871 / 35,885 / 35,888 |
| HTML encoded | 36,847 | 35,571 |
| HTML decoded | 454,987 | 307,124 |
| JS transfer | 257,793 | 257,793 |
| JS files | same 6 files | same 6 files |
| CSS transfer | 18,584 | 18,584 |
| Font transfer | 37,820 (1 file) | 54,812 (2 files) |
| Image transfer | 18,622 | 15,998 |
| Separate `_rsc` fetch transfer | 6,621 | 10,343 |
| Resource requests + document | 36–37 | 25 |
| DOM elements | 2,889 | 1,429 |
| Hero carousel | present, index 0, no image | absent |

Both routes download the same client JS set. The live HTML decoded body is smaller. Live requests an extra font file (see M17).

Cold `/` also issued prefetch-style `_rsc` fetches for `/?_rsc=…`, `/en/recommended`, `/en/upcoming`, `/en/period-1`, `/en/period-2`, and `/en/live/{cricket,football,tennis,basketball}`. Those fetches still transferred on warm reloads (about 300–1,783 B each).

### M4 — Cold `/` request inventory

Desktop cold run 1, cache disabled:

| Type | Count | Transfer B |
|---|---|---|
| Document | 1 | 37,147 |
| JS | 6 | 257,793 |
| CSS | 1 | 18,584 |
| Font | 1 | 37,820 |
| Image (SVG, `/_next/image`, mask) | 17 | 18,622 |
| `_rsc` fetch | 10 | 6,621 |

Images included 9 sport SVGs, `flag-in.svg`, `icon-settings.svg` (initiator `css`, mask), four crest optimizer URLs, `phone-qr-illustration.svg`, and `qr-android.svg`. The hero WebP was **not** requested during the initial load.

### M18 cross-check

Emitted CSS file 104,640 B. Cold CSS transfer 18,584 B, encoded 18,284 B.

---

## 4. Image and font measurements

### M5 — Hero and crests

Source hero file: 73,832 B, 1440×248. It is not requested while carousel index is 0.

| Viewport | Request start | Optimizer URL | Transfer B | Encoded B | Natural px | Rendered CSS px |
|---|---|---|---|---|---|---|
| Desktop 1920 DPR 1 | 9,538 ms | `w=1920&q=75` | 24,002 | 23,702 | 940×161 | 1365×248 |
| Mobile 390 DPR 2 | 9,465 ms | `w=828&q=75` | 9,684 | 9,384 | 390×67 | 298×248 |

On both viewports the hero image request started about 9.5 s after navigation, which is after the 8 s carousel interval, not at first paint. A later manual click to slide 2 found the image already complete.

The optimizer response is smaller in bytes than the 73,832 B source, and its natural pixel size is smaller than the rendered CSS box:
- Desktop: 940×161 natural vs 1365×248 rendered.
- Mobile DPR 2: 390×67 natural vs 298×248 rendered. At DPR 2 the rendered box is 596×496 device pixels, while the decoded image is 390×67.

Crests: source WebPs are 836–886 B and 16×16. The browser requested `/_next/image?...&w=32&q=75`. Encoded bodies were 320, 362, 368, and 374 B. Natural size stayed 16×16. Rendered size was 14×14 in the match list and 16×16 in express legs.

### M6 — Rendered dimensions

Sport icons render at 20×20 CSS px. Several of the same SVG URLs also appear at 0×0, consistent with a hidden duplicate rail. `flag-in.svg` renders at 14, 16, and 20 CSS px. QR illustration renders at 96×143 from a 125×186 natural SVG. These SVG requests are direct `/assets/...` URLs, not `/_next/image`.

### M17 — Fonts

| Route | woff2 requests | Transfer B |
|---|---|---|
| `/` cold | `c5f006ccf96c15fe-s.p.0a0h245ktd4x0.woff2` | 37,820 |
| Live cold | that file plus `2617c56fc138c6bf-s.42l_3z3944ji5.woff2` | 37,820 + 16,992 = 54,812 |

Home HTML preloads the first font (`link rel=preload as=font`). `document.fonts.status` was `loaded`. The FontFaceSet listed Roboto 400, 500, and 700, with one face per weight `loaded` and other subset faces `unloaded`. Only one woff2 was requested on `/`. Live requested a second woff2. Warm `/` font transfer was 0.

Emitted font files on disk: 9 woff2 files. Only the requested subset is transferred.

---

## 5. Page-load performance

All values are laboratory measurements on localhost with no throttling. They are not field Core Web Vitals. Three runs; median is the middle value.

### Desktop `/` cold, 1920×1080 DPR 1

| Run | TTFB ms | FCP ms | LCP ms | LCP element | CLS |
|---|---|---|---|---|---|
| 1 | 168.1 | 948 | 948 | `P`, registration legal text | 0.00116 |
| 2 | 28.5 | 1,244 | 1,244 | same `P` | 0.00116 |
| 3 | 18.9 | 2,040 | 2,040 | same `P` | 0.00116 |
| **Median** | **28.5** | **1,244** | **1,244** | | **0.00116** |

FCP and LCP varied widely across runs (948 to 2,040 ms) while transfer sizes stayed constant. Load-event end was earlier than FCP on runs 2 and 3 (336 ms and 274 ms). That ordering is recorded as measured; it is not reinterpreted.

A later LCP candidate appeared at 10,560 ms on the first long desktop session: the hero `IMG` via `/_next/image?...w=1920`, size 337,825. The initial LCP remained the registration paragraph until that image became larger.

### Desktop `/` warm

| Run | TTFB ms | FCP ms | HTML transfer B | JS/CSS/font transfer |
|---|---|---|---|---|
| 1 | 129.5 | 2,168 | 300 | 0 |
| 2 | 13.7 | 2,040 | 300 | 0 |
| 3 | 6.6 | 2,028 | 300 | 0 |
| **Median** | **13.7** | **2,040** | **300** | **0** |

Warm image transfer 3,900 B is 13 SVG revalidations at 300 B each, not full bodies. Warm `_rsc` fetches still transferred 6,621 B.

### Live `/en/live/ind-sl-odi-2` cold, desktop

| Run | TTFB ms | FCP ms | LCP ms | LCP element | CLS |
|---|---|---|---|---|---|
| 1 | 32.1 | 2,072 | 2,072 | `P`, registration legal text | 0.000049 |
| 2 | 136.3 | 2,220 | 2,220 | same | 0.000049 |
| 3 | 20.9 | 2,084 | 2,084 | same | 0.000049 |
| **Median** | **32.1** | **2,084** | **2,084** | | **0.000049** |

### Mobile `/` cold, 390×844 DPR 2

| Run | TTFB ms | FCP ms | LCP ms | LCP element | CLS |
|---|---|---|---|---|---|
| 1 | 87.2 | 1,892 | 1,892 | `H2` “NO RISK BET” | 0.00252 |
| 2 | 22.3 | 2,048 | 2,048 | same `H2` | 0 |
| 3 | 25.7 | 1,472 | 1,472 | same `H2` | 0.00252 |
| **Median** | **25.7** | **1,892** | **1,892** | | **0.00252** |

Mobile HTML/JS/CSS/font transfer matched desktop cold `/`. Image transfer was 14,284 B. DOM count was 2,885. Hero index was 0 and no hero image was present at collection time.

### M7 / M8 interpretation so far

Initial LCP is text, not the hero image, on both desktop and mobile. CLS during the sampled load window stayed far below 0.01. CLS across a full 8 s idle was not separately re-sampled after the late hero image on every run; the first desktop session that stayed open past the slide change recorded CLS 0.00116 with shift entries at 3,172 ms and 9,543 ms.

### M10 load long tasks

Desktop cold run 1 long tasks: 129, 128, 228, 151, 111, 123 ms. Run 2: 58, 64, 106, 149 ms. Run 3: 64, 70, 73 ms. Live cold run 1: 229 ms and 52 ms. These are load-time tasks, not interaction INP.

### M12 DOM

| State | Elements |
|---|---|
| Desktop `/` | 2,889 |
| Mobile `/` | 2,885 |
| Desktop live route | 1,429 |
| Markets drawer open | not yet recorded in this section |

---

## 6. Scroll and interaction performance

Production server, desktop 1920×1080 DPR 1 unless noted. Event Timing entries stayed empty after clicks, so interaction durations are **UNVERIFIED**. Long tasks and layout-shift entries were recorded. These durations are single laboratory interactions, not INP.

Evidence: `docs/audit/evidence/06a2/interactions.json`.

### M9 / M16 — Odds and bet slip

One odds click updated the slip (`Chemoil Advance Technologies`, odds `3.325`). Layout-shift entries after that click: 0.0168, 0.0034, 0.0142, 0.00002. Long tasks: 147, 72, 178 ms. Event Timing recorded no entries.

Ten distinct W1 selections were then added on a fresh `/` load. Slip count became 10. No long task was recorded during that sequence. Layout-shift entries: 0.0168 and 0. The 1,880 ms elapsed time includes intentional 120 ms gaps between clicks and is not an interaction duration. DOM after 10 selections: 3,082.

### M12 — Drawer

Opening “Show all markets” raised DOM from 2,872 to 3,127. Long tasks: 127 ms and 177 ms. Layout-shift entry: 0.0699.

### M15 — Scroll

Window scrolling worked (`scrollY` reached 1800; document height 3081). A scripted `requestAnimationFrame` scroll produced frame deltas from 63 ms to 1,007 ms and no long-task entries. Those deltas are **not** accepted as frame durations: the IDE browser did not deliver a steady animation cadence under CDP. Scroll-handler invocation counts and forced-reflow attribution are **UNVERIFIED**. No `getBoundingClientRect` call is treated as forced reflow.

### M14 / PERF-019 — Sidebar collapse

| Action | Measured settled state | Layout shift | Long tasks |
|---|---|---|---|
| Left collapse at 1920 | `data-left-collapsed=true`, sidebar width 32 px | 0.0964 | 88 ms, 60 ms |
| Right collapse at 1920 | `data-right-collapsed=true` | 0.0532 and 0.0027 | 255 ms, 192 ms |
| Width 1260, band query true | both rails collapsed, left width 32 px | not isolated | not isolated |
| Width 1024, band query true | both rails collapsed, left width 32 px | not isolated | not isolated |
| Return to 1280, band query false | both rails expanded, left width 254 px | not isolated | not isolated |

Requested width 1279 produced `innerWidth` 1279 and `clientWidth` 1264, but `matchMedia('(max-width: 1279px)')` was false and the auto-collapse band did not activate. The 1279 check is therefore recorded as not entering the band in this browser, not as a product failure. Width 1260 did enter the band.

`Tracing.start` returned success, but `Tracing.end` returned no trace stream. Layout/style attribution from a trace is **UNVERIFIED**. Cumulative `Performance.getMetrics` after the drawer was open included LayoutDuration 2.04 s and RecalcStyleDuration 2.31 s since navigation; those totals include earlier load and interaction work and are not assigned to one action.

### M10 interaction long tasks

Long tasks above 50 ms were observed on odds click, drawer open, and both sidebar collapses. The largest recorded interaction-adjacent task was 255 ms on betting-panel collapse.

---

## 7. React profiling

M11 was run only on the existing dev server `http://127.0.0.1:3001/`. These results are not production timings.

| Check | Result |
|---|---|
| `__REACT_DEVTOOLS_GLOBAL_HOOK__` | present |
| `renderers.size` | 0 |
| `onCommitFiberRoot` after one odds click | **2** commits |
| Component-level hotspot attribution | **UNVERIFIED** |

The commit counter observed two root commits for one selection. Which components rendered is unverified because no renderer was registered on the hook.

### Shadow token computed style

Opened the stake-row settings control on production `/` with a filled slip. The rendered card uses `shadow-bet-slip-popover`.

| Property | Computed value |
|---|---|
| `--shadow-bet-slip-popover` on `:root` | `0 .125rem .625rem #0003` |
| `--tw-shadow` on the card | `0 .125rem .625rem #0003` |
| `box-shadow` | includes `rgba(0, 0, 0, 0.2) 0px 2px 10px 0px` |

`0.125rem` is 2 px and `0.625rem` is 10 px. The circular `@theme` line `--shadow-bet-slip-popover: var(--shadow-bet-slip-popover)` is present in the emitted CSS, and the later token value `0 .125rem .625rem #0003` is also present. The computed shadow resolves to the intended value. No computed-style failure was measured. The declaration was not modified.

---

## 8. Route transitions

M13: from production `/`, the sidebar tree was expanded and the link to `/en/live/ind-sl-odi-2` was clicked.

| Item | Result |
|---|---|
| Resulting path | `/en/live/ind-sl-odi-2` |
| Heading | India vs Sri Lanka |
| RSC request | `/en/live/ind-sl-odi-2?_rsc=tsInCfw8mPrpDEzQ` |
| RSC transfer | 17,178 B |
| RSC duration | 238 ms |
| DOM after soft navigation | 4,359 |
| DOM after full live document load | 1,429 |
| Home hero still in DOM | yes |
| Home match dashboard still in DOM | yes |

Click-to-heading duration is **UNVERIFIED** because the timer included browser-tool latency. The RSC duration of 238 ms is the measured fetch time only.

After client navigation, home hero and dashboard nodes remained in the document together with the live heading. A full document load of the same live URL had 1,429 elements and no hero. Back navigation was not separately timed.

Prefetch `_rsc` requests listed in section 3 were observed on the home load. Their effect on the later click is not isolated.

---

## 9. Existing PERF findings verification

Production results apply to build `uqlh9eStGA7qP92hLCtsk`, created from source hash `cadafaa51c88a9b5e938b7dafd64eab475fdf7d06348e10db88a1a99b94f613d`. The working tree changed after that build. See section 11.

| ID | Classification | Measured result |
|---|---|---|
| PERF-001 | CONFIRMED BOTTLENECK | Initial LCP is text. Hero image is absent at index 0 and is requested about 9.5 s later. After the slide change, a later LCP candidate was the hero image. |
| PERF-002 | OPTIMIZATION OPPORTUNITY | Desktop optimizer response is 23,702 B encoded vs 73,832 B source, but natural size 940×161 is rendered at 1365×248. Mobile DPR 2 natural size 390×67 is rendered at 298×248 CSS px. Byte transfer is smaller than the source; pixel coverage is below the rendered box. |
| PERF-003 | ACCEPTABLE MEASURED BEHAVIOUR | Unreferenced SVGs were not requested on the measured loads. |
| PERF-004 | ACCEPTABLE MEASURED BEHAVIOUR | Crests used `/_next/image` `w=32&q=75`. Encoded bodies were 320–374 B, smaller than the 836–886 B sources. Four crest requests on cold `/`. |
| PERF-005 | ACCEPTABLE MEASURED BEHAVIOUR | Sport SVGs loaded directly. Cold desktop image transfer for the initial inventory was 18,622 B. |
| PERF-006 | INSUFFICIENT EVIDENCE | HTML decoded `/` is 454,987 B and includes embedded RSC data. A separate split of sports-menu bytes inside that document was not isolated. |
| PERF-007 | INSUFFICIENT EVIDENCE | Initial JS decoded total is 893,858 B across 6 files. The catalog’s share of that JS was not isolated. |
| PERF-008 | UNVERIFIED | Scroll ran, but handler counts, frame duration, and forced layout were not reliably measured. |
| PERF-009 | UNVERIFIED | Collapsed-edge scroll path was not isolated. Betting-panel collapse itself produced long tasks of 255 ms and 192 ms. |
| PERF-010 | INSUFFICIENT EVIDENCE | One odds click produced layout shifts and long tasks, and the slip updated. React commit count on dev was 2, but component fan-out was not attributed. |
| PERF-011 | UNVERIFIED | Tooltip instance cost was not isolated. |
| PERF-012 | CONFIRMED BOTTLENECK | The 433,428 B decoded / 119,054 B transfer chunk containing drawer and calendar markers is requested on the initial `/` load. |
| PERF-013 | INSUFFICIENT EVIDENCE | Slip reached 10 selections with no long task in that sequence. Animation frame cost was not measured. |
| PERF-014 | ACCEPTABLE MEASURED BEHAVIOUR | No measurement contradicted the static shadow/gradient assessment. |
| PERF-015 | ACCEPTABLE MEASURED BEHAVIOUR | `/` transferred one preloaded woff2, 37,820 B. Live transferred a second font, 16,992 B. |
| PERF-016 | ACCEPTABLE MEASURED BEHAVIOUR | `icon-settings.svg` was requested on cold `/` as a CSS-initiated resource, transfer 1,078 B. No late-paint measurement was isolated. |
| PERF-017 | INSUFFICIENT EVIDENCE | Soft navigation fetched an RSC payload of 17,178 B in 238 ms. Cache effectiveness beyond that fetch was not isolated. |
| PERF-018 | ACCEPTABLE MEASURED BEHAVIOUR | No dependency was shown to dominate independently of the measured initial JS total. |
| PERF-019 | OPTIMIZATION OPPORTUNITY | Collapse changes layout: left collapse shift 0.0964, right collapse shifts 0.0532 and 0.0027, with long tasks. Auto-collapse worked at 1260 and 1024 and reversed at 1280. |
| PERF-020 | INSUFFICIENT EVIDENCE | Desktop DOM is 2,889 on `/` and 3,127 with one markets drawer open. No production-sized feed was measured. |

Shadow declaration: computed style resolved correctly. Not a performance finding.

---

## 10. Prioritized optimization opportunities

Only items with a measured cost or a measured rendering risk are listed. No improvement percentage is claimed.

1. **PERF-001 / PERF-002 — hero image timing and pixel size.** The image is not part of first paint, then loads at about 9.5 s. The optimizer output is smaller in bytes than the source, but its natural pixel size is below the rendered box on both measured viewports. Any change to carousel order, `priority`, or image sizing needs a visual check against the reference. Do not recompress from this report alone.
2. **PERF-012 — initial chunk includes drawer and calendar code.** The chunk is on the first `/` load: 119,054 B transfer, 433,428 B decoded. A split is justified only as a candidate for a later change, after confirming the user-visible cost of loading that chunk up front. This report does not implement it.
3. **PERF-019 — collapse layout shifts and long tasks.** Measured shifts are 0.0964 left and 0.0532 right, with long tasks up to 255 ms. The visual collapse behavior is locked; any change needs a layout check.
4. **Soft navigation retained the previous page DOM.** After clicking through to the live route, DOM count was 4,359 and the home hero and dashboard were still present, versus 1,429 elements on a full live load. This is a measured observation for PERF-017 follow-up, not a confirmed leak.

No change is recommended for crest optimizer bytes, font loading on `/`, or the shadow token.

---

## 11. Blockers and limitations

1. Laboratory localhost measurements only. Not field Core Web Vitals. No Lighthouse run. No throttling.
2. Browser is Cursor Electron Chrome 150, not installed Chrome 159. `Browser.getVersion` was denied.
3. Early `addScriptToEvaluateOnNewDocument` instrumentation did not survive navigation. LCP and CLS were collected with buffered observers after load.
4. Event Timing recorded no entries, so M9 interaction durations are UNVERIFIED.
5. Scripted scroll frame deltas were discarded as measurement artifacts. M15 frame duration, handler counts, and forced reflow are UNVERIFIED.
6. `Tracing.end` returned no stream. Trace-based layout attribution is UNVERIFIED.
7. React component hotspots are UNVERIFIED. Dev commit count is not a production timing.
8. Requested viewport 1279 did not match the 1279 px media query in this browser. Auto-collapse was confirmed at 1260 instead.
9. **Source drift after the production build.** End-of-step source hash is `002eda8620379addf79ae46873634217545dda825f7e1c74b177fefd3df0f764`, not the baseline `cadafaa51c88a9b5e938b7dafd64eab475fdf7d06348e10db88a1a99b94f613d`. Files changed after the build include `bet-slip-panel.tsx` (mtime 12:50:49Z), `sb-popover-card.tsx` (12:48:18Z), `stake-settings-panel.tsx` (12:52:54Z), and `left-sidebar-sports-tree.tsx` (12:53:50Z). The production server kept serving build `uqlh9eStGA7qP92hLCtsk`. Those later edits were not rebuilt and are not part of the production measurements. Dev profiling on port 3001 happened after the drift and may include the newer tree.
10. Playwright was not used. CDP collected the results above.
11. Free RAM at baseline was about 0.9 GB. Timing variance across the three cold runs may include machine load. Transfer sizes were stable.
12. This audit did not modify application source. The production server on port 3000 and the existing dev server on port 3001 were left running.

---

## 12. Evidence index

| Evidence | Path |
|---|---|
| Baseline | `docs/audit/evidence/06a2/baseline.json` |
| Build log | `docs/audit/evidence/06a2/build.log` |
| Build inventory | `docs/audit/evidence/06a2/build-inventory.json` |
| Network and page load | `docs/audit/evidence/06a2/network-load.json` |
| Interactions | `docs/audit/evidence/06a2/interactions.json` |
| Production CSS | `.next/static/chunks/1e9s_25ws2hmh.css` from build `uqlh9eStGA7qP92hLCtsk` |
| Build manifest | `.next/build-manifest.json` |

Final git status still shows the user’s concurrent application edits, including the post-build drift files, plus untracked `docs/`. HEAD remains `54a1ae5c29f297732640e9c3afb5eefd082329d8` on `main`.

**END OF STEP 06A.2 REPORT.**




