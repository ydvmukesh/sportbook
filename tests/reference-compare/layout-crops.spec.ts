import { test, expect } from "@playwright/test";

test.describe.configure({ timeout: 90_000 });
import fs from "node:fs";
import path from "node:path";
import {
  compareScreenshotToReference,
  loadManifestCrops,
} from "./compare-crop";

/**
 * P2.5 regression ceilings — measured 2026-12-10 @ local dev server.
 * NOT visual acceptance (reference crops remain SoT). ~11–14% pixels match loosely.
 */
const REGRESSION_CEILING: Record<string, number> = {
  "desktop-viewport-1920x1080": 0.91,
  "desktop-betting-below-header": 0.9,
  "mobile-viewport-top-728x1576": 0.89,
};

/** Documented measured diff pixel ratios from P2.5 harness baseline run. */
export const P25_MEASURED_DIFF_RATIO: Record<string, number> = {
  "desktop-viewport-1920x1080": 0.894,
  "desktop-betting-below-header": 0.886,
  "mobile-viewport-top-728x1576": 0.88,
};

const REPORT_PATH = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
  "layout-crops-report.json",
);

function cropById(id: string) {
  const entry = loadManifestCrops().find((c) => c.id === id);
  if (!entry) throw new Error(`Missing crop id ${id} in manifest`);
  return entry;
}

async function attachCompareResult(
  testInfo: import("@playwright/test").TestInfo,
  result: Awaited<ReturnType<typeof compareScreenshotToReference>>,
) {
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
        referencePath: result.referencePath,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
}

test.describe("reference layout crops", () => {
  test.beforeEach(({}, testInfo) => {
    const allowed = new Set(["desktop-reference", "mobile-reference"]);
    test.skip(
      !allowed.has(testInfo.project.name),
      "reference viewport projects only",
    );
  });

  test("desktop viewport vs desktop-viewport-1920x1080.png", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference");

    const crop = cropById("desktop-viewport-1920x1080");
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();
    const screenshot = await page.screenshot({ fullPage: false });

    const result = await compareScreenshotToReference(
      crop.id,
      screenshot,
      crop.output,
    );
    await attachCompareResult(testInfo, result);

    expect(
      result.diffPixelRatio,
      `measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(REGRESSION_CEILING[crop.id]);
  });

  test("desktop betting band vs desktop-betting-below-header.png", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-reference");

    const crop = cropById("desktop-betting-below-header");
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();

    const screenshot = await page.screenshot({
      fullPage: false,
      clip: {
        x: crop.region.x,
        y: crop.region.y,
        width: crop.region.width,
        height: crop.region.height,
      },
    });

    const result = await compareScreenshotToReference(
      crop.id,
      screenshot,
      crop.output,
    );
    await attachCompareResult(testInfo, result);

    expect(
      result.diffPixelRatio,
      `measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(REGRESSION_CEILING[crop.id]);
  });

  test("mobile first screen vs mobile-viewport-top-728x1576.png", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-reference");

    const crop = cropById("mobile-viewport-top-728x1576");
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();

    const screenshot = await page.screenshot({ fullPage: false });
    const result = await compareScreenshotToReference(
      crop.id,
      screenshot,
      crop.output,
    );
    await attachCompareResult(testInfo, result);

    expect(
      result.diffPixelRatio,
      `measured diff ${(result.diffPixelRatio * 100).toFixed(2)}%`,
    ).toBeLessThanOrEqual(REGRESSION_CEILING[crop.id]);
  });

});

test.afterAll(async () => {
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(
    REPORT_PATH,
    JSON.stringify(
      {
        updated: new Date().toISOString(),
        task: "P2.5",
        measuredDiffPixelRatio: P25_MEASURED_DIFF_RATIO,
        regressionCeiling: REGRESSION_CEILING,
        visualAcceptance: "NOT_ACCEPTED — high diff expected until P3–P8",
      },
      null,
      2,
    ),
  );
});