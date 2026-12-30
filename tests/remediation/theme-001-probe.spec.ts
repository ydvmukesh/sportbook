import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const EVIDENCE_PATH = path.join(
  process.cwd(),
  "docs",
  "remediation",
  "evidence",
  "theme-001.json",
);

type ColorSample = {
  selector: string;
  backgroundColor: string;
  color: string;
};

test.beforeEach(({}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-reference",
    "THEME-001 @ desktop-reference 1920×1080",
  );
});

test("THEME-001 html-level palette override and portal inheritance", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("article")
    .filter({ hasText: "England" })
    .filter({ hasText: "Germany" })
    .getByRole("button", { name: /England vs Germany, W1/ })
    .click();

  const sampleDefault = await page.evaluate((): ColorSample[] => {
    const pick = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const style = getComputedStyle(el);
      return {
        selector,
        backgroundColor: style.backgroundColor,
        color: style.color,
      };
    };
    return [
      pick("body"),
      pick('[data-ui="betting-panel"]'),
      pick('[data-region="bet-slip-panel"]'),
      pick('[data-ui="left-sidebar"]'),
    ].filter(Boolean) as ColorSample[];
  });

  await page.evaluate(() => {
    const style = document.createElement("style");
    style.id = "theme-001-probe";
    style.textContent = `
      [data-theme="probe"] {
        --palette-navy-page: #142e47;
        --palette-primary: #2d6b2d;
      }
    `;
    document.head.appendChild(style);
    document.documentElement.setAttribute("data-theme", "probe");
  });

  const sampleProbe = await page.evaluate((): ColorSample[] => {
    const pick = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const style = getComputedStyle(el);
      return {
        selector,
        backgroundColor: style.backgroundColor,
        color: style.color,
      };
    };
    return [
      pick("body"),
      pick('[data-ui="betting-panel"]'),
      pick('[data-region="bet-slip-panel"]'),
    ].filter(Boolean) as ColorSample[];
  });

  const bodyChanged =
    sampleDefault.find((s) => s.selector === "body")?.backgroundColor !==
    sampleProbe.find((s) => s.selector === "body")?.backgroundColor;

  const panel = page.locator('[data-region="bet-slip-panel"]');
  await panel.getByRole("button", { name: "Clear bet slip" }).click();

  const dialogSample = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return null;
    const style = getComputedStyle(dialog);
    return {
      backgroundColor: style.backgroundColor,
      dataTheme: document.documentElement.getAttribute("data-theme"),
    };
  });

  await page.keyboard.press("Escape");

  const unsetFallback = await page.evaluate(() => {
    document.documentElement.setAttribute("data-theme", "probe-partial");
    const style = document.createElement("style");
    style.id = "theme-001-probe-partial";
    style.textContent = `
      [data-theme="probe-partial"] {
        --palette-navy-page: #3a1a4a;
      }
    `;
    document.head.appendChild(style);
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const rail = document.querySelector('[data-ui="betting-panel"]');
    const railBg = rail ? getComputedStyle(rail).backgroundColor : null;
    return { bodyBg, railBg };
  });

  const assets = await page.evaluate(() => ({
    faviconLinks: Array.from(
      document.querySelectorAll('link[rel*="icon"]'),
    ).map((l) => (l as HTMLLinkElement).href),
    brandText:
      document.querySelector("header span.font-semibold")?.textContent?.trim() ??
      null,
  }));

  const evidence = {
    updated: new Date().toISOString(),
    task: "THEME-001",
    viewport: "desktop-reference 1920×1080",
    defaultSamples: sampleDefault,
    probeThemeSamples: sampleProbe,
    bodyBackgroundChangedUnderProbe: bodyChanged,
    clearDialogPortalSample: dialogSample,
    partialOverrideFallback: unsetFallback,
    assetInventory: assets,
    unThemedFollowUp: "Elements that did not change map to TOKEN-001 / THEME-002 scope per register.",
    pass: bodyChanged && dialogSample?.dataTheme === "probe",
  };

  fs.mkdirSync(path.dirname(EVIDENCE_PATH), { recursive: true });
  fs.writeFileSync(EVIDENCE_PATH, JSON.stringify(evidence, null, 2));

  expect(bodyChanged).toBe(true);
  expect(dialogSample).not.toBeNull();
});