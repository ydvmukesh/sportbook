import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const TOKENS = `:root {
  /*
   * INSPECTED 2026-12-11 — reference site DevTools hex (semantic layer).
   * Components use bg-sb-* only. Keep --sb-* prefix (required for Tailwind + tests).
   */

  --sb-color-page-bg: #1c4268;
  --sb-color-gutter: #1c4268;
  --sb-color-nav-deep: #1c4268;

  --sb-color-nav-mid: #276aa5;
  --sb-color-sidebar-deck-row: #276aa5;
  --sb-color-sidebar-tab-live: #276aa5;
  --sb-color-sidebar-tab-sports-idle: #205583;

  --sb-color-sidebar-surface: #ffffff;
  --sb-color-sidebar-row-hover: #f3f8fc;
  --sb-color-sidebar-row-active: #d4dee8;

  --sb-color-nav-control: #276aa5;
  --sb-color-nav-toggle-bg: #205583;
  --sb-color-nav-toggle-text: #a1bcd4;

  --sb-color-surface-main: #ffffff;
  --sb-color-surface-panel: hsl(var(--gray-20-bg));
  --sb-color-surface-odds: #e9eef2;
  --sb-color-surface-odds-hover: #dde5ec;

  --sb-color-text-primary: #1d4268;
  --sb-color-text-on-nav: #ffffff;
  --sb-color-text-muted: hsl(var(--gray-100-clr-decent));

  --sb-color-border-subtle: hsl(var(--gray--5-sep-alt));
  --sb-color-border-list: #e9eef2;
  --sb-color-champ-head: #d4dee8;
  --sb-color-odds-value: #224f7c;

  --sb-border-width: 1px;

  --sb-color-accent-cta: #7eac2f;
  --sb-color-accent-cta-hover: #6f9829;

  --sb-color-live: hsl(var(--bad-0-bg));

  --sb-font-family-base: var(--sb-font-roboto), "Roboto", sans-serif;
  --sb-font-size-base: 16px;
  --sb-line-height-base: 1.25;
  --sb-font-weight-regular: 400;
  --sb-font-weight-medium: 500;
  --sb-font-weight-semibold: 600;

  --sb-font-size-2xs: 10px;
  --sb-font-size-xs: 11px;
  --sb-font-size-sm: 12px;
  --sb-font-size-md: 14px;
  --sb-font-size-lg: 16px;

  --sb-layout-sidebar-width: 254px;
  --sb-layout-right-rail-width: 254px;
  --sb-layout-column-gap: 12px;
  --sb-layout-column-gap-secondary: 8px;
  --sb-layout-gutter-width: 10px;
  --sb-layout-mobile-icon-rail-width: 48px;
  --sb-layout-mobile-edge-rail-width: 44px;

  --sb-layout-site-header-height: 146px;
  --sb-layout-hero-height: 248px;
  --sb-layout-top-events-height: 86px;
  --sb-layout-match-row-min-height: 52px;
  --sb-layout-odds-cell-width: 44px;
  --sb-layout-odds-cell-width-compact: 40px;
  --sb-layout-odds-cell-height: 28px;
  --sb-layout-odds-more-width: 32px;
  --sb-layout-match-action-width: 44px;
  --sb-layout-match-controls-width: 28px;
  --sb-layout-express-panel-min-height: 200px;

  --sb-space-0: 0px;
  --sb-space-1: 4px;
  --sb-space-2: 8px;
  --sb-space-3: 12px;
  --sb-space-4: 16px;
  --sb-space-5: 20px;
  --sb-space-6: 24px;

  --sb-radius-none: 0px;
  --sb-radius-sm: 4px;
  --sb-radius-md: 6px;
  --sb-radius-lg: 8px;
  --sb-radius-xl: 12px;
  --sb-radius-full: 9999px;

  --sb-breakpoint-md: 768px;
  --sb-breakpoint-lg: 1024px;
  --sb-viewport-desktop-compare-width: 1920px;
  --sb-viewport-desktop-compare-height: 1080px;
  --sb-viewport-mobile-compare-width: 390px;
  --sb-viewport-mobile-compare-height: 844px;
  --sb-viewport-mobile-file-width: 728px;
  --sb-viewport-mobile-file-height-scale: 1.867;

  --sb-hero-from: #183269;
  --sb-hero-to: #0f2447;
  --sb-hero-live-from: hsl(var(--bad-0-bg));
  --sb-hero-live-to: #b71c1c;

  --sb-game-crash: #ff7043;
  --sb-game-crystal: #26c6da;
  --sb-game-hot: #ef5350;
  --sb-game-slots: #ab47bc;
  --sb-game-roulette: #66bb6a;
}
`;

const GLOBALS = fs.readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const globalsFixed = GLOBALS.includes("--color-sb-page")
  ? GLOBALS
  : `@import "tailwindcss";
@import "../styles/reference-palette.css";
@import "../styles/tokens.css";

@theme inline {
  --color-sb-nav-deep: var(--sb-color-nav-deep);
  --color-sb-nav-mid: var(--sb-color-nav-mid);
  --color-sb-nav-control: var(--sb-color-nav-control);
  --color-sb-nav-toggle-bg: var(--sb-color-nav-toggle-bg);
  --color-sb-nav-toggle-text: var(--sb-color-nav-toggle-text);
  --color-sb-sidebar-deck-row: var(--sb-color-sidebar-deck-row);
  --color-sb-sidebar-tab-live: var(--sb-color-sidebar-tab-live);
  --color-sb-sidebar-tab-sports-idle: var(--sb-color-sidebar-tab-sports-idle);
  --color-sb-sidebar-surface: var(--sb-color-sidebar-surface);
  --color-sb-sidebar-row-hover: var(--sb-color-sidebar-row-hover);
  --color-sb-sidebar-row-active: var(--sb-color-sidebar-row-active);
  --color-sb-surface-main: var(--sb-color-surface-main);
  --color-sb-surface-panel: var(--sb-color-surface-panel);
  --color-sb-surface-odds: var(--sb-color-surface-odds);
  --color-sb-surface-odds-hover: var(--sb-color-surface-odds-hover);
  --color-sb-text-primary: var(--sb-color-text-primary);
  --color-sb-text-on-nav: var(--sb-color-text-on-nav);
  --color-sb-text-muted: var(--sb-color-text-muted);
  --color-sb-border-subtle: var(--sb-color-border-subtle);
  --color-sb-border-list: var(--sb-color-border-list);
  --color-sb-accent-cta: var(--sb-color-accent-cta);
  --color-sb-accent-cta-hover: var(--sb-color-accent-cta-hover);
  --color-sb-live: var(--sb-color-live);
  --color-sb-champ-head: var(--sb-color-champ-head);
  --color-sb-odds-value: var(--sb-color-odds-value);
  --color-sb-page: var(--sb-color-page-bg);
  --color-sb-gutter: var(--sb-color-gutter);
  --width-sb-sidebar: var(--sb-layout-sidebar-width);
  --width-sb-right-rail: var(--sb-layout-right-rail-width);
  --width-sb-mobile-icon-rail: var(--sb-layout-mobile-icon-rail-width);
  --width-sb-mobile-edge-rail: var(--sb-layout-mobile-edge-rail-width);
  --spacing-sb-column-gap: var(--sb-layout-column-gap);
  --spacing-sb-column-gap-secondary: var(--sb-layout-column-gap-secondary);
  --spacing-sb-gutter: var(--sb-layout-gutter-width);
  --spacing-sb-0: var(--sb-space-0);
  --spacing-sb-1: var(--sb-space-1);
  --spacing-sb-2: var(--sb-space-2);
  --spacing-sb-3: var(--sb-space-3);
  --spacing-sb-4: var(--sb-space-4);
  --spacing-sb-5: var(--sb-space-5);
  --spacing-sb-6: var(--sb-space-6);
  --radius-sb-none: var(--sb-radius-none);
  --radius-sb-sm: var(--sb-radius-sm);
  --radius-sb-md: var(--sb-radius-md);
  --radius-sb-lg: var(--sb-radius-lg);
  --radius-sb-xl: var(--sb-radius-xl);
  --radius-sb-full: var(--sb-radius-full);
  --border-width-sb: var(--sb-border-width);
  --height-sb-hero: var(--sb-layout-hero-height);
  --height-sb-site-header: var(--sb-layout-site-header-height);
  --font-sb-sans: var(--sb-font-family-base);
  --text-sb-2xs: var(--sb-font-size-2xs);
  --text-sb-xs: var(--sb-font-size-xs);
  --text-sb-sm: var(--sb-font-size-sm);
  --text-sb-md: var(--sb-font-size-md);
  --text-sb-base: var(--sb-font-size-base);
  --font-weight-sb-regular: var(--sb-font-weight-regular);
  --font-weight-sb-medium: var(--sb-font-weight-medium);
  --font-weight-sb-semibold: var(--sb-font-weight-semibold);
  --font-weight-sb-bold: 700;
  --leading-sb-base: var(--sb-line-height-base);
  --height-sb-top-events: var(--sb-layout-top-events-height);
  --min-height-sb-match-row: var(--sb-layout-match-row-min-height);
  --min-height-sb-express-panel: var(--sb-layout-express-panel-min-height);
}

body {
  background: var(--sb-color-page-bg);
  color: var(--sb-color-text-primary);
  font-family: var(--sb-font-family-base);
  font-size: var(--sb-font-size-base);
  line-height: var(--sb-line-height-base);
  font-weight: var(--sb-font-weight-regular);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

fs.writeFileSync(path.join(root, "src/styles/tokens.css"), TOKENS);
fs.writeFileSync(path.join(root, "src/app/globals.css"), globalsFixed);

function fixSource(text) {
  let s = text;
  s = s.replace(/var\(-(color|font|layout|space|radius|line-height|font-weight|hero|border|game)/g, "var(--sb-$1");
  s = s.replace(/var\(--sb-sb-/g, "var(--sb-");

  const dataFixes = [
    ["datacollapsed", "data-sb-collapsed"],
    ["datahover-peek", "data-sb-hover-peek"],
    ["dataregion", "data-sb-region"],
  ];
  for (const [a, b] of dataFixes) s = s.replaceAll(a, b);

  const classReplacements = [
    [/texttext-/g, "text-sb-text-"],
    [/bgpage\b/g, "bg-sb-page"],
    [/bggutter\b/g, "bg-sb-gutter"],
    [/bgnav-/g, "bg-sb-nav-"],
    [/bgaccent-/g, "bg-sb-accent-"],
    [/bgsidebar-/g, "bg-sb-sidebar-"],
    [/bgsurface-/g, "bg-sb-surface-"],
    [/bgchamp-/g, "bg-sb-champ-"],
    [/textnav-/g, "text-sb-nav-"],
    [/textaccent-/g, "text-sb-accent-"],
    [/textlive\b/g, "text-sb-live"],
    [/textodds-/g, "text-sb-odds-"],
    [/textprimary\b/g, "text-sb-text-primary"],
    [/textmuted\b/g, "text-sb-text-muted"],
    [/text2xs\b/g, "text-sb-2xs"],
    [/textxs\b/g, "text-sb-xs"],
    [/textsm\b/g, "text-sb-sm"],
    [/textmd\b/g, "text-sb-md"],
    [/textbase\b/g, "text-sb-base"],
    [/leadingbase\b/g, "leading-sb-base"],
    [/fontsemibold\b/g, "font-sb-semibold"],
    [/fontmedium\b/g, "font-sb-medium"],
    [/fontbold\b/g, "font-sb-bold"],
    [/borderaccent-/g, "border-sb-accent-"],
    [/borderlist\b/g, "border-sb-border-list"],
    [/bordersubtle\b/g, "border-sb-border-subtle"],
    [/gap(\d)\b/g, "gap-sb-$1"],
    [/pt(\d)\b/g, "pt-sb-$1"],
    [/px(\d)\b/g, "px-sb-$1"],
    [/pb(\d)\b/g, "pb-sb-$1"],
    [/p(\d)\b/g, "p-sb-$1"],
    [/mx(\d)\b/g, "mx-sb-$1"],
    [/mb(\d)\b/g, "mb-sb-$1"],
    [/mt(\d)\b/g, "mt-sb-$1"],
    [/py(\d)\b/g, "py-sb-$1"],
    [/wsidebar\b/g, "w-sb-sidebar"],
    [/wright-rail\b/g, "w-sb-right-rail"],
    [/wmobile-icon-rail\b/g, "w-sb-mobile-icon-rail"],
    [/wmobile-edge-rail\b/g, "w-sb-mobile-edge-rail"],
    [/max-wmobile-icon-rail\b/g, "max-w-sb-mobile-icon-rail"],
    [/roundedsm\b/g, "rounded-sb-sm"],
    [/roundedmd\b/g, "rounded-sb-md"],
    [/roundedlg\b/g, "rounded-sb-lg"],
    [/roundedxl\b/g, "rounded-sb-xl"],
    [/roundedt-xl\b/g, "rounded-t-sb-xl"],
    [/roundedb-xl\b/g, "rounded-b-sb-xl"],
    [/roundednone\b/g, "rounded-sb-none"],
    [/roundedfull\b/g, "rounded-sb-full"],
    [/outlineaccent-/g, "outline-sb-accent-"],
    [/min-hmatch-row\b/g, "min-h-sb-match-row"],
    [/min-hexpress-panel\b/g, "min-h-sb-express-panel"],
    [/heighthero\b/g, "height-sb-hero"],
    [/max-w-\[var\(--sb-viewport/g, "max-w-[var(--sb-viewport"],
  ];
  for (const [re, rep] of classReplacements) s = s.replace(re, rep);

  s = s.replace(/var\(-layout/g, "var(--sb-layout");
  s = s.replace(/var\(-space/g, "var(--sb-space");
  s = s.replace(/var\((layout|space|color|game|viewport)-/g, "var(--sb-$1-");
  s = s.replace(/borderborder-subtle/g, "border-sb-border-subtle");
  s = s.replace(/borderborder-list/g, "border-sb-border-list");
  s = s.replace(/hover:borderborder-list/g, "hover:border-sb-border-list");
  s = s.replace(/aria-pressed:borderaccent/g, "aria-pressed:border-sb-accent");
  s = s.replace(/var\(-color-accent-cta\)/g, "var(--sb-color-accent-cta)");

  return s;
}

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.name === "node_modules" || ent.name === ".next") continue;
    if (ent.isDirectory()) walk(p);
    else if (/\.(tsx|ts|css|mjs)$/.test(ent.name) && !ent.name.includes("restore-sb-prefix")) {
      const raw = fs.readFileSync(p, "utf8");
      const next = fixSource(raw);
      if (next !== raw) fs.writeFileSync(p, next);
    }
  }
}

walk(path.join(root, "src"));
walk(path.join(root, "tests"));
console.log("Restored --sb-* tokens and fixed source files.");