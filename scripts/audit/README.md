# Audit documentation tooling (DOC-001 / DOC-005)

One-off generators for Step 08 traceability. **Do not** run `generate-step08-roadmap.mjs` in CI — it overwrites historical `docs/audit/evidence/08/traceability.json` and section 1–25 of the consolidated roadmap.

| Script | Purpose |
|--------|---------|
| `generate-step08-roadmap.mjs` | Regenerate v1 roadmap + `traceability.json` from audit markdown (historical) |
| `emit-traceability-v2.mjs` | Write `traceability.v2.json` from `audit-traceability.md` (DOC-001) |
| `validate-traceability-v2.mjs` | Read-only gate — also `npm run check:traceability-v2` |
| `step08-findings.mjs`, `step08-masters.mjs`, `parse-audit-register.mjs` | Shared helpers |

Run from repository root, e.g. `node scripts/audit/emit-traceability-v2.mjs`.