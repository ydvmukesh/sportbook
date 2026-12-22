import type { BetSelection, ExpressDayLeg } from "@/types/sportbook";

/** FDATA-003 — stable selection id + outcome label keys from express mock legs. */
export function expressLegToBetSelection(leg: ExpressDayLeg): BetSelection {
  return {
    id: `${leg.eventId}-${leg.outcomeId}`,
    eventId: leg.eventId,
    homeNameKey: leg.homeNameKey,
    awayNameKey: leg.awayNameKey,
    outcomeLabelKey: leg.outcomeLabelKey,
    odds: leg.odds,
  };
}