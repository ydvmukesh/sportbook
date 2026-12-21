import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const pageUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000/";

const pickFn = () => {
  const pick = (sel) => {
    const n = document.querySelector(sel);
    return n
      ? {
          color: getComputedStyle(n).color,
          borderLeft: getComputedStyle(n).borderLeftColor,
        }
      : null;
  };
  return {
    hairline: pick(
      '[data-ui="match-markets-drawer"] [class*="border-dashboard-chrome-fg"]',
    ),
    header: pick('[data-ui="match-markets-drawer"] > .bg-nav-mid'),
    sidebarTab: pick(
      '[data-region="left-sidebar-sports-menu-tabs"] button',
    ),
  };
};

async function openUefaDrawer(page) {
  await page.goto(pageUrl, { waitUntil: "networkidle" });
  await page
    .locator('[data-ui="match-champ"]')
    .filter({ hasText: "UEFA" })
    .locator('[data-ui="match-odds-more"]')
    .first()
    .click();
  await page.waitForSelector(
    '[data-ui="match-markets-drawer"] [class*="border-dashboard-chrome-fg"]',
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

await openUefaDrawer(page);
const baseline = await page.evaluate(pickFn);

await page.addStyleTag({
  content: ":root { --color-dashboard-chrome-fg: #ff00ff !important; }",
});
await page.waitForTimeout(300);
const chromeOnly = await page.evaluate(pickFn);

await openUefaDrawer(page);
await page.evaluate(() => {
  document.documentElement.style.setProperty("--color-text-on-nav", "#66ff66");
});
const textOnly = await page.evaluate(pickFn);

const payload = {
  capturedAt: new Date().toISOString(),
  method: "drawer open; chrome via addStyleTag; text via setProperty on fresh load",
  baseline,
  chromeOnly,
  textOnly,
  assertions: {
    hairlineChromeChanged:
      baseline.hairline?.borderLeft !== chromeOnly.hairline?.borderLeft,
    hairlineStableOnText:
      baseline.hairline?.borderLeft === textOnly.hairline?.borderLeft,
    headerUnchangedOnChrome:
      baseline.header?.color === chromeOnly.header?.color,
    headerChangedOnText: baseline.header?.color !== textOnly.header?.color,
    sidebarChangedOnText:
      baseline.sidebarTab?.color !== textOnly.sidebarTab?.color,
  },
};

const outPath = path.join(
  process.cwd(),
  "docs/remediation/evidence/theme-002-batch-c-drawer-probe.json",
);
await fs.writeFile(outPath, JSON.stringify(payload, null, 2));
console.log(JSON.stringify(payload.assertions, null, 2));
await browser.close();