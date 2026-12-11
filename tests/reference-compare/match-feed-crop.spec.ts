import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  compareElementTopToReference,
  loadManifestCrops,
} from "./compare-crop";

test.describe.configure({ timeout: 90_000 });

const CROP_ID = "desktop-main-match-feed";

/** Measured 2026-12-11 @ desktop-reference (match-feed element compare). */
export const P56_MEASURED_DIFF_RATIO = 0.789;

/** Regression ceiling — not visual acceptance. */
const P56_REGRESSION_CEILING = 0.85;

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "p56-match-feed-report.json",
);

test.describe("P5.6 match feed crop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "desktop-main-match-feed @ 1920×1080",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("match feed top vs desktop-main-match-feed.png", async ({ page }, testInfo) => {
    const crop = loadManifestCrops().find((c) => c.id === CROP_ID);
    if (!crop) throw new Error(`Missing crop ${CROP_ID}`);

    await page.goto("/");
    const stack = page.locator('[data-ui="match-dashboard"]');
    await expect(stack).toBeVisible();

    const elementShot = await stack.screenshot();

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
            "[data-ui=match-feed] element screenshot top slice resized to manifest",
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
          task: "P5.6",
          cropId: CROP_ID,
          measuredDiffPixelRatio: result.diffPixelRatio,
          matchApproxPercent: (1 - result.diffPixelRatio) * 100,
          regressionCeiling: P56_REGRESSION_CEILING,
          visualAcceptance:
            "NOT_ACCEPTED — measured compare only; ref y=494 vs app stack below SiteChrome/hero/top-events",
        },
        null,
        2,
      ),
    );

    expect(
      result.diffPixelRatio,
      `P5.6 measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(P56_REGRESSION_CEILING);
  });
});