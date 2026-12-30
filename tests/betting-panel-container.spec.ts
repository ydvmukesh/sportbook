import { test, expect } from "@playwright/test";

function isDesktopReference(projectName: string) {
  return projectName === "desktop-reference";
}

test.beforeEach(({}, testInfo) => {
  test.skip(
    !isDesktopReference(testInfo.project.name),
    "P4.1 right rail container: desktop-reference only",
  );
});

/** P4.1 scope — column geometry + base surfaces; not pixel clone. */
test("P4.1 right rail container contract", async ({ page }) => {
  await page.goto("/");

  const aside = page.locator('[data-ui="betting-panel"]');
  await expect(aside).toBeVisible();

  const metrics = await page.evaluate(() => {
    const asideEl = document.querySelector('[data-ui="betting-panel"]');
    const innerEl = document.querySelector('[data-region="betting-panel-inner"]');
    const mainEl = document.querySelector('[data-layout-column="main"]');

    if (!asideEl || !innerEl || !mainEl) return null;

    const asideBox = asideEl.getBoundingClientRect();
    const mainBox = mainEl.getBoundingClientRect();
    const asideStyle = getComputedStyle(asideEl);
    const innerStyle = getComputedStyle(innerEl);

    return {
      asideWidth: Math.round(asideBox.width),
      topDeltaVsMain: Math.round(asideBox.top - mainBox.top),
      gapFromMain: Math.round(asideBox.left - mainBox.right),
      asideBg: asideStyle.backgroundColor,
      paddingTop: innerStyle.paddingTop,
      paddingLeft: innerStyle.paddingLeft,
      paddingRight: innerStyle.paddingRight,
      paddingBottom: innerStyle.paddingBottom,
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.topDeltaVsMain).toBe(0);
  expect(metrics!.gapFromMain).toBeGreaterThanOrEqual(6);
  expect(metrics!.gapFromMain).toBeLessThanOrEqual(12);
  expect(metrics!.asideBg).toBe("rgb(39, 106, 165)");
  expect(metrics!.paddingTop).toBe("4px");
  expect(metrics!.paddingLeft).toBe("8px");
  expect(metrics!.paddingRight).toBe("8px");
  expect(metrics!.paddingBottom).toBe("8px");
  expect(metrics!.asideWidth).toBeGreaterThanOrEqual(252);
  expect(metrics!.asideWidth).toBeLessThanOrEqual(256);
});