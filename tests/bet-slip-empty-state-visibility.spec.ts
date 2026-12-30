import { test, expect, type Locator, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/** Stage 1 baseline (preserved on disk; do not overwrite). */
const STAGE1_EVIDENCE_FILE = "test-002-stage1-empty-state-baseline.json";

const EVIDENCE_STAGE2_PATH = path.join(
  process.cwd(),
  "test-results",
  "integration",
  "test-002-stage2-focus-regression.json",
);

type ExpressLegFixture = {
  eventId: string;
  outcomeId: string;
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

function loadBetSlipVisibilityFixtures() {
  const root = process.cwd();
  const expressDay = JSON.parse(
    fs.readFileSync(path.join(root, "src/data/en/express-day.json"), "utf8"),
  ) as { panels: Array<{ kind: string; legs: ExpressLegFixture[] }> };
  const messages = JSON.parse(
    fs.readFileSync(path.join(root, "src/messages/en.json"), "utf8"),
  ) as Record<string, unknown>;

  const sportsPanel = expressDay.panels.find((p) => p.kind === "sports");
  if (!sportsPanel) {
    throw new Error('Missing "sports" panel in express-day.json');
  }

  const expressSelectionIds = sportsPanel.legs.map(
    (leg) => `${leg.eventId}-${leg.outcomeId}`,
  );

  return {
    emptyMessage: resolveMessage(messages, "betSlip.normal.emptyReference"),
    removeSelectionLabel: resolveMessage(
      messages,
      "betSlip.normal.removeSelection",
    ),
    clearBetSlipLabel: resolveMessage(messages, "betSlip.normal.clearAll"),
    cancelLabel: resolveMessage(messages, "common.normal.cancel"),
    clearConfirmAction: resolveMessage(
      messages,
      "betSlip.normal.clearConfirmAction",
    ),
    expressSelectionIds,
    expressLegCount: sportsPanel.legs.length,
  };
}

function emptyStateParagraph(panel: Locator, emptyMessage: string): Locator {
  return panel.getByText(emptyMessage, { exact: true });
}

async function probeEmptyStateVisual(el: Locator) {
  return el.evaluate((node) => {
    const style = window.getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    let ancestor: Element | null = node;
    let effectiveOpacity = 1;
    let collapsedWrapperHeight = -1;
    let ariaHiddenAncestor: string | null = null;
    while (ancestor) {
      const aStyle = window.getComputedStyle(ancestor);
      effectiveOpacity *= Number.parseFloat(aStyle.opacity || "1");
      if (aStyle.visibility === "hidden") {
        effectiveOpacity = 0;
      }
      if (ancestor.getAttribute("aria-hidden") === "true" && !ariaHiddenAncestor) {
        ariaHiddenAncestor = ancestor.tagName.toLowerCase();
        collapsedWrapperHeight = ancestor.getBoundingClientRect().height;
      }
      ancestor = ancestor.parentElement;
    }
    const clipParent =
      node.closest(".overflow-hidden") ?? node.parentElement;
    const clipRect = clipParent?.getBoundingClientRect();
    return {
      display: style.display,
      visibility: style.visibility,
      localOpacity: style.opacity,
      effectiveOpacity,
      height: rect.height,
      width: rect.width,
      top: rect.top,
      ariaHiddenAncestor,
      collapseWrapperHeight: collapsedWrapperHeight,
      clipParentHeight: clipRect?.height ?? null,
    };
  });
}

async function isExposedInAccessibilityTree(el: Locator): Promise<boolean> {
  return el.evaluate((node) => node.closest("[aria-hidden=true]") === null);
}

async function expectEmptyStateUserVisible(
  panel: Locator,
  emptyMessage: string,
): Promise<void> {
  const empty = emptyStateParagraph(panel, emptyMessage);
  const probe = await probeEmptyStateVisual(empty);
  expect(probe.effectiveOpacity).toBeGreaterThan(0.01);
  expect(probe.height).toBeGreaterThan(0);
  expect(probe.ariaHiddenAncestor).toBeNull();
  expect(await isExposedInAccessibilityTree(empty)).toBe(true);
}

async function expectEmptyStateUserHidden(
  panel: Locator,
  emptyMessage: string,
): Promise<void> {
  const empty = emptyStateParagraph(panel, emptyMessage);
  const probe = await probeEmptyStateVisual(empty);
  const inertWrapped = await empty.evaluate(
    (node) => node.closest("[inert]") !== null,
  );
  const visuallyHidden =
    inertWrapped ||
    probe.effectiveOpacity < 0.01 ||
    probe.collapseWrapperHeight === 0 ||
    probe.height === 0 ||
    probe.width === 0;
  expect(visuallyHidden).toBe(true);
  expect(await isExposedInAccessibilityTree(empty)).toBe(false);
}

async function collectFocusStep(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement;
    if (!active || !(active instanceof HTMLElement)) return null;
    const panelEl = document.querySelector('[data-region="bet-slip-panel"]');
    let node: Element | null = active;
    let inertChain = false;
    let ariaHiddenChain = false;
    while (node) {
      if (node.hasAttribute("inert")) inertChain = true;
      if (node.getAttribute("aria-hidden") === "true") ariaHiddenChain = true;
      node = node.parentElement;
    }
    const name =
      active.getAttribute("aria-label") ??
      active.textContent?.trim().slice(0, 80) ??
      "";
    return {
      tag: active.tagName.toLowerCase(),
      role: active.getAttribute("role"),
      name,
      inertChain,
      ariaHiddenChain,
      insideBetSlipPanel: Boolean(panelEl && panelEl.contains(active)),
    };
  });
}

async function expectTabSkipsInertDescendants(page: Page, maxSteps = 45) {
  await page.getByRole("tab", { name: "Bet slip" }).focus();
  const trail = [];
  for (let step = 0; step < maxSteps; step += 1) {
    const snapshot = await collectFocusStep(page);
    if (!snapshot) break;
    trail.push({ step, ...snapshot });
    expect(snapshot.inertChain).toBe(false);
    expect(snapshot.ariaHiddenChain).toBe(false);
    await page.keyboard.press("Tab");
  }
  return trail;
}

async function addEnglandW1(page: Page): Promise<void> {
  const uefaEvent = page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" });
  await uefaEvent
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();
}

async function addAustraliaW1(page: Page): Promise<void> {
  const ausNz = page
    .getByRole("article")
    .filter({ hasText: "Australia" })
    .filter({ hasText: "New Zealand" });
  await ausNz
    .getByRole("button", { name: /Australia vs New Zealand, W1/i })
    .click();
}

async function expectRemovePointerHit(remove: Locator): Promise<void> {
  await remove.scrollIntoViewIfNeeded();
  const clickable = await remove.evaluate((btn) => {
    const rect = btn.getBoundingClientRect();
    const top = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    return top === btn || top?.closest("button") === btn;
  });
  expect(clickable).toBe(true);
  await remove.click();
}

function betSlipPanelForProject(page: Page, projectName: string): Locator {
  if (projectName === "desktop-reference") {
    return page.locator('[data-region="bet-slip-panel"]');
  }
  return page.getByRole("dialog").locator('[data-region="bet-slip-panel"]');
}

/** Tablet/mobile: open the sheet dialog and return the in-dialog slip panel. */
async function ensureBetSlipInteractionSurface(
  page: Page,
  projectName: string,
): Promise<Locator> {
  const panel = betSlipPanelForProject(page, projectName);
  if (projectName === "desktop-reference") {
    await expect(panel).toBeVisible();
    return panel;
  }
  if (!(await panel.isVisible())) {
    await page.getByRole("button", { name: "Open bet slip" }).click();
  }
  await expect(panel).toBeVisible();
  return panel;
}

async function dismissBetSlipSheetIfOpen(
  page: Page,
  projectName: string,
): Promise<void> {
  if (projectName === "desktop-reference") return;
  const dialog = page.getByRole("dialog");
  if (!(await dialog.isVisible())) return;
  await page.getByRole("button", { name: "Close" }).first().click();
  await expect(dialog).toBeHidden();
}

async function addSportsExpressBundle(page: Page): Promise<void> {
  const sportsPanel = page.locator('[data-kind="sports"]');
  await sportsPanel.scrollIntoViewIfNeeded();
  await sportsPanel
    .getByRole("button", { name: "Add to bet slip" })
    .click();
}

test.describe("TEST-002 — UX-006 empty-state visibility", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "TEST-002 baseline @ desktop-reference",
    );
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));
  });

  test("scenario A — initial empty slip shows visible empty-state message", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');

    await expectEmptyStateUserVisible(panel, emptyMessage);
    await expect(
      panel.getByRole("button", { name: removeSelectionLabel }),
    ).toHaveCount(0);

    const empty = emptyStateParagraph(panel, emptyMessage);
    const probe = await probeEmptyStateVisual(empty);
    expect(probe.effectiveOpacity).toBeGreaterThan(0.01);
    expect(probe.height).toBeGreaterThan(0);
  });

  test("scenario B — single selection hides empty-state message", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');

    await addEnglandW1(page);
    await expect(
      panel.getByRole("button", { name: removeSelectionLabel }),
    ).toHaveCount(1);
    await expect(panel).toContainText("1.92");
    await expectEmptyStateUserHidden(panel, emptyMessage);
  });

  test("scenario C — multiple dashboard selections hide empty-state message", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');

    await addEnglandW1(page);
    await addAustraliaW1(page);
    await expect(
      panel.getByRole("button", { name: removeSelectionLabel }),
    ).toHaveCount(2);
    await expectEmptyStateUserHidden(panel, emptyMessage);
  });

  test("scenario D — sports express bundle hides empty-state message", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel, expressLegCount } =
      loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');

    await addSportsExpressBundle(page);
    await expect(
      panel.getByRole("button", { name: removeSelectionLabel }),
    ).toHaveCount(expressLegCount);
    await expectEmptyStateUserHidden(panel, emptyMessage);
  });

  test("scenario E — removing selections shows empty state only after last removal", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    const removeButtons = panel.getByRole("button", {
      name: removeSelectionLabel,
    });

    await addEnglandW1(page);
    await addAustraliaW1(page);
    await expect(removeButtons).toHaveCount(2);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    const firstRemove = removeButtons.first();
    await expectRemovePointerHit(firstRemove);
    await expect(removeButtons).toHaveCount(1);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    const lastRemove = removeButtons.first();
    await expectRemovePointerHit(lastRemove);
    await expect(removeButtons).toHaveCount(0);
    await expectEmptyStateUserVisible(panel, emptyMessage);
  });

  test("scenario F — clear dialog cancel keeps selections; confirm restores empty state", async ({
    page,
  }) => {
    const {
      emptyMessage,
      removeSelectionLabel,
      clearBetSlipLabel,
      cancelLabel,
    } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    const removeButtons = panel.getByRole("button", {
      name: removeSelectionLabel,
    });

    await addEnglandW1(page);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    await panel.getByRole("button", { name: clearBetSlipLabel }).click();
    await expect(page.locator('[data-ui="clear-bet-slip-dialog"]')).toBeVisible();
    await page.getByRole("button", { name: cancelLabel }).click();
    await expect(page.locator('[data-ui="clear-bet-slip-dialog"]')).toBeHidden();
    await expect(removeButtons).toHaveCount(1);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    await panel.getByRole("button", { name: clearBetSlipLabel }).click();
    await page.locator('[data-ui="clear-bet-slip-confirm"]').click();
    await expect(removeButtons).toHaveCount(0);
    await expectEmptyStateUserVisible(panel, emptyMessage);
  });

  test("scenario G — save, clear, and load hide empty state after restore", async ({
    page,
  }) => {
    const { emptyMessage, removeSelectionLabel, clearBetSlipLabel } =
      loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    const saveLoad = panel.locator('[data-ui="coupon-save-load"]');
    const removeButtons = panel.getByRole("button", {
      name: removeSelectionLabel,
    });

    await addEnglandW1(page);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    await saveLoad.getByRole("button", { name: "Save" }).click();
    await expect(panel.getByRole("status")).toContainText("saved");

    await panel.getByRole("button", { name: clearBetSlipLabel }).click();
    await page.locator('[data-ui="clear-bet-slip-confirm"]').click();
    await expect(removeButtons).toHaveCount(0);
    await expectEmptyStateUserVisible(panel, emptyMessage);

    await saveLoad.getByRole("tab", { name: "Load" }).click();
    await saveLoad.getByRole("button", { name: "Load" }).click();
    await expect(panel.getByRole("status")).toContainText("loaded");
    await expect(removeButtons).toHaveCount(1);
    await expectEmptyStateUserHidden(panel, emptyMessage);
  });
});

test.describe("TEST-002 stage 2 — keyboard focus regression (ACCESS-001)", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "TEST-002 stage 2 @ desktop-reference",
    );
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));
  });

  test("Tab forward skips closed collapse descendants", async ({ page }, testInfo) => {
    const { emptyMessage } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    await addEnglandW1(page);
    await addAustraliaW1(page);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    const tabTrail = await expectTabSkipsInertDescendants(page, 35);

    const evidence = {
      updated: new Date().toISOString(),
      task: "TEST-002-stage-2",
      stage1EvidencePreserved: STAGE1_EVIDENCE_FILE,
      direction: "Tab",
      tabTrail,
    };
    fs.mkdirSync(path.dirname(EVIDENCE_STAGE2_PATH), { recursive: true });
    fs.writeFileSync(EVIDENCE_STAGE2_PATH, JSON.stringify(evidence, null, 2));
    await testInfo.attach("test-002-stage2-tab.json", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
  });

  test("Shift+Tab skips closed collapse descendants", async ({ page }) => {
    const { emptyMessage } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    await addEnglandW1(page);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    await page.locator('[data-region="betting-panel-registration-cta"]').focus();
    for (let step = 0; step < 25; step += 1) {
      const snapshot = await collectFocusStep(page);
      if (!snapshot) break;
      if (snapshot.insideBetSlipPanel) {
        expect(snapshot.inertChain).toBe(false);
        expect(snapshot.ariaHiddenChain).toBe(false);
      }
      await page.keyboard.press("Shift+Tab");
    }
  });

  test("programmatic focus cannot enter inert empty-state copy", async ({
    page,
  }) => {
    const { emptyMessage } = loadBetSlipVisibilityFixtures();
    const panel = page.locator('[data-region="bet-slip-panel"]');
    await addEnglandW1(page);
    await expectEmptyStateUserHidden(panel, emptyMessage);

    const empty = emptyStateParagraph(panel, emptyMessage);
    await empty.evaluate((node) => {
      (node as HTMLElement).focus();
    });
    const focusedEmpty = await page.evaluate((msg) => {
      const active = document.activeElement;
      return (
        active instanceof HTMLElement &&
        (active.textContent?.includes(msg) ?? false)
      );
    }, emptyMessage);
    expect(focusedEmpty).toBe(false);
  });

  test("nested closed booster is skipped with a single selection", async ({
    page,
  }) => {
    const panel = page.locator('[data-region="bet-slip-panel"]');
    await addEnglandW1(page);
    await expect(
      panel.locator('[data-ui="bet-slip-accumulator-booster"]'),
    ).toBeAttached();
    const boosterInfo = panel.getByRole("button", {
      name: "Accumulator Booster",
      exact: true,
    });
    await expect(boosterInfo).toBeHidden();

    await page.getByRole("tab", { name: "Bet slip" }).focus();
    for (let step = 0; step < 30; step += 1) {
      const snapshot = await collectFocusStep(page);
      if (!snapshot) break;
      expect(snapshot.inertChain).toBe(false);
      expect(snapshot.name).not.toContain("Accumulator Booster");
      await page.keyboard.press("Tab");
    }
  });

});

test.describe("FOLLOWUP-001 — remove control pointer hit targets", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference" &&
        testInfo.project.name !== "tablet-chrome" &&
        testInfo.project.name !== "mobile-reference",
      "FOLLOWUP-001 pointer @ desktop / tablet / mobile-reference",
    );
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("sportbook:coupon:v1"));
  });

  test("pointer removes one selection then the other with favorite band visible", async ({
    page,
  }, testInfo) => {
    const { removeSelectionLabel, emptyMessage } =
      loadBetSlipVisibilityFixtures();

    await addEnglandW1(page);
    let panel = await ensureBetSlipInteractionSurface(page, testInfo.project.name);
    let removeButtons = panel.getByRole("button", {
      name: removeSelectionLabel,
    });
    await expectRemovePointerHit(removeButtons.first());
    await expect(removeButtons).toHaveCount(0);
    await expectEmptyStateUserVisible(panel, emptyMessage);

    await dismissBetSlipSheetIfOpen(page, testInfo.project.name);
    await addEnglandW1(page);
    await addAustraliaW1(page);
    panel = await ensureBetSlipInteractionSurface(page, testInfo.project.name);
    removeButtons = panel.getByRole("button", { name: removeSelectionLabel });
    await expect(removeButtons).toHaveCount(2);

    await expectRemovePointerHit(removeButtons.first());
    await expect(removeButtons).toHaveCount(1);

    if (testInfo.project.name === "desktop-reference") {
      const favorite = panel.locator('[data-region="betting-panel-favorite-bet"]');
      await expect(favorite).toBeVisible();
      await expectRemovePointerHit(removeButtons.first());
      await expect(removeButtons).toHaveCount(0);
      await expectEmptyStateUserVisible(panel, emptyMessage);

      await favorite.getByRole("button", { name: "Add to bet slip" }).click();
      await expect(removeButtons).toHaveCount(1);
      await expectRemovePointerHit(removeButtons.first());
    } else {
      await expectRemovePointerHit(removeButtons.first());
      await expect(removeButtons).toHaveCount(0);
      await expectEmptyStateUserVisible(panel, emptyMessage);
    }
  });

  test("keyboard remove still works with single selection and favorite band", async ({
    page,
  }, testInfo) => {
    const { removeSelectionLabel } = loadBetSlipVisibilityFixtures();
    await addEnglandW1(page);
    const panel = await ensureBetSlipInteractionSurface(
      page,
      testInfo.project.name,
    );
    const remove = panel.getByRole("button", { name: removeSelectionLabel });
    await remove.focus();
    await page.keyboard.press("Enter");
    await expect(remove).toHaveCount(0);
  });
});