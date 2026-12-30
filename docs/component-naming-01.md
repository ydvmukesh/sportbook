# COMPONENT-NAMING-01 — implementation record

Assessment: Cursor plan `COMPONENT-NAMING-01 Assessment` (2026-12-22). **This file is the execution ledger;** canonical rules live in [engineering-standards.md §15](engineering-standards.md#15-component-naming-react--bulletproof).

## Owner batch approval (2026-12-22)

| Batch | Scope | Status |
|-------|--------|--------|
| 1 | Doc / selector hygiene (NAME-009); glossary in §15 | **Done** |
| 2 | `LiveRoutePlaceholder` (NAME-002); `MatchOddsEmptyState` (NAME-006) | **Done** |
| 3 | `DeckMatchCard` (NAME-003); `sportNodeHasActiveMatch` (NAME-008); remove `MobileSportsBar` (NAME-005) | **Done** |
| 4 | Wrapper vs `CompactMatchCard` responsibility | **Deferred** (coupling playbook) |

## Owner decisions

| ID | Decision |
|----|----------|
| NAME-004 / coupon | **Keep** `data-ui="coupon-save-load"` and `sportbook:coupon:v1`; UI copy remains **bet slip**. Documented in §15 glossary. |
| Match vs Event | **Keep** dual vocabulary; document only — no `SportEvent` / `EventRow` renames in mock phase. |
| NAME-001 | **Keep** `SportsSidebar` (optional rename to `LeftSidebar` deferred). |
| Domain folders & symbols (2026-12-30) | **Completed** domain-based rename across `src/components/layout/{shell,sports-nav,betting-panel,mobile}/` (`LeftSidebar*` → `NavSidebar*` / `SportsNav*`, `BettingPanel*` → `BettingPanel*` / domain widgets), preserving `data-ui` / `data-region` DOM attributes for Playwright stability. |

## FINDINGS backlog (not implemented)

| ID | Note |
|----|------|
| NAME-001 | `SportsSidebar` → optional `LeftSidebar` |
| NAME-004 | Selector migration to `bet-slip-save-load` only with SP-13 + intake manifest |
| NAME-007 | `SectionStatus` — intentional shared primitive |
| NAME-010 | `ExpressDayPanel` type + component homonym — **INTENTIONAL_EXCEPTION** |
| NAME-011 | `BettingDashboardWithRail` — keep |

## Code changes (summary)

- `live-route-placeholder.tsx` replaces `live-route-infrastructure-stub.tsx` (`data-ui` unchanged).
- `deck-match-card.tsx` / `DeckMatchCard` replaces `SidebarDeckMatchCard` component (type `SidebarDeckMatchCard` unchanged in `sportbook.ts`).
- `match-odds-empty-state.tsx` / `MatchOddsEmptyState`.
- `sportNodeHasActiveMatch` in `src/lib/sports-menu-tree.ts`.
- Removed dead `mobile-sports-bar.tsx`.

## Verification

Run: `node scripts/check-import-boundaries.mjs`, `npm run lint`, `npm run typecheck`. Production build only with owner approval on that turn.