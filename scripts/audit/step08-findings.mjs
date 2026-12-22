import fs from "node:fs";
import path from "node:path";

const FINDING_HEADING =
  /^### ((ARCH|DS|LAY|DATA|PERF|SEC|SEO|A11Y|UX|QA)-\d+) — (.+)$/;

/**
 * @param {string} root
 */
export function extractFindings(root) {
  const auditDir = path.join(root, "docs/audit");
  const map = new Map();

  for (const file of fs.readdirSync(auditDir).filter(
    (f) => f.endsWith(".md") && !f.startsWith("08-"),
  )) {
    const src = path.join(auditDir, file);
    for (const line of fs.readFileSync(src, "utf8").split("\n")) {
      const m = line.match(FINDING_HEADING);
      if (m) map.set(m[1], { id: m[1], title: m[3], source: file });
    }
  }

  const registerTitles = parseRegisterTableTitles(root);
  for (const [id, title] of registerTitles) {
    if (!map.has(id)) {
      map.set(id, {
        id,
        title,
        source: id.startsWith("QA-")
          ? "07-testing-quality-assurance.md"
          : "06c2-accessibility-ux.md",
      });
    } else {
      const row = map.get(id);
      if (
        row.title === "(06c2 register table)" ||
        row.title === "(07 register table)"
      ) {
        row.title = title;
      }
    }
  }

  return [...map.values()].sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true }),
  );
}

/**
 * @param {string} root
 * @returns {Map<string, string>}
 */
export function parseRegisterTableTitles(root) {
  const auditDir = path.join(root, "docs/audit");
  const titles = new Map();

  const c2 = fs.readFileSync(
    path.join(auditDir, "06c2-accessibility-ux.md"),
    "utf8",
  );
  for (const line of c2.split("\n")) {
    const m = line.match(
      /^\|\s*\*\*(A11Y-\d{3}|UX-\d{3})\*\*\s*\|[^|]+\|\s*(.+?)\s*\|\s*$/,
    );
    if (m) titles.set(m[1], m[2].trim());
  }

  const q7 = fs.readFileSync(
    path.join(auditDir, "07-testing-quality-assurance.md"),
    "utf8",
  );
  for (const line of q7.split("\n")) {
    const m = line.match(
      /^\|\s*\*\*(QA-\d{3})\*\*\s*\|[^|]+\|[^|]+\|\s*(.+?)\s*\|/,
    );
    if (m) titles.set(m[1], m[2].trim());
  }

  return titles;
}