# ROUTE-01 locale correction

Owner correction applied 2026-12-22. This updates the approved ROUTE-01 plan. It does not regenerate the full architecture plan.

## Required live route pattern

```
/[locale]/live
/[locale]/live/[sportSlug]
/[locale]/live/[sportSlug]/[champSlug]
/[locale]/live/[sportSlug]/[champSlug]/[eventSlug]
```

Homepage `/` stays as previously approved. Future route families (`/line`, statistic, results) use the same locale-aware prefix where applicable.

## Locale policy

| Item | Decision |
|---|---|
| Supported locales | Central list in `src/lib/locale.ts`. English is the only enabled locale. |
| Default locale | `DEFAULT_LOCALE` (`en` today). |
| Validation | `isSupportedLocale`. Unknown locale is invalid. |
| Fallback | No automatic redirect, cookie, middleware, or language detection. |
| Invalid locale | Future route pages should `notFound()`. Do not silently rewrite to the default locale. |
| Identity | Entity ids and display slugs are locale-independent. Labels stay `labelKey` values resolved by `t(locale, key)`. |
| Localized slugs | Separate review. Do not translate URL slugs in this slice. |

## ROUTE-01.2 scope after this correction

Implemented now:

- Locale-aware URL builders and parsers
- Central locale configuration reused by i18n types
- `getHomePageData` default locale from `DEFAULT_LOCALE`

Deferred:

- Shared betting layout loading full shell feeds per route locale without provider remount (multi-locale product)
- Actual translations

## Implemented (ROUTE-01.4–01.6, 2026-12-22)

- `src/app/(betting)/[locale]/live/[[...segments]]/page.tsx` — catch-all live routes (legacy match + nested listing stubs)
- `src/proxy.ts` static matcher `/:locale/live/:path*` (Next.js build-time); legacy id guard via `parseLegacyLiveMatchPath`
- Component hrefs use `buildLocalePath` / `sports-route` builders (no hardcoded `/en/` in `src/components`)

## Remaining layout note (ROUTE-01.5 partial)

**ROUTE-01.5:** Parent `(betting)/layout.tsx` still uses `DEFAULT_LOCALE` for shared shell props on `/`; legacy live pages call `getBettingShellData(locale)` for match data. Equivalent while only `en` is enabled.

**Layout:** `(betting)/layout.tsx` currently calls `getHomePageData("en")`. Parent layouts do not receive child `[locale]` params. The upcoming layout step must load locale-specific data without remounting bet-slip / sidebar providers. Language changes should re-render labels from the new catalog while keeping provider state.

**Proxy:** matcher is a single static `/:locale/live/:path*` pattern (not `SUPPORTED_LOCALES.map` — not build-safe). Supported locales are validated at runtime in parsers/pages. Do not add cookies or Accept-Language detection.

**Href rewiring (ROUTE-01.6):** replace scattered `/en/` strings with locale-aware builders and preserve the active locale on internal navigation.
