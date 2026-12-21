import { test, expect } from "@playwright/test";

/**
 * THEME-002 Batch C closure probes (not full-suite gates).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "Batch C probes @ desktop-reference only",
  );
});

const pickDrawerStyles = () => {
  const pick = (sel: string) => {
    const n = document.querySelector(sel);
    if (!n) return null;
    const cs = getComputedStyle(n);
    return {
      color: cs.color,
      borderLeft: cs.borderLeftColor,
    };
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

async function openUefaMarketsDrawer(page: import("@playwright/test").Page) {
  await page.goto("/");
  const more = page
    .locator('[data-ui="match-champ"]')
    .filter({ hasText: "UEFA" })
    .locator('[data-ui="match-odds-more"]')
    .first();
  await expect(more).toBeVisible();
  await more.click();
  await page.waitForSelector(
    '[data-ui="match-markets-drawer"] [class*="border-dashboard-chrome-fg"]',
  );
}

test("markets drawer dashboard-chrome-fg independent of text-on-nav", async ({
  page,
}) => {
  await openUefaMarketsDrawer(page);
  const baseline = await page.evaluate(pickDrawerStyles);

  await page.addStyleTag({
    content: ":root { --color-dashboard-chrome-fg: #ff00ff !important; }",
  });
  const chromeOnly = await page.evaluate(pickDrawerStyles);

  await openUefaMarketsDrawer(page);
  await page.evaluate(() => {
    document.documentElement.style.setProperty("--color-text-on-nav", "#66ff66");
  });
  const textOnly = await page.evaluate(pickDrawerStyles);

  expect(baseline.hairline).not.toBeNull();
  expect(baseline.hairline!.borderLeft).not.toBe(chromeOnly.hairline!.borderLeft);
  expect(textOnly.hairline!.borderLeft).toBe(baseline.hairline!.borderLeft);
  expect(chromeOnly.header!.color).toBe(baseline.header!.color);
  expect(textOnly.header!.color).not.toBe(baseline.header!.color);
});

test("Batch C promo surfaces default colors @ tablet and mobile", async ({
  page,
}) => {
  const viewports = [
    { width: 768, height: 1024, id: "tablet768x1024" },
    { width: 390, height: 844, id: "mobile390x844" },
  ] as const;

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");

    const sample = await page.evaluate(() => {
      const heroText = document.querySelector(
        '[data-ui="main-hero"] h2, [data-ui="main-hero-carousel"] h2',
      );
      const dot = document.querySelector(
        '[data-ui="main-hero-carousel"] button[role="tab"]',
      );
      const dash = document.querySelector('[data-ui="match-dashboard"]');
      const cs = (el: Element | null) => (el ? getComputedStyle(el) : null);
      return {
        heroColor: cs(heroText)?.color ?? null,
        dotBg: cs(dot)?.backgroundColor ?? null,
        dashBg: cs(dash)?.backgroundColor ?? null,
      };
    });

    expect(sample.heroColor, vp.id).toMatch(/255,\s*255,\s*255|oklab/);
    expect(sample.dashBg, vp.id).toBe("rgb(255, 255, 255)");
  }
});

test("promo surfaces independent of text-on-nav override", async ({ page }) => {
  await page.goto("/");

  const baseline = await page.evaluate(() => {
    const heroText = document.querySelector(
      '[data-ui="main-hero"] h2, [data-ui="main-hero-carousel"] h2',
    );
    const dot = document.querySelector(
      '[data-ui="main-hero-carousel"] button[role="tab"][aria-selected="true"]',
    );
    const cs = (el: Element | null) => (el ? getComputedStyle(el).color : null);
    const bg = (el: Element | null) =>
      el ? getComputedStyle(el).backgroundColor : null;
    return { hero: cs(heroText), dot: bg(dot) };
  });

  await page.evaluate(() => {
    document.documentElement.style.setProperty("--color-text-on-nav", "#66ff66");
  });

  const textOnly = await page.evaluate(() => {
    const heroText = document.querySelector(
      '[data-ui="main-hero"] h2, [data-ui="main-hero-carousel"] h2',
    );
    const dot = document.querySelector(
      '[data-ui="main-hero-carousel"] button[role="tab"][aria-selected="true"]',
    );
    const cs = (el: Element | null) => (el ? getComputedStyle(el).color : null);
    const bg = (el: Element | null) =>
      el ? getComputedStyle(el).backgroundColor : null;
    return { hero: cs(heroText), dot: bg(dot) };
  });

  expect(textOnly.hero).toBe(baseline.hero);
  expect(textOnly.dot).toBe(baseline.dot);
});