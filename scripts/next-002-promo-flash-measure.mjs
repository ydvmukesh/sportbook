/**
 * NEXT-002 promo flash measure — scenarios A (dismissed) + B (fresh).
 */
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const DISMISS_KEY = "sportbook:betting-panel-app-promo:dismissed";
const pageUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000/";
const outPath = path.join(
  process.cwd(),
  "docs/remediation/evidence/next-002-promo-flash-measure.json",
);

const PROBE_INIT = () => {
  const probe = {
    navigationStart: performance.timeOrigin,
    samples: [],
    layoutShifts: [],
    firstVisibleAt: null,
    firstHiddenAfterVisibleAt: null,
    maxVisibleDurationMs: 0,
    domEverPresent: false,
    paintedVisibleEver: false,
  };

  const isPaintedVisible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    if (parseFloat(cs.opacity) < 0.01) return false;
    return true;
  };

  let visibleSince = null;

  const sample = () => {
    const el = document.querySelector('[data-region="betting-panel-mobile-app"]');
    const domPresent = Boolean(el);
    const paintedVisible = isPaintedVisible(el);
    const t = performance.now();

    if (domPresent) probe.domEverPresent = true;
    if (paintedVisible) {
      probe.paintedVisibleEver = true;
      if (probe.firstVisibleAt === null) probe.firstVisibleAt = t;
      if (visibleSince === null) visibleSince = t;
    } else if (visibleSince !== null) {
      const dur = t - visibleSince;
      if (dur > probe.maxVisibleDurationMs) probe.maxVisibleDurationMs = dur;
      if (probe.firstHiddenAfterVisibleAt === null) {
        probe.firstHiddenAfterVisibleAt = t;
      }
      visibleSince = null;
    }

    if (probe.samples.length < 180) {
      probe.samples.push({
        t: Math.round(t * 100) / 100,
        domPresent,
        paintedVisible,
      });
    }

    if (probe.samples.length < 180) requestAnimationFrame(sample);
  };

  try {
    const po = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType !== "layout-shift") continue;
        const sources = (entry.sources ?? []).map((s) => {
          const node = s.node;
          const region =
            node && "getAttribute" in node
              ? node.getAttribute?.("data-region")
              : null;
          return { region };
        });
        probe.layoutShifts.push({
          value: entry.value,
          startTime: entry.startTime,
          hadRecentInput: entry.hadRecentInput,
          sources,
        });
      }
    });
    po.observe({ type: "layout-shift", buffered: true });
  } catch {
    /* noop */
  }

  requestAnimationFrame(sample);
  window.__next002PromoProbe = probe;
};

async function measureReload(page, label) {
  await page.evaluate(() => {
    window.__next002PromoProbe = undefined;
  });
  await page.addInitScript(PROBE_INIT);
  await page.goto(pageUrl, { waitUntil: "domcontentloaded" });
  const navStart = await page.evaluate(() => performance.timeOrigin);
  await page.waitForTimeout(2500);
  const probe = await page.evaluate(() => {
    const p = window.__next002PromoProbe;
    if (!p) return null;
    return {
      domEverPresent: p.domEverPresent,
      paintedVisibleEver: p.paintedVisibleEver,
      firstVisibleAt: p.firstVisibleAt,
      firstHiddenAfterVisibleAt: p.firstHiddenAfterVisibleAt,
      maxVisibleDurationMs: p.maxVisibleDurationMs,
      sampleCount: p.samples.length,
      layoutShiftTotal: p.layoutShifts.reduce(
        (sum, e) => sum + (e.hadRecentInput ? 0 : e.value),
        0,
      ),
      layoutShiftsWidgetTagged: p.layoutShifts.filter((e) =>
        e.sources?.some((s) => s.region === "betting-panel-mobile-app"),
      ),
      tailPaintedVisible: p.samples.at(-1)?.paintedVisible ?? false,
    };
  });
  return { label, navStart, probe };
}

function classifyDismissed(probe) {
  if (!probe) return "INSUFFICIENT_EVIDENCE";
  if (probe.paintedVisibleEver) return "VISIBLE_FLASH_CONFIRMED";
  if (!probe.domEverPresent && !probe.paintedVisibleEver) {
    return "NO_FLASH_OBSERVED";
  }
  if (probe.domEverPresent && !probe.paintedVisibleEver) {
    return "NO_FLASH_OBSERVED";
  }
  return "INSUFFICIENT_EVIDENCE";
}

async function runScenario(browser, scenario) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await page.goto(pageUrl, { waitUntil: "domcontentloaded" });
  if (scenario === "A_dismissed") {
    await page.evaluate((key) => localStorage.setItem(key, "1"), DISMISS_KEY);
  } else {
    await page.evaluate((key) => localStorage.removeItem(key), DISMISS_KEY);
  }
  const reloads = [];
  for (let i = 1; i <= 3; i++) {
    reloads.push(await measureReload(page, `${scenario}-reload-${i}`));
  }
  let dismissWorks = null;
  if (scenario === "B_fresh") {
    const widget = page.locator('[data-region="betting-panel-mobile-app"]');
    await expectVisible(page);
    await widget.getByRole("button", { name: "Close" }).click();
    await page.waitForTimeout(300);
    dismissWorks =
      (await page.evaluate(
        (key) => localStorage.getItem(key) === "1",
        DISMISS_KEY,
      )) && !(await widget.isVisible().catch(() => false));
  }
  await ctx.close();
  return { scenario, reloads, dismissWorks };
}

async function expectVisible(page) {
  await page.waitForSelector('[data-region="betting-panel-mobile-app"]', {
    timeout: 10000,
  });
}

const browser = await chromium.launch();

const scenarioA = await runScenario(browser, "A_dismissed");
const scenarioB = await runScenario(browser, "B_fresh");

await browser.close();

const payload = {
  capturedAt: new Date().toISOString(),
  viewport: "1920x1080",
  timingNote:
    "sample.t and firstVisibleAt use performance.now() (ms since navigation fetch start in the document lifecycle, not since our post-goto wait). Wall-clock capture per reload = domcontentloaded + 2500ms wait; timestamps can exceed 2500 when navigation + hydration complete before rAF window ends.",
  scenarioA_dismissed: {
    reloads: scenarioA.reloads.map((r) => ({
      ...r,
      visibility: classifyDismissed(r.probe),
    })),
    overall:
      scenarioA.reloads.every(
        (r) => classifyDismissed(r.probe) === "NO_FLASH_OBSERVED",
      )
        ? "NO_FLASH_OBSERVED"
        : "VISIBLE_FLASH_CONFIRMED",
  },
  scenarioB_fresh: {
    reloads: scenarioB.reloads.map((r) => ({
      ...r,
      visibility: r.probe?.paintedVisibleEver
        ? "WIDGET_VISIBLE_OBSERVED"
        : "INSUFFICIENT_EVIDENCE",
      timeToFirstPaintedVisibleMs: r.probe?.firstVisibleAt ?? null,
    })),
    dismissStillWorks: scenarioB.dismissWorks,
    layoutShiftTotals: scenarioB.reloads.map((r) => r.probe?.layoutShiftTotal),
    widgetTaggedCls: scenarioB.reloads.every(
      (r) => (r.probe?.layoutShiftsWidgetTagged?.length ?? 0) === 0,
    ),
  },
};

await fs.writeFile(outPath, JSON.stringify(payload, null, 2));
console.log(
  JSON.stringify(
    {
      A: payload.scenarioA_dismissed.overall,
      B: payload.scenarioB_fresh.reloads.map((r) => r.timeToFirstPaintedVisibleMs),
      dismiss: payload.scenarioB_fresh.dismissStillWorks,
    },
    null,
    2,
  ),
);