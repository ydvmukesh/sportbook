import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P8.11 band measure @ 1920×1080",
  );
});

test("P8.11 CDP measure betting-panel bet slip band", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const band = page.locator('[data-region="betting-panel-bet-slip-band"]');
  await band.scrollIntoViewIfNeeded();
  await expect(band).toBeVisible();

  const report = await page.evaluate(() => {
    const pick = (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) return { missing: sel };
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        w: Math.round(r.width),
        h: Math.round(r.height),
        bg: cs.backgroundColor,
        color: cs.color,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        padding: cs.padding,
        borderRadius: cs.borderRadius,
      };
    };
    return {
      viewport: { w: innerWidth, h: innerHeight },
      bettingPanel: pick('[data-ui="betting-panel"]'),
      band: pick('[data-region="betting-panel-bet-slip-band"]'),
      betSlip: pick('[data-region="bet-slip-panel"]'),
      activeTab: pick(
        '[data-region="bet-slip-panel"] [role="tab"][aria-selected="true"]',
      ),
      footer: pick('[data-region="betting-panel-registration-cta"]'),
      addBtn: (() => {
        const root = document.querySelector(
          '[data-region="betting-panel-favorite-bet"]',
        );
        const btn = root
          ? [...root.querySelectorAll("button")].find((b) =>
              b.textContent?.includes("Add to bet slip"),
            )
          : null;
        if (!btn) return { missing: "add-to-slip" };
        const r = btn.getBoundingClientRect();
        const cs = getComputedStyle(btn);
        return {
          h: Math.round(r.height),
          bg: cs.backgroundColor,
          borderRadius: cs.borderRadius,
          fontSize: cs.fontSize,
        };
      })(),
    };
  });

  const outDir = path.join(process.cwd(), "test-results", "reference-compare");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, "p8-11-cdp-measure.json"),
    JSON.stringify(report, null, 2),
  );

  expect(report.bettingPanel).toHaveProperty("w");
  expect((report.bettingPanel as { w?: number }).w).toBe(254);
});