import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  compareElementToReferenceTopBand,
  loadManifestCrops,
} from "./compare-crop";

test.describe.configure({ timeout: 90_000 });

const CROP_ID = "desktop-main-hero";

/** Upper banner band only (excludes game tile footer in manifest crop). */
const HERO_ART_BAND_HEIGHT = 190;

/** Measured 2026-12-10 @ desktop-reference (authorized Serie A banner vs ref top band). */
export const P51_MEASURED_DIFF_RATIO = 0.849;

/** Regression ceiling — not visual acceptance. */
const P51_REGRESSION_CEILING = 0.9;

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "p51-main-hero-report.json",
);

test.describe("P5.1 main hero crop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "desktop-main-hero @ 1920×1080",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("main hero region top vs desktop-main-hero.png", async ({ page }, testInfo) => {
    const crop = loadManifestCrops().find((c) => c.id === CROP_ID);
    if (!crop) throw new Error(`Missing crop ${CROP_ID}`);

    await page.goto("/");
    await expect(page.locator('[data-ui="main-hero"]')).toBeVisible();

    const region = page.locator('[data-ui="main-hero"]');
    const elementShot = await region.screenshot();

    const result = await compareElementToReferenceTopBand(
      crop.id,
      elementShot,
      crop.output,
      crop.region.width,
      HERO_ART_BAND_HEIGHT,
    );

    await testInfo.attach(`${result.cropId}-app.png`, {
      body: elementShot,
      contentType: "image/png",
    });
    await testInfo.attach(`${result.cropId}-diff.png`, {
      body: result.diffPng,
      contentType: "image/png",
    });

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(
      REPORT_PATH,
      JSON.stringify(
        {
          cropId: result.cropId,
          diffPixelRatio: result.diffPixelRatio,
          width: result.width,
          height: result.height,
          measuredAt: new Date().toISOString(),
        },
        null,
        2,
      ),
    );

    expect(result.diffPixelRatio).toBeLessThan(P51_REGRESSION_CEILING);
  });
});