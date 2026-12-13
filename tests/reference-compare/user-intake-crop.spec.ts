import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  compareElementTopToReference,
  compareScreenshotToReference,
} from "./compare-crop";

type UserIntakeEntry = {
  id: string;
  file: string | null;
  region: string;
  status: string;
  compareTarget?: {
    dataSb?: string;
    dataLayout?: string;
    dataRegion?: string;
    regressionCeiling?: number;
  };
};

type UserIntakeManifest = {
  entries: UserIntakeEntry[];
};

const MANIFEST_PATH = path.join(
  process.cwd(),
  "references/user-intake/manifest.json",
);

const REPORT_DIR = path.join(
  process.cwd(),
  "test-results",
  "reference-compare",
);

function loadComparableEntries(): UserIntakeEntry[] {
  const manifest = JSON.parse(
    fs.readFileSync(MANIFEST_PATH, "utf8"),
  ) as UserIntakeManifest;

  return manifest.entries.filter((entry) => {
    if (!entry.file) return false;
    const target = entry.compareTarget;
    if (!target?.dataSb && !target?.dataLayout && !target?.dataRegion) return false;
    const intakePath = path.join(process.cwd(), "references/user-intake", entry.file);
    return fs.existsSync(intakePath);
  });
}

test.describe.configure({ timeout: 90_000 });

test.describe("P8 user intake crop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-reference",
      "P8 intake compare @ desktop-reference",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  const entries = loadComparableEntries();

  if (entries.length === 0) {
    test("no intake entries with file + compareTarget yet (P8.1+)", () => {
      test.info().annotations.push({
        type: "p-8-intake",
        description:
          "Add manifest entry with file and compareTarget after user screen-share.",
      });
    });
    return;
  }

  for (const entry of entries) {
    test(`${entry.id} ${entry.region} vs intake PNG`, async ({ page }, testInfo) => {
      const intakeRelative = `references/user-intake/${entry.file}`;
      const intakePath = path.join(process.cwd(), intakeRelative);
      const refMeta = await sharp(intakePath).metadata();
      const width = refMeta.width ?? 0;
      const height = refMeta.height ?? 0;
      if (!width || !height) {
        throw new Error(`Invalid intake image dimensions: ${intakePath}`);
      }

      await page.goto("/");
      const target = entry.compareTarget;
      const selector = target?.dataSb
        ? `[data-ui="${target.dataSb}"]`
        : target?.dataRegion
          ? `[data-region="${target.dataRegion}"]`
          : `[data-layout="${target?.dataLayout}"]`;
      const element = page.locator(selector).first();
      if (entry.id === "P8.11") {
        await element.scrollIntoViewIfNeeded();
      }
      await expect(element).toBeVisible();

      const elementShot = await element.screenshot();

      const shotMeta = await sharp(elementShot).metadata();
      const shotHeight = shotMeta.height ?? height;
      const useTopSlice = shotHeight > height + 4;

      const result = useTopSlice
        ? await compareElementTopToReference(
            entry.id,
            elementShot,
            intakeRelative,
            width,
            height,
          )
        : await compareScreenshotToReference(
            entry.id,
            elementShot,
            intakeRelative,
          );

      await testInfo.attach(`${entry.id}-app.png`, {
        body: elementShot,
        contentType: "image/png",
      });
      await testInfo.attach(`${entry.id}-diff.png`, {
        body: result.diffPng,
        contentType: "image/png",
      });

      const reportPath = path.join(REPORT_DIR, `p-8-${entry.id}-report.json`);
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(
        reportPath,
        JSON.stringify(
          {
            intakeId: entry.id,
            region: entry.region,
            diffPixelRatio: result.diffPixelRatio,
            matchApproxPercent: (1 - result.diffPixelRatio) * 100,
            referencePath: intakePath,
          },
          null,
          2,
        ),
      );

      const ceiling = entry.compareTarget?.regressionCeiling ?? 1;
      expect(
        result.diffPixelRatio,
        `${entry.id} diff vs user intake`,
      ).toBeLessThanOrEqual(ceiling);
    });
  }
});