/**
 * Emits docs/audit/evidence/08/traceability.v2.json (DOC-001). Does not modify v1.
 * Run: node scripts/audit/emit-traceability-v2.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { parseAuditTraceabilityRegister } from "./parse-audit-register.mjs";
import { extractFindings } from "./step08-findings.mjs";
import { buildStep08Masters } from "./step08-masters.mjs";

const root = process.cwd();
const evDir = path.join(root, "docs/audit/evidence/08");
fs.mkdirSync(evDir, { recursive: true });

const findings = extractFindings(root);
const { originals, supplementary } = parseAuditTraceabilityRegister(root);

if (originals.size !== 191) {
  throw new Error(`Expected 191 register rows, got ${originals.size}`);
}
if (supplementary.size !== 1) {
  throw new Error(`Expected 1 supplementary row, got ${supplementary.size}`);
}

/** @type {Record<string, string>} */
const originalToMaster = {};
for (const [id, row] of originals) {
  originalToMaster[id] = row.masterV2;
}

/** @type {Record<string, string>} */
const supplementaryToMaster = {};
for (const [id, row] of supplementary) {
  supplementaryToMaster[id] = row.masterV2;
}

const masters = buildStep08Masters(findings, originalToMaster, supplementaryToMaster);

const enrichedFindings = findings.map((f) => {
  const reg = originals.get(f.id);
  return {
    ...f,
    master: reg?.masterV2 ?? "UNMAPPED",
    disposition: reg?.disposition ?? null,
    taskId: reg?.taskId ?? null,
    specialist: reg?.specialist ?? null,
    evidenceStatus: reg?.evidenceStatus ?? null,
  };
});

const supplementaryFindings = [...supplementary.values()].map((row) => ({
  id: row.id,
  title: row.source,
  source: "audit-traceability.md §7",
  master: row.masterV2,
  disposition: row.disposition,
  taskId: row.taskId,
  specialist: row.specialist,
  evidenceStatus: row.evidenceStatus,
}));

const payload = {
  schemaVersion: 2,
  generatedAt: new Date().toISOString().slice(0, 10),
  v1Artifact: "traceability.json",
  reconciledFrom: "docs/remediation/audit-traceability.md",
  gitHead: "9a01362464f4eef7269f153aaa80121c1fe49f82",
  originalFindingCount: findings.length,
  supplementaryFindingCount: supplementaryFindings.length,
  masterCount: Object.keys(masters).length,
  originalToMaster,
  supplementaryToMaster,
  findings: enrichedFindings,
  supplementaryFindings,
  masters,
};

const outPath = path.join(evDir, "traceability.v2.json");
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
console.log("Wrote", outPath, "— findings:", findings.length, "masters:", payload.masterCount);