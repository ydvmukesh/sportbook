import { expect, test } from "@playwright/test";
import dashboardFeed from "@/data/en/dashboard-feed.json";
import expressDay from "@/data/en/express-day.json";
import {
  formatDisplayOdds,
  formatFavoriteBetOdds,
} from "@/lib/format-display-odds";

function legacyDeckFormatOdds(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const text = value.toFixed(3);
  return text.replace(/\.?0+$/, "") || text;
}

function legacyThreeDecimal(odds: number): string {
  return Number(odds.toFixed(3)).toString();
}

function collectFixtureOdds(): number[] {
  const values = new Set<number>();
  for (const champ of dashboardFeed.championships) {
    for (const event of champ.events) {
      for (const market of event.markets) {
        for (const outcome of market.outcomes) {
          if (typeof outcome.odds === "number") values.add(outcome.odds);
        }
      }
      const doubleChance = (
        event as { doubleChance?: { odds?: number }[] }
      ).doubleChance;
      for (const outcome of doubleChance ?? []) {
        if (typeof outcome.odds === "number") values.add(outcome.odds);
      }
    }
  }
  for (const panel of expressDay.panels) {
    for (const leg of panel.legs) {
      values.add(leg.odds);
    }
    values.add(panel.combinedOdds);
  }
  return [...values].sort((a, b) => a - b);
}

test.describe("FDATA-002 formatDisplayOdds", () => {
  test("matches legacy Number(toFixed(3)) display", () => {
    const samples = [1.92, 1.745, 30, 1.003, 2.12, 3.45, 1.1, 5.87];
    for (const odds of samples) {
      expect(formatDisplayOdds(odds)).toBe(legacyThreeDecimal(odds));
    }
  });

  test("matches legacy deck trim for all fixture odds", () => {
    for (const odds of collectFixtureOdds()) {
      expect(formatDisplayOdds(odds)).toBe(legacyDeckFormatOdds(odds));
    }
  });

  test("formatFavoriteBetOdds keeps two-decimal fallback", () => {
    expect(formatFavoriteBetOdds(1.744)).toBe("1.74");
    expect(formatFavoriteBetOdds(1.84)).toBe("1.84");
  });
});