import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const COLOR_THRESHOLD = 42;

export type CropManifestEntry = {
  id: string;
  output: string;
  region: { x: number; y: number; width: number; height: number };
};

export type CompareCropResult = {
  cropId: string;
  referencePath: string;
  width: number;
  height: number;
  diffPixels: number;
  totalPixels: number;
  diffPixelRatio: number;
  diffPng: Buffer;
};

export function loadManifestCrops(): CropManifestEntry[] {
  const manifestPath = path.join(
    process.cwd(),
    "references/crops/manifest.json",
  );
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    crops: CropManifestEntry[];
  };
  return manifest.crops;
}

export function cropPathFromManifest(relativeOutput: string): string {
  return path.join(process.cwd(), relativeOutput.replace(/^\//, ""));
}

async function comparePngBuffers(
  cropId: string,
  referencePathLabel: string,
  screenshot: Buffer,
  referencePng: Buffer,
): Promise<CompareCropResult> {
  const refMeta = await sharp(referencePng).metadata();
  const width = refMeta.width ?? 0;
  const height = refMeta.height ?? 0;

  const refRaw = await sharp(referencePng)
    .ensureAlpha()
    .resize(width, height)
    .raw()
    .toBuffer();
  const shotRaw = await sharp(screenshot)
    .ensureAlpha()
    .resize(width, height)
    .raw()
    .toBuffer();

  const diffRaw = Buffer.alloc(refRaw.length);
  let diffPixels = 0;
  const totalPixels = width * height;

  for (let i = 0; i < refRaw.length; i += 4) {
    const dr = Math.abs(refRaw[i] - shotRaw[i]);
    const dg = Math.abs(refRaw[i + 1] - shotRaw[i + 1]);
    const db = Math.abs(refRaw[i + 2] - shotRaw[i + 2]);
    const different = dr + dg + db > COLOR_THRESHOLD;
    if (different) {
      diffPixels += 1;
      diffRaw[i] = 255;
      diffRaw[i + 1] = 0;
      diffRaw[i + 2] = 0;
      diffRaw[i + 3] = 255;
    } else {
      diffRaw[i] = shotRaw[i];
      diffRaw[i + 1] = shotRaw[i + 1];
      diffRaw[i + 2] = shotRaw[i + 2];
      diffRaw[i + 3] = 255;
    }
  }

  const diffPng = await sharp(diffRaw, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toBuffer();

  return {
    cropId,
    referencePath: referencePathLabel,
    width,
    height,
    diffPixels,
    totalPixels,
    diffPixelRatio: diffPixels / totalPixels,
    diffPng,
  };
}

export async function compareScreenshotToReference(
  cropId: string,
  screenshot: Buffer,
  referenceRelativePath: string,
): Promise<CompareCropResult> {
  const referencePath = cropPathFromManifest(referenceRelativePath);
  const referencePng = await sharp(referencePath).png().toBuffer();
  return comparePngBuffers(cropId, referencePath, screenshot, referencePng);
}

/** Top slice of a tall element screenshot, resized to reference crop dimensions. */
export async function compareElementTopToReference(
  cropId: string,
  elementScreenshot: Buffer,
  referenceRelativePath: string,
  targetWidth: number,
  targetHeight: number,
): Promise<CompareCropResult> {
  const meta = await sharp(elementScreenshot).metadata();
  const sourceWidth = meta.width ?? targetWidth;
  const sourceHeight = meta.height ?? targetHeight;
  const extractHeight = Math.min(sourceHeight, targetHeight);

  const topSlice = await sharp(elementScreenshot)
    .extract({
      left: 0,
      top: 0,
      width: sourceWidth,
      height: extractHeight,
    })
    .resize(targetWidth, targetHeight, { fit: "fill" })
    .png()
    .toBuffer();

  return compareScreenshotToReference(
    cropId,
    topSlice,
    referenceRelativePath,
  );
}

/**
 * Compare app hero element to the upper band of a manifest crop (excludes footer
 * e.g. game tiles in `desktop-main-hero` reference PNG).
 */
export async function compareElementToReferenceTopBand(
  cropId: string,
  elementScreenshot: Buffer,
  referenceRelativePath: string,
  targetWidth: number,
  bandHeight: number,
): Promise<CompareCropResult> {
  const referencePath = cropPathFromManifest(referenceRelativePath);
  const refBand = await sharp(referencePath)
    .extract({
      left: 0,
      top: 0,
      width: targetWidth,
      height: bandHeight,
    })
    .png()
    .toBuffer();

  const appBand = await sharp(elementScreenshot)
    .resize(targetWidth, bandHeight, { fit: "fill" })
    .png()
    .toBuffer();

  return comparePngBuffers(
    cropId,
    referencePath,
    appBand,
    refBand,
  );
}