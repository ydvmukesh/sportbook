# Step 08 evidence index

| Artifact | Purpose |
|----------|---------|
| [`traceability.json`](traceability.json) | Historical v1 mapping: **191** audit IDs → MASTER records |
| [`traceability.v2.json`](traceability.v2.json) | Reconciled v2 (DOC-001): **157** MASTER keys + S08A-001 |

Tooling: [`scripts/audit/README.md`](../../../scripts/audit/README.md) — emit `node scripts/audit/emit-traceability-v2.mjs`, validate `npm run check:traceability-v2`.

Primary deliverable: [`../08-consolidated-remediation-roadmap.md`](../08-consolidated-remediation-roadmap.md) (§26 errata for v2).