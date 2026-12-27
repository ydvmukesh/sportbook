# Component decomposition (always active)

**Standard:** [`FRONTEND-ARCHITECTURE-STANDARD.md`](../../FRONTEND-ARCHITECTURE-STANDARD.md) (`A1`, `[5][8][9]` — React *Thinking in React* & [Bulletproof React](https://github.com/alan2207/bulletproof-react)).

## Rules

- **Single responsibility:** Keep each component focused on one responsibility. Avoid oversized monolithic components with unrelated popovers, modals, or local state.
- **No nested render functions:** Extract inline sub-views/menus/dialogs into standalone components inside the same feature folder (e.g. `src/components/dashboard/`) rather than defining render helpers inside a parent component.
- **Colocate & narrow state:** Move local state (form drafts, dropdown search, switches) into the sub-component that owns it so parent re-renders stay minimal.
- **Separate data from UI (`A3`):** Keep static fixture arrays in `src/data/{locale}/*.json` + `src/repositories/*.repository.ts` (loaded server-side), never inline in client components.
- **Zero-regression boundary:** Preserve existing `data-ui` attributes, `FIX-001`–`FIX-008`, and `USER-CORRECTIONS.md` visual locks when splitting; verify with `npm run check:css-vars`, `npm run lint`, and `npm run typecheck`.
