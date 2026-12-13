import { test, expect } from "@playwright/test";

function isDesktopReference(projectName: string) {
  return projectName === "desktop-reference";
}

function isTabletChrome(projectName: string) {
  return projectName === "tablet-chrome";
}

test.beforeEach(({}, testInfo) => {
  const name = testInfo.project.name;
  test.skip(
    !isDesktopReference(name) && !isTabletChrome(name),
    "P3.1 container metrics: desktop-reference or tablet-chrome only",
  );
});

/** P3.1 scope only — not P3.2–P3.10 content or full-sidebar pixel diff. */
test("P3.1 left sidebar container contract", async ({ page }, testInfo) => {
  await page.goto("/");

  const desktop = isDesktopReference(testInfo.project.name);

  const aside = page.locator('[data-ui="left-sidebar"]');
  await expect(aside).toBeVisible();

  const metrics = await page.evaluate(() => {
    const asideEl = document.querySelector('[data-ui="left-sidebar"]');
    const innerEl = document.querySelector('[data-region="left-sidebar-inner"]');
    const mainEl = document.querySelector('[data-layout-column="main"]');
    const mobileLeft = document.querySelector('[data-layout-column="mobile-left"]');

    if (!asideEl || !innerEl || !mainEl) return null;

    const asideBox = asideEl.getBoundingClientRect();
    const mainBox = mainEl.getBoundingClientRect();
    const asideStyle = getComputedStyle(asideEl);
    const innerStyle = getComputedStyle(innerEl);

    return {
      asideWidth: Math.round(asideBox.width),
      topDeltaVsMain: Math.round(asideBox.top - mainBox.top),
      gapToMain: Math.round(mainBox.left - asideBox.right),
      asideBg: asideStyle.backgroundColor,
      borderTopWidth: asideStyle.borderTopWidth,
      paddingTop: innerStyle.paddingTop,
      paddingLeft: innerStyle.paddingLeft,
      paddingRight: innerStyle.paddingRight,
      paddingBottom: innerStyle.paddingBottom,
      mobileLeftDisplayed:
        mobileLeft && getComputedStyle(mobileLeft).display !== "none",
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.topDeltaVsMain).toBe(0);
  expect(metrics!.gapToMain).toBeGreaterThanOrEqual(10);
  expect(metrics!.gapToMain).toBeLessThanOrEqual(14);
  expect(metrics!.asideBg).toBe("rgb(26, 67, 113)"); /* --color-sidebar-column #1a4371 */
  expect(metrics!.borderTopWidth).toBe("0px");
  expect(metrics!.paddingTop).toBe("4px");
  expect(metrics!.paddingLeft).toBe("0px");
  expect(metrics!.paddingRight).toBe("0px");
  expect(metrics!.paddingBottom).toBe("8px");
  expect(metrics!.mobileLeftDisplayed).toBe(false);

  if (desktop) {
    expect(metrics!.asideWidth).toBeGreaterThanOrEqual(252);
    expect(metrics!.asideWidth).toBeLessThanOrEqual(256);
  } else {
    expect(metrics!.asideWidth).toBeGreaterThanOrEqual(174);
    expect(metrics!.asideWidth).toBeLessThanOrEqual(178);
  }
});