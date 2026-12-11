import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function stripSbFromCss(text) {
  return text
    .replace(/--sb-/g, "--")
    .replace(/Components use bg-\* only\. Keep --\* prefix[^\n]*\n/, "Components use bg-* / text-* theme utilities.\n");
}

function stripSbFromSource(text) {
  let s = text;

  const dataReplacements = [
    ["data-sb-left-collapsed", "data-left-collapsed"],
    ["data-sb-right-collapsed", "data-right-collapsed"],
    ["data-sb-hover-peek", "data-hover-peek"],
    ["data-sb-region", "data-region"],
    ["data-sb-collapsed", "data-collapsed"],
    ["data-sb-extended", "data-extended"],
    ["data-sb-kind", "data-kind"],
    ["data-sb-empty", "data-empty"],
    ['data-sb="', 'data-ui="'],
    ["[data-sb=", "[data-ui="],
    ["data-[sb-left-collapsed", "data-[left-collapsed"],
    ["data-[sb-right-collapsed", "data-[right-collapsed"],
    ["group-data-[sb-collapsed", "group-data-[collapsed"],
    ["group-data-[sb-hover-peek", "group-data-[hover-peek"],
  ];
  for (const [a, b] of dataReplacements) s = s.replaceAll(a, b);

  s = s.replace(/--sb-/g, "--");
  s = s.replace(/var\(--/g, "var(--");
  s = s.replace(/(?<!-)-sb-(?!-)/g, "-");

  return s;
}

const globalsCss = `@import "tailwindcss";
@import "../styles/reference-palette.css";
@import "../styles/tokens.css";

@theme inline {
  --color-nav-deep: var(--color-nav-deep);
  --color-nav-mid: var(--color-nav-mid);
  --color-nav-control: var(--color-nav-control);
  --color-nav-toggle-bg: var(--color-nav-toggle-bg);
  --color-nav-toggle-text: var(--color-nav-toggle-text);
  --color-sidebar-deck-row: var(--color-sidebar-deck-row);
  --color-sidebar-tab-live: var(--color-sidebar-tab-live);
  --color-sidebar-tab-sports-idle: var(--color-sidebar-tab-sports-idle);
  --color-sidebar-surface: var(--color-sidebar-surface);
  --color-sidebar-row-hover: var(--color-sidebar-row-hover);
  --color-sidebar-row-active: var(--color-sidebar-row-active);
  --color-surface-main: var(--color-surface-main);
  --color-surface-panel: var(--color-surface-panel);
  --color-surface-odds: var(--color-surface-odds);
  --color-surface-odds-hover: var(--color-surface-odds-hover);
  --color-text-primary: var(--color-text-primary);
  --color-text-on-nav: var(--color-text-on-nav);
  --color-text-muted: var(--color-text-muted);
  --color-border-subtle: var(--color-border-subtle);
  --color-border-list: var(--color-border-list);
  --color-accent-cta: var(--color-accent-cta);
  --color-accent-cta-hover: var(--color-accent-cta-hover);
  --color-live: var(--color-live);
  --color-champ-head: var(--color-champ-head);
  --color-odds-value: var(--color-odds-value);
  --color-page: var(--color-page-bg);
  --color-gutter: var(--color-gutter);
  --width-sidebar: var(--layout-sidebar-width);
  --width-right-rail: var(--layout-right-rail-width);
  --width-mobile-icon-rail: var(--layout-mobile-icon-rail-width);
  --width-mobile-edge-rail: var(--layout-mobile-edge-rail-width);
  --spacing-column-gap: var(--layout-column-gap);
  --spacing-column-gap-secondary: var(--layout-column-gap-secondary);
  --spacing-gutter: var(--layout-gutter-width);
  --spacing-0: var(--space-0);
  --spacing-1: var(--space-1);
  --spacing-2: var(--space-2);
  --spacing-3: var(--space-3);
  --spacing-4: var(--space-4);
  --spacing-5: var(--space-5);
  --spacing-6: var(--space-6);
  --radius-none: var(--radius-none);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --radius-xl: var(--radius-xl);
  --radius-full: var(--radius-full);
  --border-width-default: var(--border-width);
  --height-hero: var(--layout-hero-height);
  --height-site-header: var(--layout-site-header-height);
  --font-sans: var(--font-family-base);
  --text-2xs: var(--font-size-2xs);
  --text-xs: var(--font-size-xs);
  --text-sm: var(--font-size-sm);
  --text-md: var(--font-size-md);
  --text-base: var(--font-size-base);
  --font-weight-regular: var(--font-weight-regular);
  --font-weight-medium: var(--font-weight-medium);
  --font-weight-semibold: var(--font-weight-semibold);
  --font-weight-bold: 700;
  --leading-base: var(--line-height-base);
  --height-top-events: var(--layout-top-events-height);
  --min-height-match-row: var(--layout-match-row-min-height);
  --min-height-express-panel: var(--layout-express-panel-min-height);
}

body {
  background: var(--color-page-bg);
  color: var(--color-text-primary);
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
  font-weight: var(--font-weight-regular);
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

function walk(dir, ext, transform) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory() && !["node_modules", ".next"].includes(ent.name)) {
      walk(p, ext, transform);
    } else if (ext.test(ent.name) && !ent.name.includes("remove-sb-prefix")) {
      const raw = fs.readFileSync(p, "utf8");
      const next = transform(raw);
      if (next !== raw) fs.writeFileSync(p, next);
    }
  }
}

const tokensPath = path.join(root, "src/styles/tokens.css");
fs.writeFileSync(tokensPath, stripSbFromCss(fs.readFileSync(tokensPath, "utf8")));
fs.writeFileSync(path.join(root, "src/app/globals.css"), globalsCss);

for (const dir of ["src", "tests"]) {
  walk(path.join(root, dir), /\.(tsx|ts|css)$/, stripSbFromSource);
}

// layout.tsx next/font variable
const layoutPath = path.join(root, "src/app/layout.tsx");
let layout = fs.readFileSync(layoutPath, "utf8");
layout = layout.replace('variable: "--font-roboto"', 'variable: "--font-roboto"');
layout = layout.replace("--sb-font-roboto", "--font-roboto");
fs.writeFileSync(layoutPath, layout);

console.log("Removed -sb- prefix from tokens, theme, components, and tests.");