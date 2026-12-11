import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P3.2 collapse @ 1920×1080",
  );
});

test("P3.2 collapse control toggles sidebar width and content", async ({
  page,
}) => {
  await page.goto("/");

  const aside = page.locator('[data-sb="left-sidebar"]');
  const toggle = page
    .locator('[data-sb-region="left-sidebar-toolbar"]')
    .getByRole("button", { name: "Collapse block" });
  const sportsTree = page.locator('[data-sb-region="left-sidebar-sports-tree"]');
  const main = page.locator('[data-layout-column="main"]');
  const grid = page.locator('[data-layout="betting-grid"]');

  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(sportsTree).toBeVisible();

  const expandedWidth = await aside.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );
  expect(expandedWidth).toBeGreaterThanOrEqual(252);
  expect(expandedWidth).toBeLessThanOrEqual(256);

  await toggle.click();
  await main.hover();

  await expect(aside).toHaveAttribute("data-sb-collapsed", "true");
  const collapsedToggle = page
    .locator('[data-sb-region="left-sidebar-toolbar"]')
    .getByRole("button", { name: "Expand block" });
  await expect(collapsedToggle).toHaveAttribute("aria-expanded", "false");
  await expect(sportsTree).toBeHidden();
  await expect(grid).toHaveAttribute("data-sb-left-collapsed", "true");

  const collapsedWidth = await aside.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );
  expect(collapsedWidth).toBeGreaterThanOrEqual(46);
  expect(collapsedWidth).toBeLessThanOrEqual(50);

  const mainLeftCollapsed = await main.evaluate((el) =>
    Math.round(el.getBoundingClientRect().left),
  );
  const mainWidthCollapsed = await main.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );

  const toolbar = page.locator('[data-sb-region="left-sidebar-toolbar"]');
  const railToolbarBox = await toolbar.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), top: Math.round(r.top) };
  });

  await aside.hover();
  await expect(sportsTree).toBeVisible();

  const peekToolbarBox = await toolbar.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), top: Math.round(r.top) };
  });
  expect(Math.abs(peekToolbarBox.left - railToolbarBox.left)).toBeLessThanOrEqual(1);
  expect(Math.abs(peekToolbarBox.top - railToolbarBox.top)).toBeLessThanOrEqual(1);

  const panelWidth = await page
    .locator('[data-sb-region="left-sidebar-panel"]')
    .evaluate((el) => Math.round(el.getBoundingClientRect().width));
  expect(panelWidth).toBeGreaterThanOrEqual(252);
  expect(panelWidth).toBeLessThanOrEqual(256);

  const mainLeftPeek = await main.evaluate((el) =>
    Math.round(el.getBoundingClientRect().left),
  );
  const mainWidthPeek = await main.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );
  expect(mainLeftPeek).toBe(mainLeftCollapsed);
  expect(mainWidthPeek).toBe(mainWidthCollapsed);

  const peekToggle = page
    .locator('[data-sb-region="left-sidebar-toolbar"]')
    .getByRole("button", { name: "Pin block" });
  const toggleStyle = await peekToggle.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      borderRadius: s.borderRadius,
      backgroundColor: s.backgroundColor,
    };
  });
  expect(toggleStyle.borderRadius).toMatch(/4px/);
});

test("collapsed rail toggle shows Expand block tooltip on hover", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .locator('[data-sb-region="left-sidebar-toolbar"]')
    .getByRole("button", { name: "Collapse block" })
    .click();
  const aside = page.locator('[data-sb="left-sidebar"]');
  const main = page.locator('[data-layout-column="main"]');
  const mainBox = await main.boundingBox();
  if (mainBox) {
    await page.mouse.move(mainBox.x + mainBox.width / 2, mainBox.y + 80);
  }
  await expect(aside).toHaveAttribute("data-sb-hover-peek", "false");

  const toggle = page
    .locator('[data-sb-region="left-sidebar-toolbar"]')
    .getByRole("button", { name: "Expand block" });
  await toggle.focus();
  await page.waitForTimeout(350);

  const tooltip = page.getByRole("tooltip", { name: "Expand block" });
  await expect(tooltip).toBeVisible({ timeout: 3000 });
});