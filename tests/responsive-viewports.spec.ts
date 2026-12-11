import { test, expect } from "@playwright/test";

const REFERENCE_PROJECTS = ["desktop-reference", "mobile-reference"] as const;

test.beforeEach(({}, testInfo) => {
  test.skip(
    !REFERENCE_PROJECTS.includes(
      testInfo.project.name as (typeof REFERENCE_PROJECTS)[number],
    ),
    "reference viewport projects only",
  );
});

test("playwright viewport matches reference compare contract", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();

  if (testInfo.project.name === "desktop-reference") {
    expect(viewport).toEqual({ width: 1920, height: 1080 });
    return;
  }

  expect(viewport).toEqual({ width: 390, height: 844 });
});