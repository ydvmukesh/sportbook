import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.resolve("test-results/scroll-flash-stress");

function kind(r: number, g: number, b: number) {
  if (r >= 245 && g >= 245 && b >= 245) return "white";
  if (
    Math.abs(r - 28) <= 10 &&
    Math.abs(g - 66) <= 12 &&
    Math.abs(b - 104) <= 14
  ) {
    return "navy";
  }
  return "other";
}

async function regionStats(
  buf: Buffer,
  box: { x0: number; x1: number; y0: number; y1: number },
) {
  const { data, info } = await sharp(buf)
    .extract({
      left: box.x0,
      top: box.y0,
      width: box.x1 - box.x0,
      height: box.y1 - box.y0,
    })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let white = 0;
  let navy = 0;
  let n = 0;
  for (let y = 0; y < info.height; y += 2) {
    for (let x = 0; x < info.width; x += 2) {
      const i = (y * info.width + x) * info.channels;
      const k = kind(data[i], data[i + 1], data[i + 2]);
      if (k === "white") white += 1;
      if (k === "navy") navy += 1;
      n += 1;
    }
  }
  return {
    whitePct: Number(((white / n) * 100).toFixed(1)),
    navyPct: Number(((navy / n) * 100).toFixed(1)),
    n,
  };
}

async function flashMetricsFromScreenshot(buf: Buffer) {
  const meta = await sharp(buf).metadata();
  const h = meta.height ?? 1080;
  const gutter = await regionStats(buf, { x0: 0, x1: 8, y0: 90, y1: h });
  const listing = await regionStats(buf, {
    x0: 300,
    x1: 1600,
    y0: 560,
    y1: Math.min(1040, h),
  });
  return { gutter, listing };
}

test.describe("desktop scroll flash stress", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("scrollbar on viewport edge; aggressive wheel stress has no gutter wash", async ({
    page,
  }, testInfo) => {
    const project =
      typeof testInfo.project.name === "string" ? testInfo.project.name : "default";
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForSelector('[data-ui="match-row"]');

    const scrollMeta = await page.evaluate(() => {
      const shell = document.querySelector('[data-layout="sportbook-shell"]');
      const main = document.querySelector('[data-layout-column="main"]');
      return {
        windowY: window.scrollY,
        shellOverflow: shell ? getComputedStyle(shell).overflowY : null,
        mainOverflow: main ? getComputedStyle(main).overflowY : null,
        mainScrollH: main instanceof HTMLElement ? main.scrollHeight : 0,
        mainClientH: main instanceof HTMLElement ? main.clientHeight : 0,
        mainRight: main instanceof HTMLElement ? main.getBoundingClientRect().right : 0,
        innerWidth: window.innerWidth,
        docClientWidth: document.documentElement.clientWidth,
      };
    });

    expect(scrollMeta.windowY).toBe(0);
    expect(scrollMeta.shellOverflow).toBe("hidden");
    expect(scrollMeta.mainOverflow).toBe("auto");
    expect(scrollMeta.mainScrollH).toBeGreaterThan(scrollMeta.mainClientH + 100);
    expect(scrollMeta.mainRight).toBeGreaterThan(scrollMeta.innerWidth - 2);
    expect(scrollMeta.mainScrollH).toBeGreaterThan(scrollMeta.mainClientH);

    const client = await page.context().newCDPSession(page);
    const frames: Buffer[] = [];
    client.on("Page.screencastFrame", async (event) => {
      frames.push(Buffer.from(event.data, "base64"));
      try {
        await client.send("Page.screencastFrameAck", {
          sessionId: event.sessionId,
        });
      } catch {
        /* closed */
      }
    });
    await client.send("Page.startScreencast", {
      format: "jpeg",
      quality: 60,
      maxWidth: 1920,
      maxHeight: 1080,
      everyNthFrame: 1,
    });

    await page.mouse.move(960, 540);
    for (let i = 0; i < 20; i += 1) await page.mouse.wheel(0, 1400);
    for (let i = 0; i < 20; i += 1) await page.mouse.wheel(0, -1400);
    await page.waitForTimeout(150);
    await client.send("Page.stopScreencast");

    let washed = 0;
    let worstGutterWhite = 0;
    let worstListingWhite = 0;
    let worstIdx = -1;

    for (let i = 0; i < frames.length; i += 1) {
      const stats = await flashMetricsFromScreenshot(frames[i]);
      const bad = stats.gutter.whitePct > 2 || stats.listing.whitePct > 88;
      if (bad) washed += 1;
      if (stats.gutter.whitePct > worstGutterWhite) {
        worstGutterWhite = stats.gutter.whitePct;
        worstIdx = i;
      }
      worstListingWhite = Math.max(worstListingWhite, stats.listing.whitePct);
    }

    const report = {
      project,
      frames: frames.length,
      washed,
      worstGutterWhite,
      worstListingWhite,
      scrollMeta,
    };
    fs.writeFileSync(
      path.join(OUT_DIR, `${project}-report.json`),
      JSON.stringify(report, null, 2),
    );

    if (worstIdx >= 0) {
      fs.writeFileSync(
        path.join(OUT_DIR, `${project}-worst.jpg`),
        frames[worstIdx],
      );
    }

    expect(
      washed,
      `unexpected flash frames: ${JSON.stringify(report)}`,
    ).toBe(0);
  });
});