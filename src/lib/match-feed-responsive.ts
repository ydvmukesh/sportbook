/**
 * Match feed responsive contract — container queries on `@container/feed`
 * (`MatchDashboardShell`). Keyed to the feed's own width, not the viewport,
 * because the main column width depends on left/right rail collapse state.
 *
 * - `< 64rem` (1024px): hide the score-summary column (duplicates the inline
 *   per-team score) so team names keep readable width.
 * - `< 52rem` (832px): hide double-chance group (1X / 12 / 2X) in header,
 *   event rows and sub-game rows together so columns stay aligned.
 * - `< 40rem` (640px): stack event info above the markets row (full width).
 *
 * Outside a `feed` container none of these apply (full 7-column layout).
 */

/** Score-summary column (cricket innings totals) — duplicate of inline score. */
export const feedScoreSummaryClassName = "@max-[64rem]/feed:hidden";

/** Double-chance column group (header + rows). */
export const feedDoubleChanceGroupClassName = "@max-[52rem]/feed:hidden";

/** Row grid: info + markets side by side → stacked. */
export const feedRowGridStackClassName = "@max-[40rem]/feed:grid-cols-1";

/** Markets row wrapper when stacked: top divider, full width. */
export const feedMarketsRowStackClassName =
  "@max-[40rem]/feed:-ml-3 @max-[40rem]/feed:border-t @max-[40rem]/feed:border-border-list";

/** 1X2 group when stacked: fill available width, drop left divider. */
export const feedMainMarketStackClassName =
  "@max-[40rem]/feed:w-auto @max-[40rem]/feed:flex-1 @max-[40rem]/feed:border-l-0 @max-[40rem]/feed:pl-3";

/** "+N" more-markets column — single width for header + rows. */
export const feedMoreMarketsWidthClassName = "w-[4.625rem]";
