import { test, expect } from "@playwright/test";

const DISMISS_KEY = "sportbook:betting-panel-app-promo:dismissed";

test("diagnostic: p7:119 promo state", async ({ page }) => {

  const log: unknown[] = [];
  await page.addInitScript((key) => {
    (window as unknown as { __promoLog: unknown[] }).__promoLog = [];
    const push = (label: string) => {
      let val: string | null = null;
      try {
        val = localStorage.getItem(key);
      } catch {
        val = "ERR";
      }
      (window as unknown as { __promoLog: unknown[] }).__promoLog.push({
        label,
        storage: val,
        t: performance.now(),
      });
    };
    push("initScript");
  }, DISMISS_KEY);

  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (let i = 0; i < 20; i++) {
    const snap = await page.evaluate((key) => {
      const w = window as unknown as { __promoLog?: unknown[] };
      let storage: string | null = null;
      try {
        storage = localStorage.getItem(key);
      } catch {
        storage = "ERR";
      }
      const widget = document.querySelector('[data-region="betting-panel-mobile-app"]');
      return {
        storage,
        widgetCount: widget ? 1 : 0,
        widgetVisible: widget
          ? !!(widget as HTMLElement).offsetParent ||
            getComputedStyle(widget as Element).display !== "none"
          : false,
        log: w.__promoLog ?? [],
      };
    }, DISMISS_KEY);
    log.push({ i, ...snap });
    if (snap.widgetCount > 0) break;
    await page.waitForTimeout(500);
  }

  const afterMedia = await page.evaluate((key) => ({
    storage: localStorage.getItem(key),
    widget: document.querySelectorAll('[data-region="betting-panel-mobile-app"]').length,
  }), DISMISS_KEY);

  console.log(JSON.stringify({ log, afterMedia }, null, 2));
  await expect(page.locator('[data-region="betting-panel-mobile-app"]')).toBeVisible();
});