import { test, expect } from "@playwright/test";

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "P4.3 registration form @ desktop-reference",
  );
});

test("P4.3 By phone tab shows compact phone mega + SMS select", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "By phone" }).click();

  const phoneMega = page.locator('[data-region="registration-phone-mega"]');
  await expect(phoneMega).toBeVisible();

  await expect(phoneMega.getByRole("button", { name: /India \(\+91\)/ })).toBeVisible();
  await expect(phoneMega.getByText("+ 91")).toBeVisible();
  await expect(
    page.getByPlaceholder("81234 56789"),
  ).toBeVisible();

  const delivery = phoneMega.locator('[data-ui="sb-scroll-select"][data-name="codeDelivery"]');
  await expect(delivery).toBeVisible();
  await expect(delivery).toContainText("SMS");
});

test("P4.3 One-click tab shows country and currency selects", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "One-click" }).click();

  const oneClick = page.locator('[data-region="registration-one-click-fields"]');
  await expect(oneClick).toBeVisible();
  await expect(oneClick.locator('[data-ui="sb-scroll-select"][data-name="country"]')).toBeVisible();
  await expect(oneClick.locator('[data-ui="sb-scroll-select"][data-name="currency"]')).toBeVisible();
  await expect(page.locator('[data-region="registration-phone-mega"]')).toHaveCount(0);
});

function expectBoxInsideViewport(
  box: { x: number; y: number; width: number; height: number } | null,
  viewportHeight: number,
) {
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThan(0);
  expect(box!.y).toBeGreaterThanOrEqual(-1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewportHeight + 1);
}

test("SbScrollSelect currency listbox stays within viewport", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "One-click" }).click();

  const currency = page.locator(
    '[data-ui="sb-scroll-select"][data-name="currency"]',
  );
  await currency.locator('[data-ui="sb-scroll-select-caret"]').click();

  const list = page.locator('[data-ui="sb-scroll-select-list"]');
  await expect(list).toBeVisible();

  const vp = page.viewportSize();
  expect(vp).not.toBeNull();
  expectBoxInsideViewport(await list.boundingBox(), vp!.height);
});

test("SbScrollSelect country listbox visible after betting-panel scroll", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "One-click" }).click();

  const flyout = page.locator('[data-region="betting-panel-flyout"]');
  await expect(flyout).toBeVisible();
  await flyout.evaluate((el) => {
    el.scrollTop = Math.max(0, el.scrollHeight - el.clientHeight - 40);
  });

  const country = page.locator(
    '[data-ui="sb-scroll-select"][data-name="country"]',
  );
  await country.locator('[data-ui="sb-scroll-select-caret"]').click();

  const panel = page.locator('[data-ui="sb-scroll-select-panel"]');
  await expect(panel).toBeVisible();

  const vp = page.viewportSize();
  expect(vp).not.toBeNull();
  expectBoxInsideViewport(await panel.boundingBox(), vp!.height);
});

test("SbScrollSelect Escape closes list and restores combobox focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "One-click" }).click();
  const country = page.locator(
    '[data-ui="sb-scroll-select"][data-name="country"]',
  );
  const combobox = country.getByRole("combobox");
  await country.locator('[data-ui="sb-scroll-select-caret"]').click();
  await expect(
    page.locator('[data-ui="sb-scroll-select-panel"]'),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.locator('[data-ui="sb-scroll-select-panel"]'),
  ).toBeHidden();
  await expect(combobox).toBeFocused();
});