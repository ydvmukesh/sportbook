import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "deck section order @ 1920×1080",
  );
});

test("deck sections appear in reference order (favorites → recommended → top competitions → top games)", async ({
  page,
}) => {
  await page.goto("/");

  const order = await page.evaluate(() => {
    const regions = [
      "left-sidebar-favorites",
      "left-sidebar-recommended",
      "left-sidebar-top-competitions",
      "left-sidebar-top-games",
    ];
    return regions.map((id) => {
      const el = document.querySelector(`[data-sb-region="${id}"]`);
      if (!el) return -1;
      const rect = el.getBoundingClientRect();
      return Math.round(rect.top);
    });
  });

  for (let i = 0; i < order.length; i++) {
    expect(order[i]).toBeGreaterThanOrEqual(0);
    if (i > 0) expect(order[i - 1]).toBeLessThan(order[i]);
  }
});