import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const ANCHORS: { id: string; selector: string }[] = [
  { id: "body", selector: "body" },
  { id: "main-column", selector: "[data-layout-column='main']" },
  { id: "left-sidebar", selector: "[data-ui='left-sidebar']" },
  { id: "main-surface", selector: "[data-layout-column='main']" },
  { id: "betting-panel", selector: "[data-ui='betting-panel']" },
  { id: "registration-submit", selector: '[data-region="registration-widget"] button[type="submit"]' },
  { id: "registration-legal", selector: '[data-region="registration-legal"]' },
  { id: "nav-mid-utility", selector: "[data-ui='left-sidebar'] button" },
];

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "token baseline @ desktop-reference",
  );
});

test("capture computed style anchors for token audit", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });

  const out: Record<string, Record<string, string>> = {};

  for (const { id, selector } of ANCHORS) {
    const loc = page.locator(selector).first();
    const visible = await loc.isVisible().catch(() => false);
    if (!visible) {
      out[id] = { _skipped: "not visible" };
      continue;
    }
    out[id] = await loc.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        color: s.color,
        backgroundColor: s.backgroundColor,
        borderColor: s.borderColor,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
      };
    });
  }

  const dir = path.join("test-results", "token-audit");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "computed-baseline.json");
  fs.writeFileSync(file, `${JSON.stringify({ capturedAt: new Date().toISOString(), anchors: out }, null, 2)}\n`);
});