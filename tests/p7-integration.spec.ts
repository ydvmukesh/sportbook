import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "integration",
  "p-7-integration-report.json",
);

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
    id: string;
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

function loadExpressIntegrationFixtures() {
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
  };
}

const DESKTOP_LANDMARKS = [
  '[data-ui="left-sidebar"]',
  '[data-ui="betting-panel"]',
  '[data-ui="main-hero"]',
  '[data-ui="match-dashboard"]',
  '[data-ui="express-panels"]',
] as const;

test.describe("P7 integration — desktop shell @ desktop-reference", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference", "desktop-reference");
  });

  test("service-fed home composes main column + side rails", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const selector of DESKTOP_LANDMARKS) {
      await expect(page.locator(selector).first()).toBeVisible();
    }

    await expect(page.locator('[data-ui="express-panel"]')).toHaveCount(2);
    await expect(page.locator('[data-region="bet-slip-panel"]')).toBeVisible();
    await expect(
      page.locator('[data-region="betting-panel-favorite-bet"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-region="betting-panel-mobile-app"]'),
    ).toBeVisible();
  });

  test("odds, express bundle, and coupon save/load share bet slip state", async ({
    page,
  }) => {
    const {
      initialOdds,
      expectedSelectionIds,
      expectedLegLabels,
      removeSelectionLabel,
    } = loadExpressIntegrationFixtures();

    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));

    const panel = page.locator('[data-region="bet-slip-panel"]');
    const saveLoad = panel.locator('[data-ui="coupon-save-load"]');
    const saveBtn = saveLoad.getByRole("button", { name: "Save" });
    const loadBtn = saveLoad.getByRole("button", { name: "Load" });
    const removeButtons = panel.getByRole("button", {
      name: removeSelectionLabel,
    });

    const uefaEvent = page
      .getByRole("article")
      .filter({ hasText: "England" })
      .filter({ hasText: "Germany" });
    await uefaEvent
      .getByRole("button", { name: /England vs Germany, W1/ })
      .click();
    await expect(panel).toContainText(initialOdds);
    await expect(removeButtons).toHaveCount(1);

    await page
      .locator('[data-kind="sports"]')
      .getByRole("button", { name: "Add to bet slip" })
      .click();

    await expect(removeButtons).toHaveCount(expectedSelectionIds.length);
    for (const leg of expectedLegLabels) {
      await expect(panel).toContainText(leg.home);
      await expect(panel).toContainText(leg.away);
    }

    await saveBtn.click();
    await expect(panel.getByRole("status")).toContainText("saved");

    const savedIds = await page.evaluate(() => {
      const raw = localStorage.getItem("sportbook:coupon:v1");
      if (!raw) return [] as string[];
      const parsed = JSON.parse(raw) as {
        selections?: Array<{ id?: string }>;
      };
      return (parsed.selections ?? [])
        .map((s) => s.id ?? "")
        .filter(Boolean);
    });
    expect([...savedIds].sort()).toEqual([...expectedSelectionIds].sort());

    await panel.getByRole("button", { name: "Clear bet slip" }).click();
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(removeButtons).toHaveCount(0);

    await saveLoad.getByRole("tab", { name: "Load" }).click();
    await expect(loadBtn).toBeEnabled();
    await loadBtn.click();
    await expect(panel.getByRole("status")).toContainText("loaded");
    await expect(removeButtons).toHaveCount(expectedSelectionIds.length);
    await expect(panel).toContainText("England");
    await expect(panel).toContainText(initialOdds);
    for (const leg of expectedLegLabels) {
      await expect(panel).toContainText(leg.home);
      await expect(panel).toContainText(leg.away);
    }
  });
});

test.describe("P7 integration — mobile shell @ mobile-reference", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-reference", "mobile-reference");
  });

  test("mobile grid exposes icon rail, main stack, and edge slip", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator('[data-region="mobile-icon-rail"]')).toBeVisible();
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator('[data-ui="main-hero"]')).toBeVisible();
    await expect(page.getByLabel("Sports shortcuts")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Open bet slip" }),
    ).toBeVisible();
    await expect(page.locator('[data-ui="left-sidebar"]')).toBeHidden();
    await expect(page.locator('[data-ui="betting-panel"]')).toBeHidden();
  });
});

test.describe("P7 integration — tablet shell @ tablet-chrome", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "tablet-chrome", "tablet-chrome");
  });

  test("tablet shows expanded sidebar and bottom bet slip bar", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('[data-ui="left-sidebar"]')).toBeVisible();
    await expect(page.locator('[data-ui="match-dashboard"]')).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Sports" })).toBeVisible();
    await expect(page.locator('[data-ui="betting-panel"]')).toBeHidden();
  });
});

test.afterAll(() => {
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(
    REPORT_PATH,
    JSON.stringify(
      {
        updated: new Date().toISOString(),
        task: "P7",
        scope:
          "Home page service → SportbookShell → client islands (bet slip, sports nav, sidebars)",
        projects: ["desktop-reference", "mobile-reference", "tablet-chrome"],
        visualAcceptance: "NOT_CLAIMED — structural integration only",
      },
      null,
      2,
    ),
  );
});