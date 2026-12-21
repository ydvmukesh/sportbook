import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

type ExpressLegFixture = {
  eventId: string;
  outcomeId: string;
  homeNameKey: string;
  awayNameKey: string;
};

type ExpressPanelFixture = {
  kind: string;
  legs: ExpressLegFixture[];
};

type DashboardFeedFixture = {
  championships: Array<{
    events: Array<{
      id: string;
      home: { id: string };
      away: { id: string };
      markets: Array<{
        outcomes: Array<{ id: string; odds: number | null }>;
      }>;
    }>;
  }>;
};

function resolveMessage(
  messages: Record<string, unknown>,
  dottedKey: string,
): string {
  let cursor: unknown = messages;
  for (const part of dottedKey.split(".")) {
    if (cursor && typeof cursor === "object" && part in cursor) {
      cursor = (cursor as Record<string, unknown>)[part];
    } else {
      throw new Error(`Missing message key in en.json: ${dottedKey}`);
    }
  }
  if (typeof cursor !== "string") {
    throw new Error(`Message key is not a string: ${dottedKey}`);
  }
  return cursor;
}

function loadExpressInteractionFixtures() {
  const root = process.cwd();
  const expressDay = JSON.parse(
    fs.readFileSync(path.join(root, "src/data/en/express-day.json"), "utf8"),
  ) as { panels: ExpressPanelFixture[] };
  const dashboardFeed = JSON.parse(
    fs.readFileSync(path.join(root, "src/data/en/dashboard-feed.json"), "utf8"),
  ) as DashboardFeedFixture;
  const messages = JSON.parse(
    fs.readFileSync(path.join(root, "src/messages/en.json"), "utf8"),
  ) as Record<string, unknown>;

  const sportsPanel = expressDay.panels.find((p) => p.kind === "sports");
  if (!sportsPanel) {
    throw new Error('Missing "sports" panel in express-day.json');
  }

  const uefaEvent = dashboardFeed.championships
    .flatMap((c) => c.events)
    .find((e) => e.home.id === "eng" && e.away.id === "ger");
  const w1Outcome = uefaEvent?.markets
    .flatMap((m) => m.outcomes)
    .find((o) => o.id === "w1");
  if (!uefaEvent || !w1Outcome || w1Outcome.odds === null) {
    throw new Error("Missing England vs Germany W1 outcome in dashboard-feed.json");
  }

  const initialSelectionId = `${uefaEvent.id}-${w1Outcome.id}`;
  const expressSelectionIds = sportsPanel.legs.map(
    (leg) => `${leg.eventId}-${leg.outcomeId}`,
  );
  const expectedSelectionIds = Array.from(
    new Set([initialSelectionId, ...expressSelectionIds]),
  );
  const expectedLegLabels = sportsPanel.legs.map((leg) => ({
    home: resolveMessage(messages, leg.homeNameKey),
    away: resolveMessage(messages, leg.awayNameKey),
  }));

  return {
    initialOdds: String(w1Outcome.odds),
    expectedSelectionIds,
    expectedLegLabels,
    removeSelectionLabel: resolveMessage(
      messages,
      "betSlip.normal.removeSelection",
    ),
    overallOddsLabel: resolveMessage(messages, "betSlip.normal.overallOdds"),
  };
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "desktop viewport only");
});

test("odds selection and express day populate bet slip", async ({ page }) => {
  const {
    initialOdds,
    expectedSelectionIds,
    expectedLegLabels,
    removeSelectionLabel,
    overallOddsLabel,
  } = loadExpressInteractionFixtures();

  await page.goto("/");

  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await uefaEvent
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  const slip = page.getByRole("region", { name: "Bet slip" });
  const removeButtons = slip.getByRole("button", {
    name: removeSelectionLabel,
  });
  await expect(slip).toContainText("England");
  await expect(slip).toContainText(initialOdds);
  await expect(removeButtons).toHaveCount(1);

  await page
    .locator('[data-kind="sports"]')
    .getByRole("button", { name: "Add to bet slip" })
    .click();

  await expect(removeButtons).toHaveCount(expectedSelectionIds.length);
  for (const leg of expectedLegLabels) {
    await expect(slip).toContainText(leg.home);
    await expect(slip).toContainText(leg.away);
  }
  await expect(slip).toContainText(overallOddsLabel);
});
