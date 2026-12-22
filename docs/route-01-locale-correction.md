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

- `[locale]` route-folder migration
- Shared betting layout reading the route locale
- Rewiring existing `/en/...` component hrefs
- `src/proxy.ts` matcher update
- Actual translations

## Upcoming steps

**ROUTE-01.4 / 01.5:** create `src/app/(betting)/[locale]/live/...` instead of hardcoded `en` folders. Keep `/` outside `[locale]`. Validate `params.locale` with `isSupportedLocale`. Pass that locale into `getHomePageData`. Unknown locale → 404.

**Layout:** `(betting)/layout.tsx` currently calls `getHomePageData("en")`. Parent layouts do not receive child `[locale]` params. The upcoming layout step must load locale-specific data without remounting bet-slip / sidebar providers. Language changes should re-render labels from the new catalog while keeping provider state.

**Proxy:** matcher `/en/live/:matchId` is English-only. The coordinated migration must match `/{locale}/live/...` using the supported-locale list. Do not add cookies or Accept-Language detection.

**Href rewiring (ROUTE-01.6):** replace scattered `/en/` strings with locale-aware builders and preserve the active locale on internal navigation.
