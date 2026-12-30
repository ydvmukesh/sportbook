import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "theme token probe on chromium");
});

test("semantic theme tokens are applied on document root", async ({ page }) => {
  await page.goto("/");
  const tokens = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    return {
      pageBg: root.getPropertyValue("color-page-bg").trim(),
      navMid: root.getPropertyValue("color-nav-mid").trim(),
      accentCta: root.getPropertyValue("color-accent-cta").trim(),
      sidebarWidth: root.getPropertyValue("layout-sidebar-width").trim(),
      bettingPanelWidth: root
        .getPropertyValue("layout-betting-panel-width")
        .trim(),
      bodyBackground: body.backgroundColor,
      fontSizeBase: root.getPropertyValue("font-size-base").trim(),
      bodyFontSize: body.fontSize,
      bodyFontFamily: body.fontFamily,
      borderSubtle: root.getPropertyValue("color-border-subtle").trim(),
      columnGap: root.getPropertyValue("layout-column-gap").trim(),
      radiusSm: root.getPropertyValue("radius-sm").trim(),
      heroHeight: root.getPropertyValue("layout-hero-height").trim(),
      siteHeaderHeight: root
        .getPropertyValue("layout-site-header-height")
        .trim(),
    };
  });
  expect(tokens.pageBg).toBe("#1c4268");
  expect(tokens.navMid).toBe("#276aa5");
  expect(tokens.accentCta).toBe("#7eac2f");
  expect(tokens.sidebarWidth).toBe("254px");
  expect(tokens.bettingPanelWidth).toBe("254px");
  expect(tokens.bodyBackground).toBe("rgb(28, 66, 104)");
  expect(tokens.fontSizeBase).toBe("16px");
  expect(tokens.bodyFontSize).toBe("16px");
  expect(tokens.bodyFontFamily.toLowerCase()).toContain("roboto");
  expect(tokens.borderSubtle).toMatch(
    /^#d1d7db|hsl\(208,\s*31%,\s*45%\)$/i,
  );
  expect(tokens.columnGap).toBe("12px");
  expect(tokens.radiusSm).toBe("4px");
  expect(tokens.heroHeight).toBe("248px");
  expect(tokens.siteHeaderHeight).toBe("146px");
});