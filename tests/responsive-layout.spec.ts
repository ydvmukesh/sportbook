import { test, expect, type Page } from "@playwright/test";

/**
 * Responsive no-overlap guard — columns never overlap, no horizontal page
 * scroll, match rows keep odds inside the row and scores never collide with
 * team names. Runs every width in one project (viewport is set per case).
 *
 * Covers both scrollbar models: overlay (0px, macOS / mobile) and classic
 * (15px, Windows) — the fixed right rail must track the real gutter.
 */ 

const WIDTHS = [
  1920, 1600, 1536, 1440, 1366, 1280, 1279, 1200, 1100, 1024, 1023, 900, 768,
  767, 600, 430, 390, 360, 320,
] as const;

const CLASSIC_SCROLLBAR_CSS =
  "[data-layout-column=main]::-webkit-scrollbar{width:15px}";

test.beforeEach(({ browserName }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium" || browserName !== "chromium",
    "chromium project only (sets its own viewports)",
  );
});

type LayoutReport = { issues: string[] };

async function collectLayoutIssues(page: Page): Promise<LayoutReport> {
  return page.evaluate(() => {
    const issues: string[] = [];
    const rect = (el: Element) => el.getBoundingClientRect();
    const isShown = (el: Element | null): el is HTMLElement =>
      !!el && getComputedStyle(el).display !== "none" && rect(el).width > 0;

    const track = document.querySelector('[data-region="main-column-track"]');
    if (!track) return { issues: ["main-column-track missing"] };
    const trackBox = rect(track);

    for (const side of ["left", "right"] as const) {
      const column = document.querySelector(`[data-layout-column="${side}"]`);
      if (!isShown(column)) continue;
      const box = rect(column);
      if (box.right > trackBox.left + 0.5 && box.left < trackBox.right - 0.5) {
        issues.push(`${side} column overlaps main track`);
      }
      if (box.right > window.innerWidth + 0.5) {
        issues.push(`${side} column exceeds viewport`);
      }
    }

    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth) issues.push("document scrolls horizontally");

    for (const row of document.querySelectorAll('[data-ui="match-row"]')) {
      const rowBox = rect(row);
      const markets = row.querySelector('[data-ui="match-markets-row"]');
      if (markets) {
        const box = rect(markets);
        if (box.right > rowBox.right + 1 || box.left < rowBox.left - 1) {
          issues.push("markets row overflows match row");
        }
      }
      const anchor = row.querySelector("a.group\\/match");
      if (!anchor) continue;
      const anchorBox = rect(anchor);
      for (const line of anchor.children) {
        const [, name, score] = Array.from(line.children);
        if (!isShown(name ?? null) || !isShown(score ?? null)) continue;
        if (rect(name).right > rect(score).left + 1) issues.push("team name overlaps score");
        if (rect(score).right > anchorBox.right + 1) issues.push("score clipped");
      }
      const summary = anchor.nextElementSibling;
      if (isShown(summary) && anchorBox.right > rect(summary).left + 1) {
        issues.push("team block overlaps score summary");
      }
    }

    const head = document.querySelector('[data-ui="match-champ-markets-head"]');
    const firstRowMarkets = document.querySelector('[data-ui="match-markets-row"]');
    if (isShown(head) && firstRowMarkets && head.children[1] && firstRowMarkets.children[1]) {
      if (isShown(head.children[1]) !== isShown(firstRowMarkets.children[1])) {
        issues.push("header / row double-chance visibility mismatch");
      }
    }

    const tabs = document.querySelector('[data-ui="match-dashboard-toolbar"] [role="tablist"]');
    if (isShown(tabs)) {
      const tops = new Set(
        Array.from(tabs.children)
          .filter((el) => rect(el).width > 0)
          .map((el) => Math.round(rect(el).top)),
      );
      if (tops.size > 1) issues.push("toolbar tabs wrap");
    }

    return { issues: [...new Set(issues)] };
  });
}

for (const scrollbar of ["overlay", "classic"] as const) {
  test.describe(`responsive layout (${scrollbar} scrollbar)`, () => {
    for (const width of WIDTHS) {
      test(`no overlap @ ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        if (scrollbar === "classic") {
          await page.addInitScript((css) => {
            document.addEventListener("DOMContentLoaded", () => {
              const style = document.createElement("style");
              style.textContent = css;
              document.head.appendChild(style);
            });
          }, CLASSIC_SCROLLBAR_CSS);
        }
        await page.goto("/");
        await expect(page.locator('[data-ui="match-row"]').first()).toBeVisible();

        const states: Array<"default" | "left" | "right"> =
          width >= 1024 ? ["default", "left", "right"] : ["default"];

        for (const state of states) {
          if (state !== "default") {
            await page.reload();
            await expect(page.locator('[data-ui="match-row"]').first()).toBeVisible();
            await page
              .locator(
                `[data-layout-column="${state}"] button[aria-label*="ollapse"], [data-layout-column="${state}"] button[aria-label*="xpand"]`,
              )
              .first()
              .click();
            await page.mouse.move(width / 2, 4);
          }
          await expect
            .poll(async () => (await collectLayoutIssues(page)).issues, {
              message: `${scrollbar} ${width}px ${state}`,
              timeout: 3000,
            })
            .toEqual([]);
        }
      });
    }
  });
}
