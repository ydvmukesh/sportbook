/**
 * One-off Step 08 doc generator. Run: node scripts/audit/generate-step08-roadmap.mjs
 * Produces docs/audit/08-consolidated-remediation-roadmap.md and evidence/08/traceability.json
 *
 * DOC-001: v1 output is historical. Use scripts/emit-traceability-v2.mjs for traceability.v2.json.
 */
import fs from "node:fs";
import path from "node:path";
import { extractFindings } from "./step08-findings.mjs";
import {
  clusterMap,
  deferBundleIds,
  mockBundleIds,
  preserveBundleIds,
} from "./step08-masters.mjs";

const root = process.cwd();
const auditDir = path.join(root, "docs/audit");

function assignMaster(findings) {
  /** @type {Record<string, string>} */
  const idToMaster = { ...clusterMap };
  const masters = new Map();

  function addMaster(key, payload) {
    if (!masters.has(key)) masters.set(key, payload);
    else {
      const m = masters.get(key);
      m.originalIds = [...new Set([...m.originalIds, ...payload.originalIds])];
    }
  }

  addMaster("MASTER-001", {
    category: "Security/Data",
    finding:
      "Coupon localStorage restore/write lacks shape validation and storage error handling",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P2-P7",
    validity: "VERIFIED_CURRENT",
    originalIds: ["DATA-009", "SEC-003", "SEC-004", "SEC-011", "ARCH-018"],
  });
  addMaster("MASTER-002", {
    category: "Architecture",
    finding: "Coupon snapshot initialized from localStorage on client",
    priority: "P2",
    decision: "FIX_AFTER_ACTIVE_FEATURE",
    phase: "P2",
    validity: "VERIFIED_CURRENT",
    originalIds: ["ARCH-010", "SEC-013"],
  });
  addMaster("MASTER-003", {
    category: "Architecture",
    finding: "Promo dismiss reads localStorage during render (hydration mismatch)",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P2-P9",
    validity: "VERIFIED_CURRENT",
    originalIds: ["ARCH-009", "SEC-005", "LAY-020"],
  });
  addMaster("MASTER-004", {
    category: "Security",
    finding: "Markets drawer persistence key/validation incomplete",
    priority: "P2",
    decision: "REFACTOR",
    phase: "P7",
    validity: "HISTORICAL_STILL_RELEVANT",
    originalIds: ["ARCH-011", "SEC-009", "SEC-010", "SEC-014"],
  });
  addMaster("MASTER-005", {
    category: "QA",
    finding: "CI omits lint, typecheck, check:css-vars",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
    originalIds: ["SEC-007", "QA-002"],
  });
  addMaster("MASTER-006", {
    category: "QA",
    finding: "Stale Lakers assertions in P7 / phase3-interactions",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
    originalIds: ["QA-004"],
  });
  addMaster("MASTER-007", {
    category: "SEO/A11Y",
    finding: "Home route missing h1",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P3-P10",
    validity: "VERIFIED_CURRENT",
    originalIds: ["SEO-003", "A11Y-005"],
  });
  addMaster("MASTER-008", {
    category: "Security",
    finding: "No App Router error/not-found/loading routes",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P9",
    validity: "VERIFIED_CURRENT",
    originalIds: ["SEC-006", "ARCH-013", "QA-006"],
  });
  addMaster("MASTER-009", {
    category: "Architecture",
    finding: "Direct JSON imports in client modules",
    priority: "P1",
    decision: "FIX_BEFORE_API_INTEGRATION",
    phase: "P7",
    validity: "HISTORICAL_STILL_RELEVANT",
    originalIds: ["ARCH-002", "DATA-007"],
  });
  addMaster("MASTER-010", {
    category: "Layout/DS",
    finding: "Scrollbar content gap not 3px (owner lock)",
    priority: "P2",
    decision: "REVALIDATE",
    phase: "P5",
    validity: "REQUIRES_REVALIDATION",
    originalIds: ["LAY-002", "DS-011"],
  });
  addMaster("MASTER-011", {
    category: "A11Y",
    finding: "CTA/muted text contrast below 4.5:1 vs reference palette",
    priority: "P2",
    decision: "REQUIRES_OWNER_DECISION",
    phase: "Deferred",
    validity: "VERIFIED_CURRENT",
    originalIds: ["A11Y-006", "A11Y-007"],
  });
  addMaster("MASTER-012", {
    category: "UX/QA",
    finding: "Bet slip empty copy visible with selections",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P2",
    validity: "VERIFIED_CURRENT",
    originalIds: ["UX-006", "QA-007"],
  });
  addMaster("MASTER-013", {
    category: "A11Y",
    finding: "Market header aria-hidden but focusable children",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P3",
    validity: "VERIFIED_CURRENT",
    originalIds: ["A11Y-001"],
  });
  addMaster("MASTER-154", {
    category: "Preserve",
    finding: "Suitable mock-stage implementation bundle",
    priority: "P3",
    decision: "PRESERVE",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
    originalIds: [...preserveBundleIds],
  });
  addMaster("MASTER-155", {
    category: "Mock",
    finding: "Intentional mock-only behaviour bundle",
    priority: "P3",
    decision: "MOCK",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
    originalIds: [...mockBundleIds],
  });
  addMaster("MASTER-156", {
    category: "Deferred",
    finding: "Deferred by design bundle",
    priority: "P3",
    decision: "DEFERRED",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
    originalIds: [...deferBundleIds],
  });
  addMaster("MASTER-157", {
    category: "Token",
    finding: "Identical-hex primitives (S08A-001)",
    priority: "P2",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
    originalIds: ["S08A-001"],
  });

  idToMaster["A11Y-001"] = "MASTER-013";
  for (const id of preserveBundleIds) idToMaster[id] = "MASTER-154";
  for (const id of mockBundleIds) idToMaster[id] = "MASTER-155";
  for (const id of deferBundleIds) idToMaster[id] = "MASTER-156";
  idToMaster["S08A-001"] = "MASTER-157";

  /** First auto single-finding key after reserved MASTER-013 (A11Y-001). */
  let n = 14;

  for (const f of findings) {
    if (idToMaster[f.id]) continue;

    const key = `MASTER-${String(n).padStart(3, "0")}`;
    n += 1;
    idToMaster[f.id] = key;
    const prefix = f.id.split("-")[0];
    let priority = "P2";
    let decision = "DEFER";
    let phase = "P7-P11";
    let validity = "HISTORICAL_STILL_RELEVANT";
    if (/^A11Y-00[2-4]$/.test(f.id)) {
      priority = "P1";
      decision = "FIX_NOW";
      phase = "P3";
      validity = "VERIFIED_CURRENT";
    }
    if (f.id === "QA-005") {
      priority = "P1";
      decision = "FIX_AFTER_ACTIVE_FEATURE";
      phase = "P6";
      validity = "PARTIALLY_RESOLVED";
    }
    if (f.id.startsWith("SEC-00") && ["001", "002", "017", "008"].includes(f.id.slice(4))) {
      priority = "P2";
      decision = f.id === "SEC-002" ? "REQUIRES_OWNER_DECISION" : "FIX_BEFORE_PRODUCTION";
      phase = "P9";
    }
    masters.set(key, {
      category: prefix,
      finding: f.title.slice(0, 120),
      priority,
      decision,
      phase,
      validity,
      originalIds: [f.id],
    });
  }

  return {
    idToMaster,
    masters: [...masters.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { numeric: true }),
    ),
  };
}

const findings = extractFindings(root);
const { idToMaster, masters } = assignMaster(findings);

const evDir = path.join(root, "docs/audit/evidence/08");
fs.mkdirSync(evDir, { recursive: true });
fs.writeFileSync(
  path.join(evDir, "traceability.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString().slice(0, 10),
      gitHead: "9a01362464f4eef7269f153aaa80121c1fe49f82",
      originalFindingCount: findings.length,
      masterCount: masters.length,
      originalToMaster: idToMaster,
      findings: findings.map((f) => ({
        ...f,
        master: idToMaster[f.id] || "UNMAPPED",
      })),
    },
    null,
    2,
  ),
);

let md = fs.readFileSync(
  path.join(root, "scripts/audit/step08-roadmap-template.md"),
  "utf8",
);
md = md.replace("{{ORIGINAL_COUNT}}", String(findings.length));
md = md.replace("{{MASTER_COUNT}}", String(masters.length));
md = md.replace(
  "{{MASTER_TABLE}}",
  masters
    .map(
      ([id, m]) =>
        `| ${id} | ${m.originalIds.join(", ") || "—"} | ${m.category} | ${m.finding.replace(/\|/g, "/")} | ${m.validity} | ${m.priority} | ${m.decision} | ${m.phase} |`,
    )
    .join("\n"),
);

fs.writeFileSync(path.join(auditDir, "08-consolidated-remediation-roadmap.md"), md);
console.log("Wrote 08 doc, findings:", findings.length, "masters:", masters.length);