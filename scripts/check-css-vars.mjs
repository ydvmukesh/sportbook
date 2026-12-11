import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const INVALID_VAR = /var\((?!--)[^)]+\)/g;
const LEGACY_SB_VAR = /--sb-/g;

const dirs = [path.join(root, "src"), path.join(root, "tests")];
const hits = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory() && !["node_modules", ".next"].includes(ent.name)) walk(p);
    else if (/\.(tsx|ts|css)$/.test(ent.name) && !ent.name.includes("restore-sb-prefix")) {
      const text = fs.readFileSync(p, "utf8");
      let m;
      INVALID_VAR.lastIndex = 0;
      while ((m = INVALID_VAR.exec(text)) !== null) {
        const line = text.slice(0, m.index).split("\n").length;
        hits.push(`${path.relative(root, p)}:${line}: invalid ${m[0]}`);
      }
      LEGACY_SB_VAR.lastIndex = 0;
      while ((m = LEGACY_SB_VAR.exec(text)) !== null) {
        const line = text.slice(0, m.index).split("\n").length;
        hits.push(`${path.relative(root, p)}:${line}: legacy --sb- token`);
      }
    }
  }
}

for (const d of dirs) walk(d);

if (hits.length > 0) {
  console.error("CSS variable check failed:\n");
  for (const h of hits) console.error(`  ${h}`);
  process.exit(1);
}

console.log("check:css-vars OK");