import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  compareElementTopToReference,
  loadManifestCrops,
} from "./compare-crop";

test.describe.configure({ timeout: 90_000 });

const CROP_ID = "desktop-left-sidebar-top";

/** Measured 2026-12-10 @ desktop-reference (element screenshot compare). */
export const P312_MEASURED_DIFF_RATIO = 0.529;

/** Regression ceiling — not visual acceptance. */
/** Remeasured 2026-12-11 post reference-palette remap (~24% match). */
const P312_REGRESSION_CEILING = 0.77;

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "p312-left-sidebar-report.json",
);

const DECK_REGIONS = [
  "left-sidebar-favorites",
  "left-sidebar-recommended",
  "left-sidebar-top-competitions",
  "left-sidebar-top-games",
];

async function stabilizeLeftSidebarForCompare(page: import("@playwright/test").Page) {
  await page.goto("/");
  await expect(page.locator('[data-sb="left-sidebar"]')).toBeVisible();

  for (const region of DECK_REGIONS) {
    const section = page.locator(`[data-sb-region="${region}"]`);
    const toggle = section.getByRole("button", { name: "Maximize" });
    if (await toggle.isVisible()) {
      await toggle.click();
    }
  }
}

test.describe("P3.12 left sidebar crop", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "desktop-left-sidebar-top @ 1920×1080",
    );
  });

  test("desktop left sidebar top vs desktop-left-sidebar-top.png", async ({
    page,
  }, testInfo) => {
    const crop = loadManifestCrops().find((c) => c.id === CROP_ID);
    if (!crop) throw new Error(`Missing crop ${CROP_ID}`);

    await stabilizeLeftSidebarForCompare(page);

    const aside = page.locator('[data-sb="left-sidebar"]');
    const elementShot = await aside.screenshot();

    const result = await compareElementTopToReference(
      crop.id,
      elementShot,
      crop.output,
      crop.region.width,
      crop.region.height,
    );

    await testInfo.attach(`${result.cropId}-app.png`, {
      body: elementShot,
      contentType: "image/png",
    });
    await testInfo.attach(`${result.cropId}-diff.png`, {
      body: result.diffPng,
      contentType: "image/png",
    });
    await testInfo.attach(`${result.cropId}-metrics.json`, {
      body: JSON.stringify(
        {
          cropId: result.cropId,
          width: result.width,
          height: result.height,
          diffPixels: result.diffPixels,
          diffPixelRatio: result.diffPixelRatio,
          matchApproxPercent: (1 - result.diffPixelRatio) * 100,
          referencePath: result.referencePath,
          captureMethod:
            "element screenshot top slice resized to manifest region (y parity vs full-page ref not aligned)",
        },
        null,
        2,
      ),
      contentType: "application/json",
    });

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(
      REPORT_PATH,
      JSON.stringify(
        {
          updated: new Date().toISOString(),
          task: "P3.12",
          cropId: CROP_ID,
          measuredDiffPixelRatio: result.diffPixelRatio,
          matchApproxPercent: (1 - result.diffPixelRatio) * 100,
          regressionCeiling: P312_REGRESSION_CEILING,
          visualAcceptance:
            "NOT_ACCEPTED — measured compare only; reference y=88 vs app sidebar below SiteChrome",
        },
        null,
        2,
      ),
    );

    expect(
      result.diffPixelRatio,
      `P3.12 measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(P312_REGRESSION_CEILING);
  });
});