import { expect, test } from "@playwright/test";
import expressDay from "@/data/en/express-day.json";
import { expressLegToBetSelection } from "@/lib/express-slip-mapping";
import type { ExpressDayFeed } from "@/types/sportbook";

const feed = expressDay as ExpressDayFeed;

test.describe("FDATA-003 express outcome identity", () => {
  test("maps outcomeLabelKey from leg.outcomeLabelKey (not marketLabelKey)", () => {
    for (const panel of feed.panels) {
      for (const leg of panel.legs) {
        const selection = expressLegToBetSelection(leg);
        expect(selection.id).toBe(`${leg.eventId}-${leg.outcomeId}`);
        expect(selection.outcomeLabelKey).toBe(leg.outcomeLabelKey);
        expect(selection.eventId).toBe(leg.eventId);
      }
    }
  });

  test("distinct outcome ids produce distinct selection ids when event differs", () => {
    const ids = new Set(
      feed.panels.flatMap((panel) =>
        panel.legs.map((leg) => expressLegToBetSelection(leg).id),
      ),
    );
    const legCount = feed.panels.reduce((n, p) => n + p.legs.length, 0);
    expect(ids.size).toBe(legCount);
  });
});