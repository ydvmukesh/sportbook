import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const r = spawnSync(
  "npx",
  ["playwright", "test", "tests/token-computed-baseline.spec.ts", "--project=desktop-reference"],
  { cwd: root, stdio: "inherit", shell: true },
);
process.exit(r.status ?? 1);