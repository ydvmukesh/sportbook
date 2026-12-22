/**
 * Read-only gate for docs/audit/evidence/08/traceability.v2.json (DOC-001).
 * Run: node scripts/audit/validate-traceability-v2.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const v2Path = path.join(root, "docs/audit/evidence/08/traceability.v2.json");

if (!fs.existsSync(v2Path)) {
  console.error(
    "Missing traceability.v2.json — run: node scripts/audit/emit-traceability-v2.mjs",
  );
  process.exit(1);
}

const v2 = JSON.parse(fs.readFileSync(v2Path, "utf8"));

const errors = [];
const placeholderRe = /\(06c2 register table\)|\(07 register table\)/;

const originalIds = Object.keys(v2.originalToMaster ?? {});
if (originalIds.length !== 191) {
  errors.push(`originalToMaster count ${originalIds.length}, expected 191`);
}

const supplementaryIds = Object.keys(v2.supplementaryToMaster ?? {});
if (supplementaryIds.length !== 1 || supplementaryIds[0] !== "S08A-001") {
  errors.push(`supplementaryToMaster expected { S08A-001 }, got ${JSON.stringify(supplementaryIds)}`);
}

const masterValues = new Set([
  ...Object.values(v2.originalToMaster ?? {}),
  ...Object.values(v2.supplementaryToMaster ?? {}),
]);
if (masterValues.size !== 157) {
  errors.push(`unique MASTER keys ${masterValues.size}, expected 157`);
}

const duplicates = originalIds.filter((id, i, arr) => arr.indexOf(id) !== i);
if (duplicates.length) {
  errors.push(`duplicate original IDs: ${duplicates.join(", ")}`);
}

const unmapped = (v2.findings ?? []).filter((f) => !f.master || f.master === "UNMAPPED");
if (unmapped.length) {
  errors.push(`unmapped findings: ${unmapped.map((f) => f.id).join(", ")}`);
}

const placeholders = (v2.findings ?? []).filter((f) => placeholderRe.test(f.title ?? ""));
if (placeholders.length) {
  errors.push(`placeholder titles: ${placeholders.map((f) => f.id).join(", ")}`);
}

const master013 = v2.masters?.["MASTER-013"];
if (!master013 || master013.originalIds?.join(",") !== "A11Y-001") {
  errors.push(
    `MASTER-013 must contain only A11Y-001; got ${JSON.stringify(master013?.originalIds)}`,
  );
}

if (errors.length) {
  console.error("traceability.v2.json validation failed:\n", errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log(
  "traceability.v2.json OK:",
  originalIds.length,
  "originals +",
  supplementaryIds.length,
  "supplementary,",
  masterValues.size,
  "MASTER keys, 0 placeholders",
);