import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  compareElementTopToReference,
  loadManifestCrops,
} from "./compare-crop";

test.describe.configure({ timeout: 90_000 });

const CROP_ID = "desktop-express-panels";

/** Measured 2026-12-11 @ desktop-reference (express-panels element compare). */
export const P61_MEASURED_DIFF_RATIO = 0.624;

/** Regression ceiling — not visual acceptance. */
const P61_REGRESSION_CEILING = 0.64;

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "p61-express-panels-report.json",
);

test.describe("P6.1 express panels crop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "desktop-express-panels @ 1920×1080",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("express panels region vs desktop-express-panels.png", async ({
    page,
  }, testInfo) => {
    const crop = loadManifestCrops().find((c) => c.id === CROP_ID);
    if (!crop) throw new Error(`Missing crop ${CROP_ID}`);

    await page.goto("/");
    const region = page.locator('[data-ui="express-panels"]');
    await expect(region).toBeVisible();
    await region.scrollIntoViewIfNeeded();

    const elementShot = await region.screenshot();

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
            "[data-ui=express-panels] element screenshot top slice resized to manifest 1254×260",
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
          task: "P6.1",
          cropId: CROP_ID,
          measuredDiffPixelRatio: result.diffPixelRatio,
          matchApproxPercent: (1 - result.diffPixelRatio) * 100,
          regressionCeiling: P61_REGRESSION_CEILING,
          visualAcceptance:
            "NOT_ACCEPTED — element compare vs manifest crop y=5780 (dual accumulator band)",
        },
        null,
        2,
      ),
    );

    expect(
      result.diffPixelRatio,
      `P6.1 measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(P61_REGRESSION_CEILING);
  });
});