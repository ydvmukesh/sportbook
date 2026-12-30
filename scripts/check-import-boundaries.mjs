/**
 * Architecture boundary checks (no eslint-plugin-import).
 * See docs/cross-feature-coupling-playbook.md
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const src = path.join(root, "src");

const violations = [];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(p);
  }
  return files;
}

const forbiddenFeatureImport = (content, segments) =>
  segments.some((seg) =>
    new RegExp(`@/components/${seg}/`).test(content),
  );

const isClientComponent = (content) =>
  /^["']use client["'];?/m.test(content.slice(0, 300));

const isSectionsServerComponent = (filePath, content) =>
  filePath.includes(`${path.sep}components${path.sep}sections${path.sep}`) &&
  !isClientComponent(content);

const rules = [
  {
    id: "client-no-data-layer",
    files: walk(path.join(src, "components")),
    test: (content, filePath) => {
      if (isClientComponent(content)) {
        return /@\/(services|repositories|data)\//.test(content);
      }
      if (isSectionsServerComponent(filePath, content)) {
        return /@\/(repositories|data)\//.test(content);
      }
      return /@\/(services|repositories|data)\//.test(content);
    },
    message:
      "Client UI must not import services, repositories, or data JSON (Server Components in components/sections/ may call services/)",
  },
  {
    id: "services-no-components",
    files: walk(path.join(src, "services")),
    test: (content) => /@\/components\//.test(content),
    message: "services/ must not import components/",
  },
  {
    id: "repositories-no-components",
    files: walk(path.join(src, "repositories")),
    test: (content) => /@\/components\//.test(content),
    message: "repositories/ must not import components/",
  },
  {
    id: "registration-no-shell-imports",
    files: walk(path.join(src, "components", "registration")),
    test: (content) =>
      forbiddenFeatureImport(content, ["layout", "bet-slip", "dashboard"]),
    message:
      "registration/ must not import layout/, bet-slip/, or dashboard/",
  },
  {
    id: "promo-no-shell-imports",
    files: walk(path.join(src, "components", "promo")),
    test: (content) =>
      forbiddenFeatureImport(content, [
        "layout",
        "bet-slip",
        "registration",
        "dashboard",
      ]),
    message:
      "promo/ must not import layout/, bet-slip/, registration/, or dashboard/",
  },
  {
    id: "bet-slip-no-layout-imports",
    files: walk(path.join(src, "components", "bet-slip")),
    test: (content) => /@\/components\/layout\//.test(content),
    message: "bet-slip must not import layout; use shell composers or slot props",
  },
  {
    id: "ui-no-dashboard-imports",
    files: walk(path.join(src, "components", "ui")),
    test: (content) => /@\/components\/dashboard\//.test(content),
    message: "ui/ must not import dashboard/",
  },
  {
    id: "lib-no-components",
    files: walk(path.join(src, "lib")),
    test: (content) => /@\/components\//.test(content),
    message: "lib/ must not import components/",
  },
  {
    id: "dashboard-no-layout-imports",
    files: walk(path.join(src, "components", "dashboard")).filter(
      (f) => !f.endsWith(`${path.sep}betting-dashboard-with-rail.tsx`),
    ),
    test: (content) => /@\/components\/layout\//.test(content),
    message:
      "dashboard/ must not import layout/ (use betting-dashboard-with-rail.tsx bridge)",
  },
];

const bridgePath = path.join(
  src,
  "components",
  "dashboard",
  "betting-dashboard-with-rail.tsx",
);
if (statSync(bridgePath).isFile()) {
  const bridgeContent = readFileSync(bridgePath, "utf8");
  const layoutImports = [
    ...bridgeContent.matchAll(/from ["']@\/components\/layout\/([^"']+)["']/g),
  ].map((m) => m[1]);
  const illegal = layoutImports.filter((name) => name !== "shell/betting-panel-provider");
  if (illegal.length > 0) {
    violations.push(
      `dashboard-bridge-layout-scope: ${path.relative(root, bridgePath)} — bridge may only import layout/shell/betting-panel-provider, found: ${illegal.join(", ")}`,
    );
  }
}

for (const rule of rules) {
  for (const file of rule.files) {
    const content = readFileSync(file, "utf8");
    if (rule.test(content, file)) {
      violations.push(`${rule.id}: ${path.relative(root, file)} — ${rule.message}`);
    }
  }
}

if (violations.length > 0) {
  console.error("Import boundary check failed:\n" + violations.join("\n"));
  process.exit(1);
}

console.log("Import boundary check passed.");