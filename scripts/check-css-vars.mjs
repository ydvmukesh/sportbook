import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const INVALID_VAR = /var\((?!--)[^)]+\)/g;
const LEGACY_SB_VAR = /--sb-/g;
const BROKEN_ARBITRARY =
  /(?:h-|min-h-|w-|min-w-|max-w-|gap-|p-|m-)\[var\((?!--)|var\(\\(?:layout|space|color)/g;
const LEGACY_PALETTE_REF = /hsl\(var\(--(?:gray|bad|primary)-/g;
const PRIMITIVE_PALETTE_IN_COMPONENTS = /--palette-/g;

const dirs = [path.join(root, "src"), path.join(root, "tests")];
const componentsDir = path.join(root, "src", "components");
const hits = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory() && !["node_modules", ".next"].includes(ent.name)) walk(p);
    else if (/\.(tsx|ts|css)$/.test(ent.name)) {
      const text = fs.readFileSync(p, "utf8");
      for (const re of [INVALID_VAR, LEGACY_SB_VAR, BROKEN_ARBITRARY]) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text)) !== null) {
          const line = text.slice(0, m.index).split("\n").length;
          hits.push(`${path.relative(root, p)}:${line}: ${m[0]}`);
        }
      }
    }
  }
}

for (const d of dirs) walk(d);

function walkComponentsForPalette(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkComponentsForPalette(p);
    else if (/\.(tsx|ts)$/.test(ent.name)) {
      const text = fs.readFileSync(p, "utf8");
      PRIMITIVE_PALETTE_IN_COMPONENTS.lastIndex = 0;
      let m;
      while ((m = PRIMITIVE_PALETTE_IN_COMPONENTS.exec(text)) !== null) {
        const line = text.slice(0, m.index).split("\n").length;
        hits.push(
          `${path.relative(root, p)}:${line}: ${m[0]} (use @theme utilities or var(--color-*), not --palette-* in components)`,
        );
      }
    }
  }
}

walkComponentsForPalette(componentsDir);

const tokensPath = path.join(root, "src/styles/tokens.css");
if (fs.existsSync(tokensPath)) {
  const tokens = fs.readFileSync(tokensPath, "utf8");
  LEGACY_PALETTE_REF.lastIndex = 0;
  let m;
  while ((m = LEGACY_PALETTE_REF.exec(tokens)) !== null) {
    const line = tokens.slice(0, m.index).split("\n").length;
    hits.push(`src/styles/tokens.css:${line}: ${m[0]} (use primitives.css, not reference-palette HSL refs)`);
  }
}

if (hits.length > 0) {
  console.error("CSS variable check failed:\n");
  for (const h of [...new Set(hits)]) console.error(`  ${h}`);
  process.exit(1);
}

console.log("check:css-vars OK");