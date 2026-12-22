/**
 * MASTER record payloads for Step 08 v2 (DOC-001 split 154–157).
 */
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

const preserveBundleIds = [
  "A11Y-017",
  "ARCH-001",
  "ARCH-021",
  "DATA-020",
  "DS-001",
  "LAY-001",
  "LAY-004",
  "PERF-005",
  "PERF-014",
  "PERF-018",
  "SEC-022",
  "SEC-023",
  "SEC-024",
  "SEC-025",
  "UX-007",
];

const mockBundleIds = ["A11Y-014", "UX-008", "DATA-023"];
const deferBundleIds = ["SEC-021", "DATA-022"];

const manualClusters = {
  "MASTER-001": {
    category: "Security/Data",
    finding:
      "Coupon localStorage restore/write lacks shape validation and storage error handling",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P2-P7",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-002": {
    category: "Architecture",
    finding: "Coupon snapshot initialized from localStorage on client",
    priority: "P2",
    decision: "FIX_AFTER_ACTIVE_FEATURE",
    phase: "P2",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-003": {
    category: "Architecture",
    finding: "Promo dismiss reads localStorage during render (hydration mismatch)",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P2-P9",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-004": {
    category: "Security",
    finding: "Markets drawer persistence key/validation incomplete",
    priority: "P2",
    decision: "REFACTOR",
    phase: "P7",
    validity: "HISTORICAL_STILL_RELEVANT",
  },
  "MASTER-005": {
    category: "QA",
    finding: "CI omits lint, typecheck, check:css-vars",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-006": {
    category: "QA",
    finding: "Stale Lakers assertions in P7 / phase3-interactions",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-007": {
    category: "SEO/A11Y",
    finding: "Home route missing h1",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P3-P10",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-008": {
    category: "Security",
    finding: "No App Router error/not-found/loading routes",
    priority: "P1",
    decision: "FIX_BEFORE_PRODUCTION",
    phase: "P9",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-009": {
    category: "Architecture",
    finding: "Direct JSON imports in client modules",
    priority: "P1",
    decision: "FIX_BEFORE_API_INTEGRATION",
    phase: "P7",
    validity: "HISTORICAL_STILL_RELEVANT",
  },
  "MASTER-010": {
    category: "Layout/DS",
    finding: "Scrollbar content gap not 3px (owner lock)",
    priority: "P2",
    decision: "REVALIDATE",
    phase: "P5",
    validity: "REQUIRES_REVALIDATION",
  },
  "MASTER-011": {
    category: "A11Y",
    finding: "CTA/muted text contrast below 4.5:1 vs reference palette",
    priority: "P2",
    decision: "REQUIRES_OWNER_DECISION",
    phase: "Deferred",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-012": {
    category: "UX/QA",
    finding: "Bet slip empty copy visible with selections",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P2",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-013": {
    category: "A11Y",
    finding: "Market header aria-hidden but focusable children (A11Y-001)",
    priority: "P1",
    decision: "FIX_NOW",
    phase: "P3",
    validity: "VERIFIED_CURRENT",
  },
  "MASTER-154": {
    category: "Preserve",
    finding: "Suitable mock-stage implementation bundle (Step 08B split)",
    priority: "P3",
    decision: "PRESERVE",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
  },
  "MASTER-155": {
    category: "Mock",
    finding: "Intentional mock-only behaviour bundle (Step 08B split)",
    priority: "P3",
    decision: "MOCK",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
  },
  "MASTER-156": {
    category: "Deferred",
    finding: "Deferred by design / product non-goal bundle (Step 08B split)",
    priority: "P3",
    decision: "DEFERRED",
    phase: "—",
    validity: "VERIFIED_HISTORICAL",
  },
  "MASTER-157": {
    category: "Token",
    finding: "Identical-hex primitives (S08A-001)",
    priority: "P2",
    decision: "FIX_NOW",
    phase: "P1",
    validity: "VERIFIED_CURRENT",
  },
};

/**
 * @param {ReturnType<import('./step08-findings.mjs').extractFindings>} findings
 * @param {Record<string, string>} originalToMaster
 * @param {Record<string, string>} supplementaryToMaster
 */
export function buildStep08Masters(findings, originalToMaster, supplementaryToMaster) {
  /** @type {Record<string, { originalIds: string[] } & object>} */
  const masters = {};

  for (const [id, masterKey] of Object.entries(originalToMaster)) {
    if (!masters[masterKey]) {
      const base = manualClusters[masterKey];
      const findingRow = findings.find((f) => f.id === id);
      masters[masterKey] = base
        ? { ...base, originalIds: [] }
        : {
            category: id.split("-")[0],
            finding: (findingRow?.title ?? id).slice(0, 120),
            priority: "P2",
            decision: "DEFER",
            phase: "P7-P11",
            validity: "HISTORICAL_STILL_RELEVANT",
            originalIds: [],
          };
    }
    masters[masterKey].originalIds.push(id);
  }

  for (const [id, masterKey] of Object.entries(supplementaryToMaster)) {
    if (!masters[masterKey]) {
      masters[masterKey] = { ...manualClusters[masterKey], originalIds: [] };
    }
    masters[masterKey].originalIds.push(id);
  }

  for (const key of Object.keys(masters)) {
    masters[key].originalIds.sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );
  }

  return masters;
}

export { clusterMap, preserveBundleIds, mockBundleIds, deferBundleIds };