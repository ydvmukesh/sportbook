import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  compareElementTopToReference,
  loadManifestCrops,
} from "./compare-crop";

test.describe.configure({ timeout: 90_000 });

const CROP_ID = "desktop-match-champ-band";

/** Measured 2026-12-11 @ desktop-reference (match-dashboard stack vs champ band). */
export const P57_MEASURED_DIFF_RATIO = 0.656;

const P57_REGRESSION_CEILING = 0.67;

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "p57-match-champ-band-report.json",
);

test.describe("P5.7 match champ band crop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "desktop-match-champ-band @ 1920×1080",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("match dashboard stack top vs desktop-match-champ-band.png", async ({
    page,
  }, testInfo) => {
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

    await testInfo.attach(`${result.cropId}-diff.png`, {
      body: result.diffPng,
      contentType: "image/png",
    });

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(
      REPORT_PATH,
      JSON.stringify(
        {
          updated: new Date().toISOString(),
          task: "P5.7",
          cropId: CROP_ID,
          measuredDiffPixelRatio: result.diffPixelRatio,
          matchApproxPercent: (1 - result.diffPixelRatio) * 100,
          regressionCeiling: P57_REGRESSION_CEILING,
        },
        null,
        2,
      ),
    );

    expect(result.diffPixelRatio).toBeLessThanOrEqual(P57_REGRESSION_CEILING);
  });
});