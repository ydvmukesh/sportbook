import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const EVIDENCE_PATH = path.join(
  process.cwd(),
  "docs",
  "remediation",
  "evidence",
  "theme-001-component-coverage.json",
);

type Target = {
  id: string;
  component: string;
  selector: string;
  sourceFile: string;
  region: string;
  expectedPrimitive: string | null;
  properties?: ("color" | "backgroundColor" | "borderColor" | "backgroundImage")[];
  relatedTask?: string;
};

const SHARED_TARGETS: Target[] = [
  {
    id: "body",
    component: "Global / body",
    selector: "body",
    sourceFile: "src/app/globals.css",
    region: "global",
    expectedPrimitive: "--palette-navy-page",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "header-bar",
    component: "Site header",
    selector: "header",
    sourceFile: "src/components/layout/sportbook-shell.tsx",
    region: "global",
    expectedPrimitive: "--palette-navy-page",
    properties: ["backgroundColor"],
  },
  {
    id: "brand-label",
    component: "Brand label",
    selector: "header span.font-semibold",
    sourceFile: "src/components/layout/sportbook-shell.tsx",
    region: "global",
    expectedPrimitive: null,
    properties: ["color"],
  },
  {
    id: "main-column",
    component: "Main column",
    selector: "[data-layout-column='main']",
    sourceFile: "src/lib/betting-layout-classes.ts",
    region: "global",
    expectedPrimitive: null,
    properties: ["backgroundColor"],
  },
  {
    id: "left-sidebar-panel",
    component: "Left sidebar panel (painted surface)",
    selector: '[data-ui="left-sidebar"]',
    sourceFile: "src/components/layout/left-sidebar-shell.tsx",
    region: "left-sidebar",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor"],
  },
  {
    id: "sports-tab-active",
    component: "LIVE/SPORTS tab (active)",
    selector: '[data-region="left-sidebar-sports-menu-tabs"] [role="tab"][aria-selected="true"]',
    sourceFile: "src/components/layout/left-sidebar-sports-menu-tabs.tsx",
    region: "left-sidebar",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "sport-row-btn",
    component: "Sports tree row",
    selector: '[data-region="left-sidebar-sports-tree"] li button',
    sourceFile: "src/components/layout/left-sidebar-sports-tree.tsx",
    region: "left-sidebar",
    expectedPrimitive: "--palette-white",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "main-hero",
    component: "Hero band",
    selector: '[data-ui="main-hero"]',
    sourceFile: "src/components/promo/home-hero-block.tsx",
    region: "main",
    expectedPrimitive: "--palette-hero-from",
    properties: ["backgroundColor", "backgroundImage"],
    relatedTask: "TOKEN-001",
  },
  {
    id: "match-dashboard-toolbar",
    component: "Dashboard toolbar band",
    selector: '[data-ui="match-dashboard-toolbar"] > div',
    sourceFile: "src/components/dashboard/match-dashboard-toolbar.tsx",
    region: "main",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "match-champ-head",
    component: "Championship header",
    selector: '[data-ui="match-champ-head"]',
    sourceFile: "src/components/dashboard/championship-group.tsx",
    region: "main",
    expectedPrimitive: "--palette-row-active",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "match-row",
    component: "Match row",
    selector: '[data-ui="match-row"]',
    sourceFile: "src/components/dashboard/event-row.tsx",
    region: "main",
    expectedPrimitive: null,
    properties: ["backgroundColor", "color"],
  },
  {
    id: "odds-cell",
    component: "Odds cell",
    selector: '[data-ui="match-odds-cell"]',
    sourceFile: "src/components/dashboard/odds-cell.tsx",
    region: "main",
    expectedPrimitive: "--palette-list-surface",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "game-strip-tile",
    component: "Game strip (first tile)",
    selector: '[data-region="main-game-strip"] [data-ui="game-strip-card"] > span:first-child',
    sourceFile: "src/components/promo/game-cards-strip.tsx",
    region: "main",
    expectedPrimitive: null,
    properties: ["backgroundImage"],
    relatedTask: "TOKEN-001",
  },
  {
    id: "betting-panel-inner",
    component: "Right rail inner",
    selector: '[data-region="betting-panel-inner"]',
    sourceFile: "src/components/layout/betting-panel/betting-panel.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor"],
  },
  {
    id: "registration-widget",
    component: "Registration widget surface",
    selector: '[data-region="registration-widget"]',
    sourceFile: "src/components/registration/registration-widget.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-white",
    properties: ["backgroundColor"],
  },
  {
    id: "registration-legal",
    component: "Registration legal copy",
    selector: '[data-region="registration-legal"]',
    sourceFile: "src/components/registration/registration-widget.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-reg-legal",
    properties: ["color"],
  },
  {
    id: "registration-submit",
    component: "Registration submit (SbButton)",
    selector: '[data-region="registration-widget"] button[type="submit"]',
    sourceFile: "src/components/ui/sb-button.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-cta",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "coupon-tab-slip",
    component: "Bet slip tab (active)",
    selector: "#sb-coupon-tab-slip",
    sourceFile: "src/components/bet-slip/bet-slip-panel.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor", "color"],
  },
  {
    id: "bet-slip-primary-btn",
    component: "Place bet primary button",
    selector: '[data-region="bet-slip-panel"] button.bg-primary',
    sourceFile: "src/components/ui/sb-button.tsx",
    region: "betting-panel",
    expectedPrimitive: "--palette-primary",
    properties: ["backgroundColor"],
  },
  {
    id: "favorite-bet-widget",
    component: "Favorite bet widget",
    selector: '[data-region="betting-panel-favorite-bet"]',
    sourceFile: "src/components/layout/betting-panel/favorite-bet-widget.tsx",
    region: "betting-panel",
    expectedPrimitive: null,
    properties: ["backgroundColor", "color"],
  },
];

type SampleRow = {
  id: string;
  component: string;
  selector: string;
  sourceFile: string;
  region: string;
  property: string;
  expectedPrimitive: string | null;
  defaultValue: string;
  probeValue: string;
  changed: boolean;
  isTransparent: boolean;
  classification: string;
  reason: string;
  relatedTask: string | null;
  skipped: boolean;
};

const PROBE_CSS = `
[data-theme="coverage-probe"] {
  --palette-navy-page: #1a0828;
  --palette-primary: #0a6b3a;
  --palette-primary-hover: #5a0a4a;
  --palette-white: #ece6ff;
  --palette-cta: #c41e3a;
  --palette-muted-text: #6688aa;
  --palette-row-active: #bb9944;
  --palette-list-surface: #c5d8ee;
  --palette-hero-from: #331155;
  --palette-hero-to: #110022;
  --palette-reg-legal: #6688aa;
}
`;

function classifyRow(row: Omit<SampleRow, "classification" | "reason">): Pick<SampleRow, "classification" | "reason"> {
  if (row.skipped) {
    return { classification: "UNVERIFIED", reason: "Element not found or not visible" };
  }
  const painted =
    row.property === "backgroundImage"
      ? row.defaultValue !== "none" && row.defaultValue !== ""
      : !row.isTransparent;

  if (row.relatedTask === "TOKEN-001" && painted && !row.changed) {
    return {
      classification: "HARDCODED_COLOR",
      reason: "Paint unchanged under broad primitive probe; raw JSX/CSS (TOKEN-001)",
    };
  }

  if (row.changed && row.expectedPrimitive) {
    return {
      classification: "VERIFIED_THEME_RESPONSIVE",
      reason: `Computed ${row.property} shifted with probe overriding ${row.expectedPrimitive}`,
    };
  }

  if (row.changed) {
    return {
      classification: "VERIFIED_THEME_RESPONSIVE",
      reason: "Paint changed under probe (indirect primitive / semantic chain)",
    };
  }

  if (!painted) {
    return {
      classification: "UNVERIFIED",
      reason: "Transparent or non-painting container; check descendant utilities",
    };
  }

  if (!row.changed && row.expectedPrimitive) {
    const whiteish = /255,\s*255,\s*255/.test(row.defaultValue);
    if (whiteish) {
      return {
        classification: "TAILWIND_NAMED_COLOR",
        reason: "Unchanged white/near-white; likely text-white/bg-white (THEME-002)",
      };
    }
    return {
      classification: "TOKEN_MAPPING_GAP",
      reason: `Painted surface did not shift when ${row.expectedPrimitive} was probed`,
    };
  }

  return {
    classification: "VERIFIED_INTENTIONAL_CONSTANT",
    reason: "No expected primitive; unchanged under probe",
  };
}

async function readSamples(page: import("@playwright/test").Page, targets: Target[]): Promise<SampleRow[]> {
  return page.evaluate((targets) => {
    const out: SampleRow[] = [];
    for (const t of targets) {
      const el = document.querySelector(t.selector);
      const props = t.properties ?? (["backgroundColor", "color"] as const);
      if (!el) {
        for (const p of props) {
          out.push({
            id: t.id,
            component: t.component,
            selector: t.selector,
            sourceFile: t.sourceFile,
            region: t.region,
            property: p,
            expectedPrimitive: t.expectedPrimitive,
            defaultValue: "",
            probeValue: "",
            changed: false,
            isTransparent: true,
            classification: "",
            reason: "",
            relatedTask: t.relatedTask ?? null,
            skipped: true,
          });
        }
        continue;
      }
      const style = getComputedStyle(el);
      for (const p of props) {
        const val = String(style[p as keyof CSSStyleDeclaration] ?? "");
        const transparent =
          p === "backgroundColor" &&
          (val === "rgba(0, 0, 0, 0)" || val === "transparent");
        out.push({
          id: t.id,
          component: t.component,
          selector: t.selector,
          sourceFile: t.sourceFile,
          region: t.region,
          property: p,
          expectedPrimitive: t.expectedPrimitive,
          defaultValue: val,
          probeValue: val,
          changed: false,
          isTransparent: transparent,
          classification: "",
          reason: "",
          relatedTask: t.relatedTask ?? null,
          skipped: false,
        });
      }
    }
    return out;
  }, targets);
}

function mergeSamples(defaults: SampleRow[], probe: SampleRow[]): SampleRow[] {
  return defaults.map((d) => {
    const p = probe.find((x) => x.id === d.id && x.property === d.property);
    const base = {
      ...d,
      probeValue: p?.probeValue ?? d.defaultValue,
      changed: Boolean(p && p.probeValue !== d.defaultValue),
      skipped: d.skipped || !p,
    };
    const { classification, reason } = classifyRow(base);
    return { ...base, classification, reason };
  });
}

async function applyThemeCss(page: import("@playwright/test").Page, themeId: string, css: string, styleId: string) {
  await page.evaluate(
    ({ themeId, css, styleId }) => {
      let el = document.getElementById(styleId);
      if (!el) {
        el = document.createElement("style");
        el.id = styleId;
        document.head.appendChild(el);
      }
      el.textContent = css;
      document.documentElement.setAttribute("data-theme", themeId);
    },
    { themeId, css, styleId },
  );
}

async function resetTheme(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("data-theme", "default");
    for (const id of [
      "theme-001-coverage-probe",
      "theme-001-token004-legal",
      "theme-001-token004-muted",
      "theme-001-token004-split",
      "theme-001-partial-page",
    ]) {
      document.getElementById(id)?.remove();
    }
  });
}

async function stabilizeForDesktop(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page
    .locator('[data-region="registration-widget"]')
    .waitFor({ state: "visible", timeout: 15_000 })
    .catch(() => undefined);
}

async function addSelectionForBetSlipDialogs(page: import("@playwright/test").Page) {
  await page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" })
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();
}

async function runCoverage(
  page: import("@playwright/test").Page,
  viewportLabel: string,
  targets: Target[],
) {
  const isDesktop = viewportLabel.includes("1920");
  const defaults = await readSamples(page, targets);
  await applyThemeCss(page, "coverage-probe", PROBE_CSS, "theme-001-coverage-probe");
  const probeDomCheck = await page.evaluate(() => ({
    dataTheme: document.documentElement.getAttribute("data-theme"),
    navyVar: getComputedStyle(document.documentElement)
      .getPropertyValue("--palette-navy-page")
      .trim(),
    bodyBg: getComputedStyle(document.body).backgroundColor,
    styleLen: document.getElementById("theme-001-coverage-probe")?.textContent?.length ?? 0,
  }));
  const probed = await readSamples(page, targets);
  const samples = mergeSamples(defaults, probed);

  const portalSamples: Record<string, unknown> = {};

  if (isDesktop) {
    await addSelectionForBetSlipDialogs(page);
  }

  const clearBtn = page.locator('[data-region="bet-slip-panel"]').getByRole("button", {
    name: "Clear bet slip",
  });
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
    portalSamples.clearBetSlipDialog = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      if (!dialog) return null;
      const s = getComputedStyle(dialog);
      return {
        backgroundColor: s.backgroundColor,
        color: s.color,
        dataTheme: document.documentElement.getAttribute("data-theme"),
      };
    });
    await page.keyboard.press("Escape");
  }

  const regSelect = page.locator('[data-region="registration-widget"] [data-ui="sb-scroll-select"]').first();
  if (await regSelect.isVisible().catch(() => false)) {
    await regSelect.locator('[role="combobox"]').click();
    portalSamples.scrollSelectList = await page.evaluate(() => {
      const list = document.querySelector('[data-ui="sb-scroll-select-list"]');
      if (!list) return null;
      const s = getComputedStyle(list);
      return { backgroundColor: s.backgroundColor, color: s.color };
    });
    await page.keyboard.press("Escape");
  }

  const collapse = page
    .locator('[data-region="left-sidebar-panel"]')
    .getByRole("button", { name: /Collapse block|Expand block/i })
    .first();
  if (await collapse.isVisible().catch(() => false)) {
    await collapse.hover();
    await page.waitForTimeout(400);
    portalSamples.tooltip = await page.evaluate(() => {
      const tip = document.querySelector('[data-ui="sb-tooltip-content"]');
      if (!tip) return null;
      const s = getComputedStyle(tip);
      return { backgroundColor: s.backgroundColor, color: s.color };
    });
  }

  await resetTheme(page);
  await page.goto("/");
  if (isDesktop) {
    await page.locator("[data-region=\"registration-legal\"]").waitFor({
      state: "visible",
      timeout: 15_000,
    });
  }

  const token004AliasProbe = await page.evaluate(() => {
    const legalEl = document.querySelector("[data-region=\"registration-legal\"]");
    const champEl = document.querySelector("[data-ui=\"match-champ-head\"]");
    if (!legalEl || !champEl) {
      return { error: "missing legal or champ element", skipped: true };
    }
    const legalStyle = getComputedStyle(legalEl);
    if (legalStyle.display === "none" || legalStyle.visibility === "hidden") {
      return { error: "registration legal not visible in this viewport", skipped: true };
    }

    const inject = (id: string, themeId: string, css: string) => {
      const el = document.createElement("style");
      el.id = id;
      el.textContent = css;
      document.head.appendChild(el);
      document.documentElement.setAttribute("data-theme", themeId);
    };

    document.documentElement.setAttribute("data-theme", "default");
    const defaultLegal = getComputedStyle(legalEl).color;

    inject(
      "theme-001-token004-legal",
      "token004-legal-only",
      '[data-theme="token004-legal-only"]{--palette-reg-legal:#ff2288;}',
    );
    const legalOnly = getComputedStyle(legalEl).color;

    inject(
      "theme-001-token004-muted",
      "token004-muted-only",
      '[data-theme="token004-muted-only"]{--palette-muted-text:#224466;}',
    );
    const legalWhenMutedOnly = getComputedStyle(legalEl).color;

    inject(
      "theme-001-token004-split",
      "token004-split",
      '[data-theme="token004-split"]{--palette-muted-text:#224466;--palette-reg-legal:#ff2288;}',
    );
    const legalSplit = getComputedStyle(legalEl).color;
    const champBg = getComputedStyle(champEl).backgroundColor;

    return {
      defaultLegal,
      legalOnlyOverride: legalOnly,
      legalWhenMutedTextOnly: legalWhenMutedOnly,
      legalWhenBothSplit: legalSplit,
      champHeadBgWhenSplit: champBg,
      legalChangesWhenMutedOnly: legalWhenMutedOnly !== defaultLegal,
      regLegalWinsOverMutedAlias: legalSplit === "rgb(255, 34, 136)",
    };
  });

  const partialFallback = await page.evaluate(() => {
    const style = document.createElement("style");
    style.id = "theme-001-partial-page";
    style.textContent = `[data-theme="partial-page-only"]{--palette-navy-page:#3a1a4a;}`;
    document.head.appendChild(style);
    document.documentElement.setAttribute("data-theme", "partial-page-only");
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const champ = document.querySelector('[data-ui="match-champ-head"]');
    const champBg = champ ? getComputedStyle(champ).backgroundColor : null;
    style.remove();
    document.documentElement.setAttribute("data-theme", "default");
    return { bodyBg, champBgUnchanged: champBg };
  });

  const summary = samples.reduce<Record<string, number>>((acc, r) => {
    if (!r.skipped) acc[r.classification] = (acc[r.classification] ?? 0) + 1;
    return acc;
  }, {});

  return {
    viewport: viewportLabel,
    probeDomCheck,
    probePrimitives: [
      "--palette-navy-page",
      "--palette-primary",
      "--palette-white",
      "--palette-cta",
      "--palette-row-active",
      "--palette-list-surface",
      "--palette-reg-legal",
      "--palette-hero-from",
    ],
    samples,
    summary,
    portalSamples,
    token004AliasProbe,
    partialFallback,
  };
}

function writeEvidenceViewport(viewportResult: Awaited<ReturnType<typeof runCoverage>>) {
  const base = {
    task: "THEME-001",
    extends: "docs/remediation/evidence/theme-001.json",
    updated: new Date().toISOString(),
    tokenPipeline:
      "primitives.css (--palette-*) → tokens.css (--color-*) → globals.css @theme inline → Tailwind utilities → components",
    methodologyNote:
      "Do not use emulateMedia(prefers-reduced-motion: reduce) during probe reads — Chromium keeps stale body background-color computed values while custom properties update.",
    token002Reconcile: {
      RAW_HEX: 37,
      RAW_RGB: 11,
      THEME_VAR_UNDEFINED: "--layout-column-gap-secondary @ globals.css @theme (TOKEN-003)",
      mapsTo: {
        RAW_HEX: "TOKEN-001 — game-cards-strip.tsx, hero-banner.tsx",
        RAW_RGB: "TOKEN-001 / THEME-002 — shadow arbitrary classes in layout + hero",
        THEME_VAR_UNDEFINED: "TOKEN-003",
        TAILWIND_NAMED_COLOR: "THEME-002 — bg-white/text-white in bet-slip, markets, skeletons",
      },
    },
    viewports: [] as Awaited<ReturnType<typeof runCoverage>>[],
  };
  if (fs.existsSync(EVIDENCE_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(EVIDENCE_PATH, "utf8"));
      if (Array.isArray(prev.viewports)) base.viewports = prev.viewports;
    } catch {
      /* fresh file */
    }
  }
  base.viewports = base.viewports.filter(
    (v) => v.viewport !== viewportResult.viewport,
  );
  base.viewports.push(viewportResult);
  fs.mkdirSync(path.dirname(EVIDENCE_PATH), { recursive: true });
  fs.writeFileSync(EVIDENCE_PATH, `${JSON.stringify(base, null, 2)}\n`);
}

test.describe.configure({ mode: "serial" });

test("THEME-001 component coverage — desktop", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-reference", "desktop-reference");
  await stabilizeForDesktop(page);
  const result = await runCoverage(page, "desktop-reference 1920×1080", SHARED_TARGETS);
  expect(result.samples.find((s) => s.id === "body" && s.property === "backgroundColor")?.changed).toBe(true);
  writeEvidenceViewport(result);
});

test("THEME-001 component coverage — mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-reference", "mobile-reference");
  await page.goto("/");
  const mobileTargets: Target[] = [
    ...SHARED_TARGETS.filter((t) =>
      ["body", "main-column", "match-row", "odds-cell", "header-bar"].includes(t.id),
    ),
    {
      id: "mobile-icon-rail",
      component: "Mobile icon rail",
      selector: '[data-region="mobile-icon-rail"]',
      sourceFile: "src/components/layout/mobile-icon-rail.tsx",
      region: "mobile",
      expectedPrimitive: "--palette-primary",
      properties: ["backgroundColor"],
    },
    {
      id: "mobile-edge-rail",
      component: "Mobile edge rail",
      selector: '[data-layout-column="mobile-right"]',
      sourceFile: "src/components/layout/mobile-edge-rail.tsx",
      region: "mobile",
      expectedPrimitive: "--palette-navy-page",
      properties: ["backgroundColor"],
    },
  ];
  const result = await runCoverage(page, "mobile-reference 390×844", mobileTargets);
  writeEvidenceViewport(result);
});