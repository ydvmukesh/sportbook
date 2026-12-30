# Skeleton, Streaming & Section Error Standard

Applies whenever creating or updating a page, route, or data-backed UI section.

## 1. Shell vs Main Content Separation
- Left Sidebar and Right Rail manage independent `"loaded" | "loading" | "empty" | "error"` states (`SidebarLoadState`). Never block the shell on main-feed APIs.

## 2. Route-Level Loading (`loading.tsx`)
- Every major route (`src/app/[locale]/(betting)/(home)/loading.tsx`, `src/app/[locale]/(betting)/live/[[...segments]]/loading.tsx`, `src/app/[locale]/(betting)/results/loading.tsx`, `src/app/[locale]/(statistic)/statistic/loading.tsx`, and any new route) must provide a `loading.tsx` matching its exact layout geometry.

## 3. Section-Wise `<Suspense>` + `<SectionErrorBoundary>`
- Independent API sections must be wrapped in `<SectionErrorBoundary locale={locale}>` + `<Suspense fallback={<SectionSkeleton />}>`.
- Fast APIs stream immediately; one slow or failed section must never block or crash sibling sections.
- Group two widgets under one skeleton **only** when they share the exact same API response (avoid staggered flicker).

## 4. Zero-CLS Exact Geometry & Semantic Tokens
- Match target component dimensions, spacing, and border radii (`148×344px` live card, `84×86px` league tile, `h-hero` banner, `254px`/`32px` sidebars).
- Use `aria-busy="true"`, i18n `aria-label={t(locale, "common.normal.loading")}`, `animate-pulse`, and semantic tokens only (`bg-surface-main`, `bg-champ-head`, `bg-primary-hover`, `bg-market-toggle-bg`) — never raw hex/rgb.

## 5. No Skeletons on Live / WebSocket Ticks
- Skeletons and `isLoading` props are **only** for initial loads and user-triggered tab/filter fetches.
- Real-time WebSocket/polling score or odds updates must update values in-place (or show locked state), never flash a skeleton.

## 6. Tab & Filter Switching
- Switching dashboard tabs or sport filters must keep top strips and sidebars mounted, swapping only the feed body (`MatchFeedSkeleton`) when `isLoading` or transition `isPending` is active.
