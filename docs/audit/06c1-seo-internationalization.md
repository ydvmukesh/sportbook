# Step 06C.1 — Technical SEO and Internationalization Audit

**Report date:** 2026-12-20  
**Repository:** `D:\Work\office\sportbook`  
**Baseline commit:** `c63a85de803924c6d031427099c19e3f9dbbd708`  
**Branch:** `main`  
**Stage:** read-only SEO / i18n review — no application, metadata, translation, routing, build, browser, or commit changes

This report continues from:

- [`docs/audit/01-project-discovery.md`](01-project-discovery.md) route inventory
- [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md) ARCH-019
- [`docs/audit/05-data-api-readiness.md`](05-data-api-readiness.md) locale / branding notes
- [`docs/audit/06a1-static-performance.md`](06a1-static-performance.md) PERF-007
- [`docs/audit/06b-security-production-readiness.md`](06b-security-production-readiness.md) route error files and iframe evidence

Architecture, data, performance, and security audits are reused, not repeated. No SEO score or translation-coverage percentage is claimed.

**Owner-confirmed constraints for this step**

- English-only frontend. Backend API integration is deferred.
- Future multi-brand, multi-website, standalone, and iframe use are evaluation targets, not current implementation work.
- Do not assume every page should be indexed.
- Do not invent domains, client names, or additional languages.
- Do not install i18n libraries or create a metadata abstraction.

---

## 1. Executive summary

Sportbook currently exposes two App Router pages: `/` and `/en/live/[matchId]`. Both inherit one hardcoded root metadata object: title `Sportbook`, description `Sportbook application`. There is no `generateMetadata`, `metadataBase`, title template, canonical, robots directive, Open Graph, or Twitter card. `html` is `lang="en"`. No `robots.txt` or `sitemap.xml` exists.

That metadata set is enough for local visual-clone work. It is not a public-site SEO configuration. Indexing ownership is undecided, especially if the app is later embedded. This audit does not recommend automatic index or noindex.

Internationalization is a single English catalog. [`src/lib/i18n.ts`](../../src/lib/i18n.ts) flattens [`src/messages/en.json`](../../src/messages/en.json) and `t(locale, key)` returns the raw key when a string is missing. Most UI copy already goes through `t()`. Adding a second language would still require locale typing, catalogs, repositories, routing, `html lang`, and formatters. Component call sites already pass `locale` and keys, so a second language would not require rewriting every label by hand, but it would require widespread locale plumbing.

Material findings:

1. **SEO-001** — Both routes share the same root title and description. Live match pages do not set match-specific metadata.
2. **SEO-002** — No robots, sitemap, canonical, or social metadata. Current relevance is low for mock/dev; this becomes a production-readiness item before public indexing.
3. **SEO-003** — Home has `main#main-content` and a skip link, but no `h1`. The live route has an `h1`.
4. **SEO-004** — Several crawlable internal links point at paths with no page, including toolbar tabs and Statistics / Results. `/en/live/cricket` is captured by `[matchId]` and renders the unknown-id fallback instead of `notFound()`.
5. **SEO-005** — Brand, favicon, and metadata are not centrally configurable. A domain or brand change would require editing layout metadata and catalog/UI strings.
6. **I18N-001** — `sports-menu.json` uses `sidebar.normal.statusT20` and `sidebar.normal.statusT10`, which are absent from `en.json`. The UI therefore shows the raw keys.
7. **I18N-002** — `t()` is not key-typed and falls back to the key string. Missing keys can reach user-facing UI.
8. **I18N-003** — Hardcoded locale `"en"` (ARCH-019) remains suitable for the current English-only scope.
9. **I18N-004** — Date, calendar, odds, and currency formatting are English/INR hardcoded or use mixed `en-GB` / `en-US` / numeric `DD/MM` vs `MM/DD` patterns.

No fixes were implemented. The only write from this step is this report.

---

## 2. Git baseline and scope

Recorded at execution start. User working-tree edits were preserved and not modified.

| Item | Value |
|---|---|
| Commit | `c63a85de803924c6d031427099c19e3f9dbbd708` |
| Branch | `main` |
| Latest commit subject | `add comprehensive project audit and architecture reports (Steps 01-06)` |
| Working tree | Modified: `left-sidebar-live-menu-header.tsx`, `left-sidebar-shell.tsx`, `left-sidebar-sports-tree.tsx`, `sidebar-sport-icon.tsx` |
| Diff stat vs `c63a85d` | 4 files, 20 insertions, 49 deletions |
| Untracked | `docs/audit/06b-security-production-readiness.md` |

### Working-tree differences preserved

These edits are concurrent user work. They are visual/class changes, not SEO or i18n control changes.

| Path | Observed change |
|---|---|
| `left-sidebar-live-menu-header.tsx` | Collapse-all icon class/stroke; header action gap |
| `left-sidebar-shell.tsx` | Adds `text-text-primary` on `left-sidebar-body` |
| `sidebar-sport-icon.tsx` | Removes `text-nav-mid` from the player icon |
| `left-sidebar-sports-tree.tsx` | Section-header and sport-row tone classes |

### In scope

- Actual routes, metadata, crawl files, headings, links, images
- Multi-brand and standalone/iframe SEO ownership
- Translation catalog, `t()`, coverage searches, type safety, formatting
- PERF-007 reuse with a current importer/size recount

### Out of scope

- Application, metadata, translation, URL, or rule edits
- Build, browser, Playwright, dependency install, commits
- Repeating architecture, data, performance, or security audits
- Invented domains, languages, SEO scores, or coverage percentages

### Method limits

- Static file review plus reused prior reports
- Rendering mode (static vs dynamic) was not confirmed with a production build
- Unused-key candidates come from exact string search under `src/`, excluding `en.json`. Tests were not searched. Dynamic keys are accounted for separately
- No secret values were involved

---

## 3. Route-by-route SEO inventory

Actual application routes are `/` and `/en/live/[matchId]`. Step 01 already recorded that pair. No other `page.tsx` exists under `src/app`.

Current mock/frontend development does not require public indexing. Future public production would need an owner indexing decision before robots, canonical, or sitemap work.

### 3.1 `/`

| Field | Observed |
|---|---|
| Path | `/` |
| Purpose | Betting home: header, sidebars, hero, match dashboard, express panels |
| File | [`src/app/page.tsx`](../../src/app/page.tsx) |
| Rendering | Server Component. Calls `getHomePageData("en")`. No `dynamic`, `revalidate`, or `generateStaticParams`. Static vs dynamic output **UNVERIFIED** without a build. |
| Metadata source | Inherited from [`src/app/layout.tsx`](../../src/app/layout.tsx) lines 12–15. Page file exports no metadata. |
| Page title | `Sportbook` |
| Meta description | `Sportbook application` |
| Robots | none in metadata; no `robots.txt` |
| Canonical | none |
| Open Graph | none |
| Twitter card | none |
| Locale | hardcoded `"en"` at page line 5 |
| Language attribute | `html lang="en"` in root layout line 19 |
| Indexing intent | Not declared. Current clone/dev use does not require indexing. |
| Dynamic params | none |
| Headings | `main#main-content` exists. No `h1` on this route. Hero uses `h2` when no `imageSrc`. |
| Primary content | `SportbookShell` default main: hero + filtered dashboard |

### 3.2 `/en/live/[matchId]`

| Field | Observed |
|---|---|
| Path | `/en/live/[matchId]` |
| Purpose | Live match detail in the main column, same shell |
| File | [`src/app/en/live/[matchId]/page.tsx`](../../src/app/en/live/[matchId]/page.tsx) |
| Rendering | Server Component plus `Suspense fallback={null}`. Calls `getHomePageData("en")`. No `generateStaticParams`. |
| Metadata source | Same root metadata. No `generateMetadata`. Title does not include match name. |
| Page title | `Sportbook` (duplicate of home) |
| Meta description | `Sportbook application` (duplicate of home) |
| Robots / canonical / OG / Twitter | none |
| Locale | hardcoded `"en"` at page line 57. Path prefix `/en/` is a fixed segment, not a locale param. |
| Language attribute | `html lang="en"` |
| Indexing intent | Not declared. |
| Dynamic parameter handling | `matchId` is read from `params`. Lookup walks sports-menu nodes. Unknown ids do **not** call `notFound()`. [`LiveMatchDetailView`](../../src/components/dashboard/live-match-detail-view.tsx) lines 19–22 render `matchId` as title/home name. |
| Headings | `h1` shows match title or raw `matchId` (line 40) |
| Crawl note | Sidebar match cards link to `/en/live/${match.id}` ([`sport-championship-match-card.tsx`](../../src/components/layout/sport-championship-match-card.tsx) line 51). Toolbar sport chips link to `/en/live/cricket` and similar sport slugs, which this route treats as `matchId`. |

### 3.3 Non-routes that look like destinations

These paths appear in UI hrefs and have no `page.tsx`:

| Href | Source | Likely result |
|---|---|---|
| `/en/recommended`, `/en/upcoming`, `/en/period-1`, `/en/period-2` | [`match-dashboard-toolbar.tsx`](../../src/components/dashboard/match-dashboard-toolbar.tsx) lines 23–27 | No route. Default Next 404. No `not-found.tsx` (06B). |
| `/en/live/cricket` and other sport chips | same file lines 31–37 | Matches `[matchId]`, unknown-id fallback, not a sport listing |
| `/en/statistic`, `/en/results` | [`sports-menu-bottom-actions.tsx`](../../src/components/layout/sports-menu-bottom-actions.tsx) lines 8–9 | No route |
| `/download/apk`, `/download/ios` | mobile-app JSON | Click `preventDefault`; mock download |
| `#champ-*`, `#event-*` | favorite-bet widget, top competitions fallback | In-page hashes |

Dashboard event/champ anchors build hrefs such as `/${locale}/live/${sportId}/${slug}` and call `preventDefault`. Those paths also have no page. Because click is cancelled, they are mock interactions, not current navigation. The `href` remains in HTML.

### 3.4 Current vs future indexing

| Mode | Current requirement | Future public use |
|---|---|---|
| Local clone / P8 | Shared generic title is acceptable | Not sufficient if pages are public |
| Standalone public site | Not declared | Needs owner index policy, unique titles, canonical host |
| Iframe embed | Not declared | Host may own SEO; app URLs should not be auto-indexed |

---

## 4. Next.js metadata architecture

### 4.1 API usage

| Mechanism | Present |
|---|---|
| Root `export const metadata` | yes, [`layout.tsx`](../../src/app/layout.tsx) lines 12–15 |
| `generateMetadata` | no |
| Title template | no |
| `metadataBase` | no |
| Route-level overrides | no |
| Dynamic metadata | no |
| `app/favicon.ico` | yes |
| `icon` / `apple-icon` / `opengraph-image` files | no |
| `manifest` | no |

Both pages inherit the same title and description. That is duplicate metadata across `/` and every `/en/live/[matchId]` URL.

### 4.2 Hardcoded brand, domain, locale

| Value | Location |
|---|---|
| Title `Sportbook` | `layout.tsx` line 13 |
| Description `Sportbook application` | `layout.tsx` line 14 |
| Visible brand `Sportbook` | `en.json` `app.normal.brand`; rendered in shell header and mobile-app widget |
| Domain | none hardcoded in metadata. No `metadataBase`. |
| Locale | `html lang="en"`; pages request `"en"` |

No website domain is configured. Changing brand currently requires editing layout metadata and the catalog brand string. Changing domain has no metadata field to update, and also no canonical/OG URL to keep in sync.

### 4.3 Central configuration

Metadata is not centrally configurable. Step 05 already noted that `src/config/branding.ts` is planned and absent. This audit does not create a metadata abstraction. A later branding config is a CONDITIONAL IMPROVEMENT once a second brand or public host exists.

Favicon is the App Router default file `src/app/favicon.ico`. No alternate brand favicon path exists.

Social preview assets are absent. Hero WEBP is page content, not Open Graph metadata.

---

## 5. Technical SEO findings

Static review only. No crawl or Lighthouse run.

### 5.1 Crawl files and indexing controls

| Item | Observed |
|---|---|
| `robots.txt` | absent (`public/` and `src/app`) |
| `sitemap.xml` | absent |
| Canonical URLs | absent |
| `metadata.robots` | absent |
| Redirects in `next.config.ts` | none |
| Structured data | none. Not recommended: current pages are mock clone content, not verified public event pages. |

Absence of robots/sitemap is not a current clone defect. It is a PRODUCTION READINESS RISK before public standalone indexing.

### 5.2 Document structure

| Item | Observed |
|---|---|
| Skip link | [`skip-link.tsx`](../../src/components/a11y/skip-link.tsx) → `#main-content`, translated |
| Main landmark | [`sportbook-shell.tsx`](../../src/components/layout/sportbook-shell.tsx) lines 82–85 `main#main-content` |
| Home `h1` | none found in `src/` except live detail |
| Live `h1` | match title or raw `matchId` |
| Other headings | registration `h2`, hero `h2`, championship `h3`, express `h2`, dialogs/sheets `h2` |

Home heading hierarchy starts at `h2`/`h3` without a page `h1`. That is a CONFIRMED DEFECT for document outline. Current visual clone impact is low; public SEO/accessibility impact is higher.

### 5.3 Images

All inspected `next/image` / `<img>` `alt` values in `src/` are `alt=""`. Count of those `alt=""` occurrences: 10. Decorative treatment is plausible for flags, crests, QR, and sport icons. Hero image `alt=""` is paired with visually hidden title/subtitle text in [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx) lines 31–42. Whether that is sufficient for public image SEO is INSUFFICIENT EVIDENCE without a rendered accessibility/SEO review. This step did not run one.

### 5.4 Links, mock navigation, and crawlability

Intentional mock behavior, not automatically SEO defects:

- Championship and event anchors set `href` then `preventDefault` ([`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) lines 243–244; [`event-row.tsx`](../../src/components/dashboard/event-row.tsx) lines 104–105).
- Stream title and download links `preventDefault`.
- Registration legal links use `href="#"`.
- Registration submit is mock.

Crawlable links that do navigate or would navigate:

- Home ↔ live match cards (`/en/live/${match.id}`) are real `Link`s.
- Toolbar tabs and sport chips are real `Link`s to missing or mis-captured paths (SEO-004).
- Statistics / Results bottom actions are real hrefs to missing routes.
- Live detail back link goes to `/`.

Buttons used for odds, filters, and slip actions are application controls, not missing SEO links.

### 5.5 Missing or invalid match IDs

Unknown `matchId` still returns the live shell and echoes the id. There is no `notFound()`. Combined with sport-chip URLs such as `/en/live/football`, crawlers could index thin fallback pages if the site were public. Current clone relevance is moderate for in-app navigation; public relevance is higher.

### 5.6 Duplicate content

- Same title and description on every current URL.
- Home and live pages share header, sidebars, and right rail; only main content changes.
- `/en/live/cricket` vs a real match id can both render under the same route pattern.

Duplicate-content risk is real only if these URLs are public and indexable. That indexing decision is open.

### 5.7 Structured data

No JSON-LD. Sports event structured data is not recommended until pages show verified public event content and the owner chooses standalone indexing.

---

## 6. Multi-brand SEO readiness

Evaluation only. No domains or client names are assumed. No multi-tenant framework is proposed.

| Responsibility | Current source | Ready for a second brand? |
|---|---|---|
| Website name | Layout title `Sportbook`; catalog `app.normal.brand` | No. Two hardcoded sources can drift. |
| Brand logo | Header shows text brand, not a logo asset | No logo slot in metadata or a branding module |
| Domain | none | No `metadataBase` or canonical host |
| Metadata | Root layout only | Would require editing `layout.tsx` per deployment, or a later config |
| Favicon | `src/app/favicon.ico` | One file; no per-brand switch |
| Social sharing images | none | Nothing to swap |
| Default language | `en` hardcoded in layout, pages, repositories | English-only; not a per-site default |
| Indexing policy | undeclared | No per-site robots/canonical policy |
| Theme | `data-theme="default"` | Theme tokens exist; SEO metadata is not theme-aware |

Step 05 already classified brand strings as planned, not a multi-site contract. Reused here.

A branding configuration could later centralize name, metadata, favicon, default locale, and indexing flags. That is a CONDITIONAL IMPROVEMENT after a second brand or public host is confirmed. Current clone work does not need that module.

Changing website brand or domain today would require editing [`src/app/layout.tsx`](../../src/app/layout.tsx) and `app.normal.brand`, and replacing `favicon.ico`. Route files themselves do not contain titles, so route-file edits are not required for a title change. Live pages still would not get unique titles without new metadata on that route.

---

## 7. Standalone and iframe SEO strategy

Reuse Step 04B section 10 and Step 06B section 7. This step did not open a browser.

### 7.1 Modes

**A. Public standalone website**

The app is the public document. If the owner wants indexing, each public URL needs a unique title/description, canonical host, robots policy, and a decision on which mock or thin URLs stay out of the index. Unknown `matchId` fallbacks and missing-route links should not be public index targets.

**B. Embedded sportsbook whose host owns SEO**

The host page owns title, canonical, and indexing. The iframe document may still be crawled if the embed URL is public. This audit does **not** automatically recommend indexing iframe application URLs, and does **not** automatically recommend `noindex`. That depends on whether the embed URL is meant to be a public landing page.

**C. Hybrid standalone + embed**

Needs an explicit rule for which origin is canonical, whether embed responses send `noindex`, and whether standalone and embed share one metadata set.

### 7.2 Current evidence

- Standalone is the implemented path.
- Step 04B rendered the app in a same-origin iframe. Production embed policy is **UNVERIFIED**.
- Repository sets no robots metadata and no framing headers (06B SEC-001 / SEC-002).
- No parent bridge exists.

### 7.3 Configuration decisions required

1. Is any deployment public and indexable?
2. If embed is in scope, does the host or the app own indexing?
3. Should iframe document URLs be crawlable?
4. Canonical host / `metadataBase` for standalone.
5. Whether hybrid mode needs different robots metadata per mode.
6. Approved embed origins remain a 06B owner decision; they are not SEO hostnames invented here.

Until those decisions exist, indexing ownership is unresolved. Current mock/dev use can continue without robots files.

---

## 8. Internationalization architecture

### 8.1 Translation flow

```mermaid
flowchart LR
  catalog["src/messages/en.json"] --> flatten["i18n.ts buildCatalog"]
  flatten --> tFn["t(locale, key)"]
  pages["page.tsx / live page"] -->|"getHomePageData(\"en\")"| shell["SportbookShell locale"]
  dataKeys["JSON *Key fields"] --> tFn
  uiKeys["component literal keys"] --> tFn
  tFn --> ui["React text / aria / placeholder"]
```

1. [`src/messages/en.json`](../../src/messages/en.json) is the only catalog.
2. [`src/lib/i18n.ts`](../../src/lib/i18n.ts) imports it, flattens nested objects to dotted keys, and stores `catalogs.en`.
3. `t(locale, key)` returns `catalog[key] ?? key`.
4. Pages load `getHomePageData("en")`. Repositories throw if `locale !== "en"`.
5. Components receive `locale` and call `t(locale, key)` or `t(locale, item.labelKey)`.
6. JSON feeds store keys such as `team.normal.sydneyThunder`, not display English, with a few exceptions in section 9.

`i18n.ts` has no `"use client"` directive. It is imported by 58 modules under `src/`: 50 with `"use client"` and 8 without. Several of those 8 are imported by client parents, so they can still enter the client graph. PERF-007 already recorded catalog reachability from client chunks. This step does not remeasure network.

### 8.2 Locale model

| Item | Observed |
|---|---|
| `Locale` | `"en"` only ([`sportbook.ts`](../../src/types/sportbook.ts) line 1) |
| Locale routing | `/en/live/[matchId]` uses a fixed `en` segment. `/` has no locale prefix. There is no `[locale]` param. |
| Fallback | Missing key → raw key. No second catalog. |
| Interpolation | `t()` has none. One caller does `.replace("{count}", ...)` after lookup. |
| Pluralization | none. No `Intl.PluralRules`. |
| Language selector | none |
| HTML lang | `en` hardcoded |

ARCH-019 remains SUITABLE IMPLEMENTATION for current English-only scope.

### 8.3 Key organization

Catalog top-level groups include `common`, `app`, `nav`, `sidebar`, `signup`, `betSlip`, `match`, `hero`, and others. Nested `normal` / `success` / `error` / `validation` objects are the project convention. Empty `success` / `error` / `validation` objects exist; flatten skips them, so they add no keys.

USER-CORRECTIONS requires shared labels such as Previous / Next to use `common.normal.*`. `SbCarouselStepper` does that. Duplicate unused keys `bettingPanel.normal.favoriteBet.previous` / `next` still exist in the catalog.

### 8.4 Adding a second language

Call sites already pass `locale` into `t()`. A second language would still require:

- Widen `Locale`
- Add a catalog and repository data for that locale
- Stop hardcoding `"en"` in pages, layout `lang`, and repositories
- Decide locale routing (`/` vs `/en` vs `[locale]`)
- Locale-aware dates, calendar, and currency
- A missing-key policy that does not show raw keys

That is widespread plumbing, not a rewrite of every English label. No i18n library is recommended in this step.

---

## 9. Translation coverage

### 9.1 Methodology

- Flattened `en.json` with the same rules as `buildCatalog`.
- Counted keys and duplicate values.
- Searched `src/**/*.{ts,tsx,json}` except `en.json` for each exact key string.
- Collected JSON `*Key` field values and compared them with the catalog.
- Targeted greps for hardcoded `aria-label`, placeholders, `INR`, `preventDefault`, and English literals.
- Did not search `tests/`. Did not delete keys. Did not treat every English literal as a defect.
- Dynamic key `signup.normal.tab.${id}` is constructed in [`registration-widget.tsx`](../../src/components/registration/registration-widget.tsx) lines 58 and 66. `tab.phone` is also used as a literal. `tab.oneClick` has no exact literal; `tab.email` is unused because email is not in `TABS`.

Counts below are measurable from that search. They are not a coverage percentage.

### 9.2 Measurable catalog counts

| Measure | Count |
|---|---|
| Flattened catalog keys | 550 |
| Unique translation values | 511 |
| Duplicate-value groups | 32 |
| Exact key strings absent from other `src/` files | 75 |
| Same, after accounting for `signup.normal.tab.${id}` covering `tab.oneClick` | 73 unused-literal candidates |
| JSON `*Key` references | 574 |
| Unique JSON key values | 237 |
| JSON keys missing from catalog | 2: `sidebar.normal.statusT20`, `sidebar.normal.statusT10` |
| `alt=""` image attributes in `src/` | 10 |

### 9.3 Missing keys that reach UI

`sports-menu.json` sets `statusKey` to `sidebar.normal.statusT20` (lines 353, 909) and `sidebar.normal.statusT10` (line 501). The catalog has `sidebar.normal.matchStatusT20` / `matchStatusT10` instead. [`sport-championship-match-card.tsx`](../../src/components/layout/sport-championship-match-card.tsx) lines 182 and 187 call `t(locale, match.statusKey)`, so users can see the raw key. Live detail uses the same `statusKey` path when that match is opened.

This is a CONFIRMED DEFECT.

### 9.4 Classification of observed strings

| Class | Examples | Defect? |
|---|---|---|
| Translatable interface copy | Most `t(locale, "…")` labels, skip link, placeholders via catalog | Current path is suitable |
| Product or event data | Team/champ keys in JSON feeds | Keys belong in catalog; missing status keys are defects |
| Brand names | `Sportbook`, `app.normal.brand` | Intentional brand content; still duplicated with metadata |
| Proper nouns | Team and championship names in catalog values | Not missing translations |
| Functional identifiers | `W1`, `1X2`, `INR`, match ids | Mixed: market codes may stay fixed; `INR` is a hardcoded currency label |
| Intentional fixed content | Mock scores, `14/12` express dates, `oddsText` | Mock data, not UI chrome |
| Unverified translation candidates | Hardcoded `aria-label="Express day"`; hardcoded `INR`; unused catalog keys | Need owner review; unused keys are not deleted |

### 9.5 Hardcoded and concatenated copy

| Item | Evidence | Classification |
|---|---|---|
| `aria-label="Express day"` | [`express-day-section.tsx`](../../src/components/dashboard/express-day-section.tsx) line 11 | Unverified translation candidate. Most other aria-labels use `t()`. |
| Placeholders | Inspected placeholders use `t()` | Suitable |
| `signup.validation.phoneRequired` | Present in catalog; unused in `src/` | Unused candidate. Step 05 already noted it is unused. |
| `1X2: {t(...)}` | [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) line 434 | Concatenated market code + translated outcome. `1X2` may be a functional identifier. |
| `{count}` tooltip | Catalog `matchDashboard.normal.marketMoreTooltip`; replaced in [`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) lines 289–292 | Ad hoc interpolation, not `t()` support |
| Time filter label | [`left-sidebar-sports-menu-header.tsx`](../../src/components/layout/left-sidebar-sports-menu-header.tsx) lines 427–431 concatenates from/to labels and dates | Concatenated translated strings |
| Favorite-bet Previous/Next keys | Catalog duplicates; widget uses `SbCarouselStepper` / `common.normal.*` | Duplicate unused keys; UI follows USER-CORRECTIONS |

No unexpected non-English UI copy was found in the targeted searches. Catalog values are English. Proper nouns remain English names.

### 9.6 Unused-literal candidates

73 keys had no exact literal in other `src/` files after the dynamic-tab adjustment. Samples include `signup.normal.tab.email`, `signup.validation.phoneRequired`, `betSlip.normal.placeBet`, `promo.normal.chip.ucl`, and `hero.normal.sponsoredLabel`. These are **candidates only**. A key may be reserved for unused mock chrome, referenced from tests, or constructed in a way this search missed. Do not delete them from this audit.

### 9.7 Duplicate values

32 groups share a value. Many are intentional market codes (`1X`) or shared words (`Close`, `Live`). Some duplicate Previous/Next despite the shared-label rule. Duplicates are a MAINTAINABILITY CONCERN, not automatic defects.

### 9.8 Limitations

- Exact-string search can miss constructed keys and can treat a key as used if it appears in a comment.
- Tests were excluded.
- JSON English leftovers such as `dateLine1: "14/12"` are mock schedule data, not catalog misses.
- No runtime crawl of every rendered screen was performed.

---

## 10. Translation type safety

| Check | Observed |
|---|---|
| Key type | `t(locale, key: string)` — any string |
| `Locale` type | `"en"` only; that part is typed |
| Missing-key detection | none at compile time or runtime, except fallback |
| Fallback | raw key string |
| Runtime throw | none in `t()` |
| Catalog consistency | JSON is untyped at runtime; flatten accepts nested strings |
| Dynamic keys | template keys are plain strings |
| Validation scripts | none. `package.json` has CSS/token scripts only |

Missing keys reach UI today (I18N-001). Coupon restore can also pass stored `*Key` fields through `t()` (06B). Unknown stored keys would display as themselves.

Minimal improvements, no new library:

1. Add the two missing status keys, or point JSON at existing `matchStatusT20` / `matchStatusT10`.
2. Optionally type `t` against a union of catalog keys after flattening, accepting that dynamic keys need a narrow helper.
3. Optionally fail or log in development when a key is missing, instead of showing the key.

Do not add an i18n framework for this.

---

## 11. Locale-aware formatting

| Surface | Implementation | Locale-aware? |
|---|---|---|
| Kickoff time | [`event-row.tsx`](../../src/components/dashboard/event-row.tsx) lines 35–41 `toLocaleTimeString(locale === "en" ? "en-GB" : locale, { hour12: false })` | Partial. English maps to `en-GB`. |
| Calendar caption/weekdays | [`sb-calendar.tsx`](../../src/components/ui/sb-calendar.tsx) lines 44–48 hardcoded `"en-US"` | No |
| Sports time filter display | [`left-sidebar-sports-menu-header.tsx`](../../src/components/layout/left-sidebar-sports-menu-header.tsx) `formatDisplayDate` = `DD/MM/YYYY`; `formatTriggerDate` = `MM/DD/YYYY` | No. Two English numeric orders in one control. |
| Express dates | JSON `dateLine1` / `dateLine2` such as `14/12`, `14:00` | Fixed mock strings |
| Odds | `toFixed(2)` / `toFixed(3)` then `Number(...).toString()` | Decimal point, not locale grouping |
| Stake / winnings | `toFixed(2)` plus hardcoded ` INR` in bet-slip panel lines 495 and 842 | Currency code hardcoded in TSX. Catalog has `stakeAmount: "Stake amount (INR)"`. |
| Registration currency labels | catalog keys | Translatable labels; amounts elsewhere still mock |

No `Intl.NumberFormat` or `Intl.DateTimeFormat` wrapper exists. Current English clone can keep these formatters. They become INTERNATIONALIZATION READINESS RISK before a second language or a non-INR default.

`html lang="en"` matches the current catalog. There is no `dir` attribute; none is required for English.

---

## 12. Performance considerations

Reuse PERF-007. Do not repeat the performance audit. Do not infer duplicate network transfers from repeated imports.

| Item | 06A.1 PERF-007 | This step |
|---|---|---|
| `en.json` size | 26,597 B | 26,841 B file length |
| Modules importing `i18n` | 57 | 58 |
| Client Component importers | 49 | 50 with `"use client"` |
| Catalog load | static import + flatten at module load | unchanged |
| Network duplication | UNVERIFIED | still UNVERIFIED |

Current single-locale catalog size is not evidence that splitting is required. If a second locale is added and catalogs stay statically imported through `i18n.ts`, client bytes can grow with each locale. That is a future loading implication, not a current split recommendation.

`t()` flatten cost remains once per module instance, as 06A.1 stated. Runtime cost was not remeasured.

Shared `common.normal.*` labels are a maintainability rule, not a performance finding.

---

## 13. Consolidated findings register

IDs: `SEO-00N` and `I18N-00N`. No SEO scores.

### SEO-001 — Shared root title and description on every route

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** [`src/app/layout.tsx`](../../src/app/layout.tsx) lines 12–15; [`page.tsx`](../../src/app/page.tsx); [`en/live/[matchId]/page.tsx`](../../src/app/en/live/[matchId]/page.tsx)
- **Current implementation:** Root metadata `Sportbook` / `Sportbook application`. No route override or `generateMetadata`.
- **Evidence:** Only one `export const metadata` in `src/`.
- **Technical impact:** Home and every live URL share title and description.
- **Current relevance:** Low for local clone work.
- **Future scalability impact:** Public pages and multi-brand sites cannot distinguish URLs or brands.
- **Recommended action:** Before public deployment, add route metadata. Live pages should use match data when available. Do not invent a metadata framework now.
- **Specialist:** Next.js metadata architect
- **Priority:** Before public deployment. Current clone does not need unique titles.
- **Acceptance criteria:** Public routes that should be indexed have distinct titles/descriptions; non-indexed routes follow the owner policy.

### SEO-002 — No robots, sitemap, canonical, or social metadata

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** `src/app` inventory; `public/` has assets only; [`layout.tsx`](../../src/app/layout.tsx) metadata object
- **Current implementation:** No `robots.txt`, `sitemap.xml`, canonical, Open Graph, Twitter, or `metadataBase`.
- **Evidence:** File search and metadata read.
- **Technical impact:** Crawlers get no declared policy or canonical host.
- **Current relevance:** Low while the app is a local mock clone.
- **Future scalability impact:** Public standalone or hybrid deploys cannot express indexing or share cards.
- **Recommended action:** After owner indexing decisions, add only the controls that match that policy. Do not auto-add sitemap for mock URLs.
- **Specialist:** Technical SEO specialist
- **Priority:** Before public deployment.
- **Acceptance criteria:** Declared robots/canonical policy matches the chosen standalone/iframe mode.

### SEO-003 — Home route has no h1

- **Classification:** CONFIRMED DEFECT
- **File/line:** [`sportbook-shell.tsx`](../../src/components/layout/sportbook-shell.tsx) lines 82–95; [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx) line 56; live `h1` at [`live-match-detail-view.tsx`](../../src/components/dashboard/live-match-detail-view.tsx) line 40
- **Current implementation:** Home main content starts with hero `h2` or image-only hero. Live route has `h1`.
- **Evidence:** `<h1` search found only the live detail view.
- **Technical impact:** Home document outline has no top-level heading.
- **Current relevance:** Low visually; real for accessibility/SEO outline.
- **Future scalability impact:** Public home pages usually need one clear `h1`.
- **Recommended action:** Add a home `h1` when public accessibility/SEO is in scope. Keep visual clone styling.
- **Specialist:** Frontend engineer
- **Priority:** Before public deployment. Optional for current clone.
- **Acceptance criteria:** `/` exposes one `h1` without breaking the reference layout.

### SEO-004 — Crawlable links target missing or mis-captured routes

- **Classification:** CONFIRMED DEFECT
- **File/line:** [`match-dashboard-toolbar.tsx`](../../src/components/dashboard/match-dashboard-toolbar.tsx) lines 23–37 and 71–72, 132–133; [`sports-menu-bottom-actions.tsx`](../../src/components/layout/sports-menu-bottom-actions.tsx) lines 8–9; live `[matchId]` page lines 36–46
- **Current implementation:** Real `Link`s to `/en/recommended`, `/en/upcoming`, `/en/period-*`, `/en/statistic`, `/en/results`, and `/en/live/{sport}`. Only `/` and `/en/live/[matchId]` exist. Sport slugs are treated as match ids.
- **Evidence:** Route glob vs href inventory.
- **Technical impact:** Users and crawlers can hit 404s or thin unknown-match fallbacks.
- **Current relevance:** In-app navigation already exposes these hrefs.
- **Future scalability impact:** Public crawl would discover non-pages and duplicate fallback URLs.
- **Recommended action:** Point hrefs at real routes, or stop rendering them as crawlable links until those pages exist. Unknown match ids should `notFound()` before public use.
- **Specialist:** Frontend engineer
- **Priority:** Current frontend for broken in-app destinations; public deployment for crawl impact.
- **Acceptance criteria:** Visible nav hrefs resolve to intended pages or are not links.

### SEO-005 — Unknown matchId renders fallback instead of not-found

- **Classification:** PRODUCTION READINESS RISK
- **File/line:** [`en/live/[matchId]/page.tsx`](../../src/app/en/live/[matchId]/page.tsx) lines 36–46; [`live-match-detail-view.tsx`](../../src/components/dashboard/live-match-detail-view.tsx) lines 19–22
- **Current implementation:** Missing menu match still renders; `matchId` is shown as title. No `notFound()`. 06B already noted missing `not-found.tsx`.
- **Evidence:** Page lookup returns `undefined`; view falls back to `matchId`.
- **Technical impact:** Any string under `/en/live/` can become a 200-like app page.
- **Current relevance:** Mock deep links still work for unknown ids.
- **Future scalability impact:** Thin/duplicate URLs if indexed.
- **Recommended action:** Call `notFound()` for unknown ids before public deployment. Add project not-found UI (06B SEC-006).
- **Specialist:** Next.js engineer
- **Priority:** Before public deployment.
- **Acceptance criteria:** Unknown match ids return not-found, not a fallback title.

### SEO-006 — Brand and metadata are not centrally configurable

- **Classification:** MULTI-BRAND READINESS RISK
- **File/line:** [`layout.tsx`](../../src/app/layout.tsx) lines 12–14; `en.json` `app.normal.brand`; [`sportbook-shell.tsx`](../../src/components/layout/sportbook-shell.tsx) line 64
- **Current implementation:** Brand appears in metadata and catalog. No branding module. Step 05 already recorded this.
- **Evidence:** `Sportbook` in layout and catalog; no `src/config/branding.ts`.
- **Technical impact:** Brand/domain/favicon/OG cannot switch per site.
- **Current relevance:** None for single-clone work.
- **Future scalability impact:** Second brand requires scattered edits.
- **Recommended action:** After a second brand is confirmed, centralize name, metadata, favicon, default locale, and indexing flags. Do not build a multi-tenant framework now.
- **Specialist:** Next.js metadata architect
- **Priority:** Before multi-website deployment.
- **Acceptance criteria:** A brand/domain change does not require hunting route files and catalog strings independently.

### SEO-007 — Indexing ownership for standalone vs iframe is undecided

- **Classification:** INSUFFICIENT EVIDENCE
- **File/line:** Section 7; 06B section 7; 04B section 10
- **Current implementation:** No robots policy. Embed rendered locally. Production embed **UNVERIFIED**.
- **Evidence:** No indexing metadata; prior iframe notes reused.
- **Technical impact:** Cannot choose index vs noindex without deployment mode.
- **Current relevance:** None until a public host exists.
- **Future scalability impact:** Hybrid deploys can leak iframe URLs into search or hide the standalone site.
- **Recommended action:** Owner decides modes A/B/C in section 7. Do not auto-index or auto-noindex iframe URLs.
- **Specialist:** Product owner + technical SEO
- **Priority:** Before public deployment.
- **Acceptance criteria:** Written indexing ownership for each deployment mode.

### SEO-008 — Mock preventDefault links remain in HTML

- **Classification:** SUITABLE IMPLEMENTATION
- **File/line:** [`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) lines 243–244; [`event-row.tsx`](../../src/components/dashboard/event-row.tsx) lines 104–105; download/stream `preventDefault`
- **Current implementation:** Anchors keep hrefs for reference chrome; clicks are cancelled.
- **Evidence:** `preventDefault` inventory.
- **Technical impact:** HTML still contains non-route hrefs.
- **Current relevance:** Intentional mock clone behavior.
- **Future scalability impact:** If clicks later navigate, those hrefs need real routes.
- **Recommended action:** Preserve mock behavior. Revisit when deep links are in scope.
- **Specialist:** Frontend engineer
- **Priority:** Not a current SEO defect.
- **Acceptance criteria:** Mock clicks stay cancelled until real destinations exist.

### SEO-009 — Decorative empty image alt text

- **Classification:** CONDITIONAL IMPROVEMENT
- **File/line:** 10 `alt=""` occurrences, including [`hero-banner.tsx`](../../src/components/promo/hero-banner.tsx) line 33
- **Current implementation:** Images use empty alt. Hero also has sr-only title/subtitle.
- **Evidence:** `alt=` grep.
- **Technical impact:** Decorative empty alt is often correct; hero/public image SEO is unverified.
- **Current relevance:** Clone UI.
- **Future scalability impact:** Public pages may need meaningful alts for informative images.
- **Recommended action:** Review informative vs decorative images before public deployment. Do not add noisy alts to flags/icons without that review.
- **Specialist:** Frontend / SEO
- **Priority:** Before public deployment.
- **Acceptance criteria:** Informative images have text alternatives; decorative images stay empty alt.

### SEO-010 — Structured data absent

- **Classification:** SUITABLE IMPLEMENTATION
- **File/line:** `src/` search for JSON-LD: none
- **Current implementation:** No structured data.
- **Evidence:** No `application/ld+json`.
- **Technical impact:** None for mock clone pages.
- **Current relevance:** Suitable now.
- **Future scalability impact:** Only relevant for verified public event pages.
- **Recommended action:** Do not add structured data until content and indexing are real.
- **Specialist:** Technical SEO
- **Priority:** Deferred.
- **Acceptance criteria:** Structured data, if added later, matches verified page content.

### I18N-001 — Sports-menu status keys missing from catalog

- **Classification:** CONFIRMED DEFECT
- **File/line:** [`sports-menu.json`](../../src/data/en/sports-menu.json) lines 353, 501, 909; [`en.json`](../../src/messages/en.json) lines 91–92; [`sport-championship-match-card.tsx`](../../src/components/layout/sport-championship-match-card.tsx) lines 182–187
- **Current implementation:** JSON uses `sidebar.normal.statusT20` / `statusT10`. Catalog has `matchStatusT20` / `matchStatusT10`. `t()` returns the missing key.
- **Evidence:** Catalog flatten vs JSON `statusKey` values; UI calls `t(locale, match.statusKey)`.
- **Technical impact:** Users can see raw keys in the sidebar match card and live detail.
- **Current relevance:** Visible on current mock menu data.
- **Future scalability impact:** Same fallback will expose any future missing key.
- **Recommended action:** Align JSON keys with catalog keys, or add the missing strings. Do not delete other unused keys.
- **Specialist:** Internationalization engineer
- **Priority:** Current frontend. Highest i18n fix.
- **Acceptance criteria:** Those matches show translated status text, not raw keys.

### I18N-002 — Translation helper is untyped and falls back to the key

- **Classification:** INTERNATIONALIZATION READINESS RISK
- **File/line:** [`src/lib/i18n.ts`](../../src/lib/i18n.ts) lines 38–41
- **Current implementation:** `t(locale, key: string)` → `catalog[key] ?? key`.
- **Evidence:** Helper source; I18N-001 shows the fallback in UI. 05 and 06B already noted the fallback.
- **Technical impact:** Missing keys are silent and user-visible.
- **Current relevance:** Already visible via I18N-001.
- **Future scalability impact:** Second language will multiply missing-key risk.
- **Recommended action:** Keep the helper. Add missing keys now. Consider key typing or dev-only missing-key detection before a second language. No new library.
- **Specialist:** Internationalization engineer
- **Priority:** Current for visible misses; typing before more languages.
- **Acceptance criteria:** Missing keys are detected before they ship as UI text.

### I18N-003 — Hardcoded English locale remains suitable for current scope

- **Classification:** SUITABLE IMPLEMENTATION
- **File/line:** [`page.tsx`](../../src/app/page.tsx) line 5; live page line 57; [`layout.tsx`](../../src/app/layout.tsx) line 19; [`sportbook.ts`](../../src/types/sportbook.ts) line 1
- **Current implementation:** ARCH-019. Routes always request English. Repositories reject other locales.
- **Evidence:** `"en"` grep.
- **Technical impact:** None while only English exists.
- **Current relevance:** Suitable.
- **Future scalability impact:** Blocks a second language until routing/locale plumbing changes.
- **Recommended action:** Defer. Revisit ARCH-019 when a second locale is required.
- **Specialist:** Internationalization engineer
- **Priority:** Before adding languages.
- **Acceptance criteria:** Current English UI continues to resolve catalog strings.

### I18N-004 — Formatters are not locale-aware

- **Classification:** INTERNATIONALIZATION READINESS RISK
- **File/line:** [`event-row.tsx`](../../src/components/dashboard/event-row.tsx) lines 35–41; [`sb-calendar.tsx`](../../src/components/ui/sb-calendar.tsx) lines 44–48; [`left-sidebar-sports-menu-header.tsx`](../../src/components/layout/left-sidebar-sports-menu-header.tsx) lines 62–73; [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) lines 495 and 842
- **Current implementation:** Mixed `en-GB` / `en-US`, `DD/MM/YYYY` vs `MM/DD/YYYY`, `toFixed` odds, hardcoded `INR`.
- **Evidence:** Formatting grep.
- **Technical impact:** English clone is internally inconsistent on date order.
- **Current relevance:** Date-order inconsistency is visible in the time filter vs calendar.
- **Future scalability impact:** Second language or currency cannot reuse these formatters unchanged.
- **Recommended action:** Before a second language, centralize date/number/currency formatting. Current clone may keep mock INR if the owner accepts it.
- **Specialist:** Internationalization engineer
- **Priority:** Date-order cleanup can wait; required before more languages.
- **Acceptance criteria:** One documented date/currency policy per locale.

### I18N-005 — Catalog has unused-literal candidates and duplicate values

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`src/messages/en.json`](../../src/messages/en.json); search methodology in section 9
- **Current implementation:** 550 keys, 32 duplicate-value groups, 73 unused-literal candidates after dynamic-tab adjustment.
- **Evidence:** Node flatten/search counts in section 9.2.
- **Technical impact:** Extra keys increase translation cost later. Duplicates can drift.
- **Current relevance:** Maintainability only. Unused keys are not deleted.
- **Future scalability impact:** Second language would translate unused strings unless reviewed.
- **Recommended action:** Review candidates before adding a language. Keep keys that are reserved. Follow `common.normal.*` for shared Previous/Next.
- **Specialist:** Internationalization engineer
- **Priority:** Before adding languages.
- **Acceptance criteria:** Reviewed unused-candidate list; no silent deletions from this audit.

### I18N-006 — Ad hoc interpolation and concatenated labels

- **Classification:** MAINTAINABILITY CONCERN
- **File/line:** [`championship-group.tsx`](../../src/components/dashboard/championship-group.tsx) lines 289–292; [`left-sidebar-sports-menu-header.tsx`](../../src/components/layout/left-sidebar-sports-menu-header.tsx) lines 427–431; [`bet-slip-panel.tsx`](../../src/components/bet-slip/bet-slip-panel.tsx) line 434
- **Current implementation:** `{count}` replaced after `t()`. Time filter concatenates translated from/to. Slip prefixes `1X2:`.
- **Evidence:** Source reads.
- **Technical impact:** Word order is English-specific.
- **Current relevance:** Works for English.
- **Future scalability impact:** Other languages may need different order.
- **Recommended action:** Before a second language, add minimal interpolation to `t()` or equivalent. Do not install a library now.
- **Specialist:** Internationalization engineer
- **Priority:** Before adding languages.
- **Acceptance criteria:** Count and date-range strings can change order per locale.

### I18N-007 — Hardcoded Express day aria-label

- **Classification:** CONFIRMED RULE VIOLATION
- **File/line:** [`express-day-section.tsx`](../../src/components/dashboard/express-day-section.tsx) line 11
- **Current implementation:** `aria-label="Express day"` while project convention is catalog copy via `t()`.
- **Evidence:** Hardcoded English aria-label grep. Other inspected aria-labels use `t()` or caller-provided translated labels.
- **Technical impact:** One accessible name bypasses the catalog.
- **Current relevance:** English UI still readable.
- **Future scalability impact:** Second language would miss this label.
- **Recommended action:** Move the string into `en.json` when that component is next touched.
- **Specialist:** Internationalization engineer
- **Priority:** Current frontend, low urgency.
- **Acceptance criteria:** Express section accessible name comes from the catalog.

### I18N-008 — Message catalog is reachable from client modules

- **Classification:** CONDITIONAL IMPROVEMENT
- **File/line:** [`i18n.ts`](../../src/lib/i18n.ts) line 2; PERF-007; current recount 58 importers / 50 `"use client"`
- **Current implementation:** Static `en.json` import. Catalog 26,841 B.
- **Evidence:** Import count and file size. Network duplication UNVERIFIED.
- **Technical impact:** Client graph can include the catalog, as 06A.1 recorded.
- **Current relevance:** Single locale; no split recommended.
- **Future scalability impact:** Additional static catalogs can grow client bytes.
- **Recommended action:** Reuse PERF-007. Do not split the catalog without measurement. Revisit loading when a second locale exists.
- **Specialist:** Next.js / i18n
- **Priority:** Before adding languages, after measurement.
- **Acceptance criteria:** Locale loading decision is based on measured client bytes, not import counts alone.

### I18N-009 — No language selector or locale routing

- **Classification:** SUITABLE IMPLEMENTATION
- **File/line:** no language switcher in `src/`; `/en` is a fixed live-route prefix
- **Current implementation:** English only.
- **Evidence:** Search for language/locale switch found none.
- **Technical impact:** None for current scope.
- **Current relevance:** Suitable.
- **Future scalability impact:** Required before a second language.
- **Recommended action:** Defer. Do not assume which languages will be added.
- **Specialist:** Internationalization engineer
- **Priority:** Before adding languages.
- **Acceptance criteria:** Current English routing remains stable.

### Finding index

| ID | Classification |
|---|---|
| SEO-001 | PRODUCTION READINESS RISK |
| SEO-002 | PRODUCTION READINESS RISK |
| SEO-003 | CONFIRMED DEFECT |
| SEO-004 | CONFIRMED DEFECT |
| SEO-005 | PRODUCTION READINESS RISK |
| SEO-006 | MULTI-BRAND READINESS RISK |
| SEO-007 | INSUFFICIENT EVIDENCE |
| SEO-008 | SUITABLE IMPLEMENTATION |
| SEO-009 | CONDITIONAL IMPROVEMENT |
| SEO-010 | SUITABLE IMPLEMENTATION |
| I18N-001 | CONFIRMED DEFECT |
| I18N-002 | INTERNATIONALIZATION READINESS RISK |
| I18N-003 | SUITABLE IMPLEMENTATION |
| I18N-004 | INTERNATIONALIZATION READINESS RISK |
| I18N-005 | MAINTAINABILITY CONCERN |
| I18N-006 | MAINTAINABILITY CONCERN |
| I18N-007 | CONFIRMED RULE VIOLATION |
| I18N-008 | CONDITIONAL IMPROVEMENT |
| I18N-009 | SUITABLE IMPLEMENTATION |

---

## 14. Existing implementation to preserve

- Two current routes and App Router layout
- Root metadata as the single current title source, until public metadata is designed
- `html lang="en"` for the English-only clone
- `src/messages/en.json` + `t(locale, key)` + `*Key` fields in JSON feeds
- `Locale = "en"` and repository `en` guards (ARCH-019)
- Shared `common.normal.previous` / `next` usage in `SbCarouselStepper`
- Skip link and `main#main-content`
- Mock `preventDefault` navigation
- Decorative `alt=""` on icons/flags unless a later review finds an informative image
- `app.normal.brand` as the visible brand string
- Concurrent sidebar visual edits listed in section 2
- Prior audit reports

Do not add an i18n library, metadata framework, or structured data from this step.

---

## 15. Required and deferred improvements

Do not implement in this step.

### Current frontend

1. **I18N-001:** fix missing `statusT20` / `statusT10` keys or JSON references.
2. **SEO-004:** stop linking to missing toolbar/statistics routes, or add the pages.
3. **I18N-007:** catalog the Express day aria-label when that file is next touched.

### Before public deployment

1. Owner indexing decision (SEO-007).
2. Unique titles/descriptions and canonical/robots policy if standalone indexing is chosen (SEO-001, SEO-002).
3. Home `h1` (SEO-003).
4. `notFound()` for unknown match ids (SEO-005).
5. Informative image alt review (SEO-009).

### Before adding languages

1. Widen locale model, catalogs, repositories, `html lang`, and routing (I18N-003, I18N-009).
2. Key safety / missing-key detection (I18N-002).
3. Locale-aware formatting (I18N-004).
4. Interpolation (I18N-006).
5. Review unused-literal candidates (I18N-005).
6. Revisit catalog loading with measurement (I18N-008).

### Dependent on future backend contracts

- Real event URLs, canonical match pages, and structured data
- Translated API content vs catalog chrome
- Public sitemap contents
- Brand/domain values supplied per site

Intentionally deferred backend work is not a current SEO defect.

---

## 16. Owner decisions required

1. Will any deployment be publicly indexed?
2. Standalone, iframe, or hybrid?
3. If iframe: does the host or the app own SEO, and should embed URLs be crawlable?
4. Canonical public host / `metadataBase`, when a host exists.
5. Which current mock URLs must never be indexed?
6. Is a second brand or website in near-term scope?
7. Which additional languages, if any? None are assumed here.
8. Default currency and date-order policy.
9. Should unknown match ids 404 before public launch?
10. Should missing toolbar destinations become real pages or non-links?

---

## 17. Evidence index and limitations

### Evidence index

| Evidence | Path |
|---|---|
| Root layout metadata and `lang` | [`src/app/layout.tsx`](../../src/app/layout.tsx) |
| Home route | [`src/app/page.tsx`](../../src/app/page.tsx) |
| Live route | [`src/app/en/live/[matchId]/page.tsx`](../../src/app/en/live/[matchId]/page.tsx) |
| Favicon | `src/app/favicon.ico` |
| i18n helper | [`src/lib/i18n.ts`](../../src/lib/i18n.ts) |
| Catalog | [`src/messages/en.json`](../../src/messages/en.json) 26,841 B, 550 flattened keys |
| Locale type | [`src/types/sportbook.ts`](../../src/types/sportbook.ts) line 1 |
| Missing status keys | [`src/data/en/sports-menu.json`](../../src/data/en/sports-menu.json) lines 353, 501, 909 |
| Status render | [`sport-championship-match-card.tsx`](../../src/components/layout/sport-championship-match-card.tsx) lines 182–187 |
| Toolbar hrefs | [`match-dashboard-toolbar.tsx`](../../src/components/dashboard/match-dashboard-toolbar.tsx) |
| Live match links | [`sport-championship-match-card.tsx`](../../src/components/layout/sport-championship-match-card.tsx) line 51 |
| Main / skip link | [`sportbook-shell.tsx`](../../src/components/layout/sportbook-shell.tsx), [`skip-link.tsx`](../../src/components/a11y/skip-link.tsx) |
| ARCH-019 | [`docs/audit/02-frontend-architecture.md`](02-frontend-architecture.md) |
| Branding note | [`docs/audit/05-data-api-readiness.md`](05-data-api-readiness.md) |
| PERF-007 | [`docs/audit/06a1-static-performance.md`](06a1-static-performance.md) |
| Missing error/not-found files; iframe | [`docs/audit/06b-security-production-readiness.md`](06b-security-production-readiness.md) |
| Shared Previous/Next rule | [`references/USER-CORRECTIONS.md`](../../references/USER-CORRECTIONS.md) |

### Limitations

1. Read-only static review. No build, browser, crawl, or Lighthouse.
2. Static vs dynamic rendering of the two routes is **UNVERIFIED**.
3. Production indexing and embed behavior are **UNVERIFIED**.
4. Unused-key counts are exact-literal candidates under `src/` only.
5. Translation coverage percentage is not claimed.
6. Concurrent sidebar edits were preserved and are not SEO/i18n changes.
7. This report does not claim visual or public-SEO acceptance.

This step wrote only [`docs/audit/06c1-seo-internationalization.md`](06c1-seo-internationalization.md).

**END OF STEP 06C.1 REPORT.**
