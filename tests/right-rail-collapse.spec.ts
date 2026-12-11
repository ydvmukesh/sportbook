import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.2 collapse @ 1920×1080",
  );
});

test("P4.2 collapse shows vertical edge; click toggle expands", async ({
  page,
}) => {
  await page.goto("/");

  const aside = page.locator('[data-sb="right-rail"]');
  const collapseToggle = page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse block" });
  const registration = page.locator('[data-sb-region="registration-widget"]');
  const collapsedEdge = page.locator('[data-sb-region="right-rail-collapsed-edge"]');
  const grid = page.locator('[data-layout="betting-grid"]');

  await expect(collapseToggle).toBeVisible();
  await expect(registration).toBeVisible();
  expect(
    await aside.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
  ).toBeGreaterThanOrEqual(252);

  await collapseToggle.click();

  await expect(aside).toHaveAttribute("data-sb-collapsed", "true");
  await expect(collapsedEdge).toBeVisible();
  await expect(registration).toBeHidden();
  await expect(grid).toHaveAttribute("data-sb-right-collapsed", "true");

  const collapsedWidth = await aside.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );
  expect(collapsedWidth).toBeGreaterThanOrEqual(46);
  expect(collapsedWidth).toBeLessThanOrEqual(50);

  const expandToggle = page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse/Expand" });
  await expect(expandToggle).toHaveAttribute("aria-expanded", "false");

  await expandToggle.click();

  await expect(aside).toHaveAttribute("data-sb-collapsed", "false");
  await expect(collapsedEdge).toBeHidden();
  await expect(registration).toBeVisible();
  const expandedWidth = await aside.evaluate((el) =>
    Math.round(el.getBoundingClientRect().width),
  );
  expect(expandedWidth).toBeGreaterThanOrEqual(252);
  expect(expandedWidth).toBeLessThanOrEqual(256);
});

test("P4.2 collapsed REGISTRATION strip click expands rail", async ({ page }) => {
  await page.goto("/");

  await page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse block" })
    .click();

  const collapsedEdge = page.locator('[data-sb-region="right-rail-collapsed-edge"]');
  await expect(collapsedEdge).toBeVisible();

  await collapsedEdge.getByRole("button", { name: "Registration" }).click();

  await expect(page.locator('[data-sb="right-rail"]')).toHaveAttribute(
    "data-sb-collapsed",
    "false",
  );
  await expect(page.locator('[data-sb-region="registration-widget"]')).toBeVisible();
});

test("collapsed right rail does not expand on hover alone", async ({ page }) => {
  await page.goto("/");

  await page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse block" })
    .click();

  const aside = page.locator('[data-sb="right-rail"]');
  const registration = page.locator('[data-sb-region="registration-widget"]');

  await aside.hover();
  await page.locator('[data-layout-column="main"]').hover();
  await expect(registration).toBeHidden();
});

test("collapsed right rail toggle shows Collapse/Expand tooltip on focus", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse block" })
    .click();

  const toggle = page
    .locator('[data-sb-region="right-rail-toolbar"]')
    .getByRole("button", { name: "Collapse/Expand" });
  await toggle.focus();

  const tooltip = page.getByRole("tooltip", { name: "Collapse/Expand" });
  await expect(tooltip).toBeVisible({ timeout: 3000 });
});