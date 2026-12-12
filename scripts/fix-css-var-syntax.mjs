import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = /var\(-{0,1}((?:layout|space|color|game|viewport|font|radius)-[^)]+)\)/g;

function walk(dir) {
  if (!fs.existsSync(dir)) return 0;
  let fixes = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory() && !["node_modules", ".next"].includes(ent.name)) {
      fixes += walk(p);
    } else if (/\.(tsx|ts|css)$/.test(ent.name)) {
      const raw = fs.readFileSync(p, "utf8");
      const next = raw.replace(FIX, "var(--$1)");
      if (next !== raw) {
        fs.writeFileSync(p, next);
        fixes++;
      }
    }
  }
  return fixes;
}

const n = walk(path.join(root, "src")) + walk(path.join(root, "tests"));
console.log(n ? `Fixed invalid var() in ${n} file(s).` : "No invalid var() patterns found.");