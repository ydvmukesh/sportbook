/**
 * Parses reconciled finding rows from docs/remediation/audit-traceability.md (DOC-001).
 */
import fs from "node:fs";
import path from "node:path";

/**
 * @param {string} root
 * @returns {{ originals: Map<string, object>, supplementary: Map<string, object> }}
 */
export function parseAuditTraceabilityRegister(root) {
  const mdPath = path.join(root, "docs/remediation/audit-traceability.md");
  const text = fs.readFileSync(mdPath, "utf8");

  const originals = new Map();
  const section6 = text.split("## 6. Full register")[1]?.split("## 7.")[0] ?? "";
  for (const line of section6.split("\n")) {
    if (!line.startsWith("| ") || line.includes("Original ID")) continue;
    const parts = line
      .split("|")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    if (parts.length < 6) continue;
    const id = parts[0];
    const masterMatch = parts[1].match(/MASTER-\d{3}/);
    if (!masterMatch) continue;
    originals.set(id, {
      id,
      masterV2: masterMatch[0],
      masterColumn: parts[1],
      specialist: parts[2],
      taskId: parts[3] === "—" ? null : parts[3],
      disposition: parts[4],
      evidenceStatus: parts[5],
    });
  }

  const supplementary = new Map();
  const section7 = text.split("## 7. Additional findings")[1] ?? "";
  for (const line of section7.split("\n")) {
    if (!line.startsWith("| ") || line.includes("Finding ID")) continue;
    const parts = line
      .split("|")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    if (parts.length < 7 || parts[0] === "Finding ID") continue;
    const id = parts[0];
    const masterMatch = parts[2].match(/MASTER-\d{3}/);
    if (!masterMatch) continue;
    supplementary.set(id, {
      id,
      source: parts[1],
      masterV2: masterMatch[0],
      specialist: parts[3],
      taskId: parts[4] === "—" ? null : parts[4],
      disposition: parts[5],
      evidenceStatus: parts[6],
    });
  }

  return { originals, supplementary };
}