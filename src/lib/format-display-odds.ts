/**
 * Decimal odds display (FDATA-002 / DATA-005).
 * Display only — do not use for stake, product, or winnings math.
 */

/** Default match / slip / express display: 3 dp, trailing zeros stripped via `Number` stringification. */
export function formatDisplayOdds(odds: number): string {
  return Number(odds.toFixed(3)).toString();
}

/**
 * Betting-panel favorite-bet fallback when mock `oddsText` is absent (2 dp).
 * Surfaces with `oddsText` in JSON keep preformatted copy unchanged.
 */
export function formatFavoriteBetOdds(odds: number): string {
  return odds.toFixed(2);
}