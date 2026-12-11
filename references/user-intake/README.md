# P8 user screen-share intake

Archive every screen image the user shares for **image → code** matching.

## Policy

| Rule | Detail |
|------|--------|
| **Do not edit** intake PNGs after save | Evidence for that P8.n task |
| **Filename** | `p8-NN-<region-slug>.png` (zero-padded `NN`, e.g. `p8-01-site-header.png`) |
| **Manifest** | Append to [`manifest.json`](manifest.json): `id`, `received`, `region`, `file`, `componentTargets`, `status` |
| **Viewport default** | Desktop **1920×1080**, DPR **1** — override only when the user says mobile |
| **Acceptance** | User **ACCEPTED** on the task before starting the next `P8.(n+1)` |

## Agent workflow

See **P8 — User screen-share → UI match** in [`AGENTS.md`](../../AGENTS.md).

Validation after each implementation:

- `npm run check`
- Section Playwright spec when one exists for the region
- `npm run test:p8-intake` when the manifest entry includes `compareTarget`
- `npm run verify` when layout-wide colors or shell geometry may regress reference crops

## Compare harness

[`tests/reference-compare/user-intake-crop.spec.ts`](../../tests/reference-compare/user-intake-crop.spec.ts) reads manifest entries that have both `file` and `compareTarget.dataSb` (or `compareTarget.dataLayout`).