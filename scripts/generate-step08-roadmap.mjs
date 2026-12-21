/**
 * One-off Step 08 doc generator. Run: node scripts/generate-step08-roadmap.mjs
 * Produces docs/audit/08-consolidated-remediation-roadmap.md and evidence/08/traceability.json
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const auditDir = path.join(root, "docs/audit");

function extractFindings() {
  const files = fs.readdirSync(auditDir).filter((f) => f.endsWith(".md") && !f.startsWith("08-"));
  const re = /^### ((ARCH|DS|LAY|DATA|PERF|SEC|SEO|A11Y|UX|QA)-\d+) — (.+)$/;
  const map = new Map();
  for (const file of files) {
    const src = path.join(auditDir, file);
    for (const line of fs.readFileSync(src, "utf8").split("\n")) {
      const m = line.match(re);
      if (m) map.set(m[1], { id: m[1], title: m[3], source: file });
    }
  }
  const c2 = fs.readFileSync(path.join(auditDir, "06c2-accessibility-ux.md"), "utf8");
  const ux = [...c2.matchAll(/\*\*(UX-\d{3})\*\*/g)].map((x) => x[1]);
  const a11y = [...c2.matchAll(/\*\*(A11Y-\d{3})\*\*/g)].map((x) => x[1]);
  for (const id of [...new Set([...ux, ...a11y])]) {
    if (!map.has(id)) map.set(id, { id, title: "(06c2 register table)", source: "06c2-accessibility-ux.md" });
  }
  const q7 = fs.readFileSync(path.join(auditDir, "07-testing-quality-assurance.md"), "utf8");
  for (const id of [...new Set([...q7.matchAll(/\*\*(QA-\d{3})\*\*/g)].map((x) => x[1]))]) {
    if (!map.has(id)) map.set(id, { id, title: "(07 register table)", source: "07-testing-quality-assurance.md" });
  }
  return [...map.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

/** @type {Record<string, string>} */
const clusterMap = {
  "DATA-009": "MASTER-001",
  "SEC-003": "MASTER-001",
  "SEC-004": "MASTER-001",
  "SEC-011": "MASTER-001",
  "ARCH-018": "MASTER-001",
  "ARCH-010": "MASTER-002",
  "SEC-013": "MASTER-002",
  "ARCH-009": "MASTER-003",
  "SEC-005": "MASTER-003",
  "LAY-020": "MASTER-003",
  "ARCH-011": "MASTER-004",
  "SEC-009": "MASTER-004",
  "SEC-010": "MASTER-004",
  "SEC-014": "MASTER-004",
  "SEC-007": "MASTER-005",
  "QA-002": "MASTER-005",
  "QA-004": "MASTER-006",
  "SEO-003": "MASTER-007",
  "A11Y-005": "MASTER-007",
  "SEC-006": "MASTER-008",
  "ARCH-013": "MASTER-008",
  "QA-006": "MASTER-008",
  "ARCH-002": "MASTER-009",
  "DATA-007": "MASTER-009",
  "LAY-002": "MASTER-010",
  "DS-011": "MASTER-010",
  "A11Y-006": "MASTER-011",
  "A11Y-007": "MASTER-011",
  "UX-006": "MASTER-012",
  "QA-007": "MASTER-012",
};

const preserveIds = new Set([
  "ARCH-001",
  "ARCH-021",
  "DATA-020",
  "DS-001",
  "LAY-001",
  "LAY-004",
  "PERF-005",
  "PERF-014",
  "PERF-018",
  "SEC-021",
  "SEC-022",
  "SEC-023",
  "SEC-024",
  "SEC-025",
  "A11Y-017",
  "UX-007",
  "UX-008",
  "A11Y-014",
  "DATA-022",
  "DATA-023",
]);

function assignMaster(findings) {
  let n = 13;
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
    finding: "Coupon localStorage restore/write lacks shape validation and storage error handling",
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
    category: "Preserve",
    finding: "Repository/service/json seam suitable for mock stage",
    priority: "P3",
    decision: "PRESERVE",
    phase: "—",
    validity: "VERIFIED_CURRENT",
    originalIds: [...preserveIds],
  });

  for (const f of findings) {
    if (idToMaster[f.id]) continue;
    if (preserveIds.has(f.id)) {
      idToMaster[f.id] = "MASTER-013";
      continue;
    }
    const key = `MASTER-${String(n).padStart(3, "0")}`;
    n++;
    idToMaster[f.id] = key;
    const prefix = f.id.split("-")[0];
    let priority = "P2";
    let decision = "DEFER";
    let phase = "P7-P11";
    let validity = "HISTORICAL_STILL_RELEVANT";
    if (/^A11Y-00[1-4]$/.test(f.id)) {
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
    masters: [...masters.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })),
  };
}

const findings = extractFindings();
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
      findings: findings.map((f) => ({ ...f, master: idToMaster[f.id] || "UNMAPPED" })),
    },
    null,
    2,
  ),
);

let md = fs.readFileSync(path.join(root, "scripts/step08-roadmap-template.md"), "utf8");
md = md.replace("{{ORIGINAL_COUNT}}", String(findings.length));
md = md.replace("{{MASTER_COUNT}}", String(masters.length));
md = md.replace("{{MASTER_TABLE}}", masters.map(([id, m]) => 
  `| ${id} | ${m.originalIds.join(", ") || "—"} | ${m.category} | ${m.finding.replace(/\|/g, "/")} | ${m.validity} | ${m.priority} | ${m.decision} | ${m.phase} |`
).join("\n"));

fs.writeFileSync(path.join(auditDir, "08-consolidated-remediation-roadmap.md"), md);
console.log("Wrote 08 doc, findings:", findings.length, "masters:", masters.length);