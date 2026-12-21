# Owner and Architecture Decision Register

This file holds owner decisions OD-01 to OD-13 (from Step 08A/08B) and the owner requirements already recorded. A recommendation is **never** an approval. A decision moves to `APPROVED` only after explicit owner confirmation, recorded with a date.

**Statuses:**
- `OPEN` — no recommendation yet.
- `RECOMMENDED` — a recommendation exists; owner confirmation is pending.
- `APPROVED` — the owner confirmed.
- `DEFERRED` — postponed by the owner.
- `SUPERSEDED` — replaced by another decision.

Owner-decision findings are mapped in [audit-traceability.md](audit-traceability.md). Affected tasks are defined in [master-task-register.md](master-task-register.md).

## 0. Recorded owner requirements (standing)

These come from the owner's Step 08A–08C instructions. They are requirements, not open questions.

- Client-specific theme customization is **required**.
- The current reference design must be **preserved**, and the default theme must look the same.
- Runtime theme switching is **not** currently required.
- Implementing actual APIs is **excluded**. Future backend integration must stay feasible, through the existing repository and service seam.
- Unnecessary architectural complexity must be avoided.
- No automatic Git commits or pushes, and no automatic start of the next task.

---

## OD-01 — Contrast policy (reference palette vs WCAG; per-brand contrast)
- **Question:** Should the reference colours that fail contrast be kept as they are, adjusted, or excepted only for the default brand? And which contrast check must every new brand pass?
- **Context:** CTA `#7eac2f`, muted `#7599b8` and the odds-trend hues fall below the WCAG text contrast thresholds (A11Y-006, A11Y-007, A11Y-011, A11Y-023; MASTER-011, 020, 030). The reference design is locked by USER-CORRECTIONS.
- **Alternatives:**
  - (a) Keep the reference colours and document an accepted exception for the default brand.
  - (b) Adjust the colours, which is a visible change.
  - (c) Keep the colours but add non-colour cues such as weight or an icon.
- **Recommended option:** none yet. A per-brand contrast check on text-bearing pairs is recommended in every case (see [README §10](README.md#10-technical-safeguards)).
- **Trade-offs:** reference fidelity versus accessibility compliance.
- **Affected tasks:** DOC-004 (brand checklist); future brand onboarding.
- **Blocking impact:** blocks no current task. The 4 A11Y findings stay with this decision.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-02 — Embedding and indexing policy
- **Question:** Will the app run standalone, inside an iframe, or both? And should it be indexable?
- **Context:**
  - Framing and security headers: SEC-001, SEC-002, SEC-018.
  - Iframe storage behaviour: LAY-016.
  - robots / sitemap / canonical: SEO-002, SEO-007.
- **Alternatives:**
  - (a) Standalone, with `frame-ancestors 'none'`.
  - (b) Embeddable on an allow-list of hosts.
  - (c) Undecided until hosting is known.
- **Recommended option:** none. It depends on deployment.
- **Trade-offs:** clickjacking protection versus partner embedding.
- **Affected tasks:** none currently. A header task would be created after the decision.
- **Blocking impact:** blocks no task. 6 findings stay with this decision.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-03 — Time filter behaviour
- **Question:** In mock scope, should the toolbar time filter only change the visual state, or actually filter the data?
- **Context:** DATA-019 and UX-005. The filter does not filter today.
- **Alternatives:**
  - (a) Visual only, documented as mock.
  - (b) Filter the mock data client-side.
- **Recommended option:** pending the UIUX-001 brief.
- **Trade-offs:** more realism versus more mock logic that would be discarded when an API arrives.
- **Affected tasks:** TEST-004 (data assertions), UIUX-001.
- **Blocking impact:** limits TEST-004 to UI-only checks.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-04 — Scrollbar content gap
- **Question:** Should the scrollbar content gap be 3px (the token) or about 1.44px (the reference measurement)?
- **Context:** LAY-002 and DS-011 (MASTER-010).
- **Alternatives:**
  - (a) Keep the 3px token.
  - (b) Match the reference measurement.
- **Recommended option:** decide after CSS-001 re-measures it.
- **Trade-offs:** sub-pixel fidelity versus a stable token.
- **Affected tasks:** CSS-001 (provides the evidence).
- **Blocking impact:** blocks no task.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-05 — `text-lg` size
- **Question:** Should `text-lg` be 16px (per the user typography lock) or stay at the current 18px?
- **Context:** DS-008. The typography lock says 16px uses `text-base` / `text-lg`. Changing the size is visible wherever `text-lg` is used.
- **Alternatives:**
  - (a) Change `text-lg` to 16px.
  - (b) Keep 18px and update the lock text.
- **Recommended option:** none. Needs a P8-style diff of the affected screens.
- **Trade-offs:** consistency with the lock versus visual churn.
- **Affected tasks:** none (it would become a P8 micro-task).
- **Blocking impact:** none.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-06 — `SbButton` `sm` height
- **Question:** Should `SbButton` size `sm` (28px) follow the 32px control lock?
- **Context:** DS-009.
- **Alternatives:**
  - (a) Raise it to 32px.
  - (b) Keep 28px as a documented exception.
- **Recommended option:** none. It is visible wherever `sm` is used.
- **Trade-offs:** consistency versus density.
- **Affected tasks:** none.
- **Blocking impact:** none.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-07 — Primary-emphasis hex
- **Question:** Is the primary-emphasis colour `#246094` (in `primitives.css`) or `#2c77ba` (in USER-CORRECTIONS)?
- **Context:** DS-007 (MASTER-069). The workspace rule notes the mismatch and says to use the utility.
- **Alternatives:**
  - (a) Keep `#246094` and update the documentation.
  - (b) Change the primitive to `#2c77ba`. This is a visible hover change.
- **Recommended option:** none. The owner holds the reference evidence.
- **Trade-offs:** documentation-only fix versus a visual change.
- **Affected tasks:** DOC-003.
- **Blocking impact:** **blocks DOC-003**.
- **Status:** OPEN. **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-08 — Collapse precedence (1024–1279 band)
- **Question:** Should a manual sidebar collapse override auto-collapse within the 1024–1279px band?
- **Context:** LAY-006 (MASTER-086).
- **Alternatives:**
  - (a) Manual collapse always wins.
  - (b) Auto-collapse wins on resize.
  - (c) Manual wins until the next breakpoint change.
- **Recommended option:** pending UIUX-001 and CSS-001.
- **Trade-offs:** user intent versus layout safety.
- **Affected tasks:** CSS-001, UIUX-001.
- **Blocking impact:** blocks no task. The fix itself is deferred until decided.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-09 — Hero autoplay control and target sizes
- **Question:** Should we add an autoplay pause control and larger hit targets for the dots and small icons?
- **Context:** A11Y-009, A11Y-010, A11Y-024. Any of these is a visible change against the reference.
- **Alternatives:**
  - (a) Add a pause control and enlarge targets.
  - (b) Enlarge the hit areas invisibly with padding.
  - (c) Keep as is and document the exception.
- **Recommended option:** pending UIUX-001.
- **Trade-offs:** accessibility versus reference fidelity.
- **Affected tasks:** UIUX-001.
- **Blocking impact:** none.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-10 — Brand selection mechanism
- **Question:** How is the brand chosen for a deployment? And are an approved second palette and its assets available?
- **Context (verified):**
  - `next.config.ts` sets `cacheComponents: true`.
  - 06A.2 measured `/` as **Static, prerendered** and `/en/live/[matchId]` as Partial Prerender. The current tree has not been re-measured; that needs a build and the owner's yes.
  - `src/app` uses no request-time APIs.
  - `NEXT_PUBLIC_*` values are inlined at build time. Server environment variables are read at runtime only during dynamic rendering (`node_modules/next/dist/docs/app/guides/environment-variables.md`).
  - Build-time and deploy-time environment variables therefore do **not** behave the same.
- **Alternatives:**
  1. **One build per client.** A server-only env value is read in `src/config/branding.ts` at build time. The static `/` route is preserved and there is no hydration risk. One CI build per client is needed.
  2. **One build, different deploy configs.** The root layout and metadata must render dynamically (`connection()` / `generateMetadata`). `/` stops being static, which changes TTFB and cost. Its interaction with `cacheComponents` needs a production-build spike.
     - **2b.** A static variant per brand, chosen by host rewrite. Requires restructuring routes; not recommended now.
  3. **Runtime switching.** Not required, and it adds hydration and storage risk. Not recommended.
- **Recommended option:** **option 1, one build per client.** Brand resolution sits behind one server function, so moving to option 2 later only changes rendering mode and metadata generation.
- **Trade-offs:** simplicity and static performance versus building once per client.
- **Shared requirements for any option:**
  - Brand CSS contains only `[data-theme="<id>"]` overrides of `--palette-*`.
  - Missing values fall back to the defaults.
  - Portals inherit the brand from `html`.
  - The brand is passed to client code as props, never through `NEXT_PUBLIC_*`.
  - Favicon and logo come from `metadata.icons` and `public/assets/brands/<id>/`.
  - Contrast is checked per brand (OD-01).
- **Affected tasks:** THEME-003, DOC-004. THEME-001 and THEME-002 are not affected.
- **Blocking impact:** **blocks THEME-003**, and through it DOC-004.
- **Status:** RECOMMENDED. **Owner confirmation:** **not given**. **Final decision:** —. **Date:** —. Palettes and assets: not supplied.

## OD-11 — Duplicate expand controls on deck rows
- **Question:** Should the deck rows keep both expand controls, as in the reference?
- **Context:** UX-001 (MASTER-149). This is reference-derived.
- **Alternatives:**
  - (a) Keep both, documented as reference fidelity.
  - (b) Keep one, which is a visible change.
- **Recommended option:** pending UIUX-001.
- **Trade-offs:** fidelity versus redundancy.
- **Affected tasks:** UIUX-001.
- **Blocking impact:** none.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-12 — Load-by-code coupon behaviour
- **Question:** In mock scope, what should "load by code" do?
- **Context:** DATA-016 and SEC-011. SEC-011 sits in cluster MASTER-001, but REL-001 does not close it.
- **Alternatives:**
  - (a) A visual stub with a "not available" message.
  - (b) Load from local storage by code.
  - (c) Hide the control.
- **Recommended option:** pending UIUX-001.
- **Trade-offs:** realism versus mock complexity.
- **Affected tasks:** UIUX-001.
- **Blocking impact:** none.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

## OD-13 — Bet slip and collapse state across routes
- **Question:** Should the bet slip and the collapse state survive navigation between the home and live routes?
- **Context:** ARCH-012 (MASTER-038). They reset today.
- **Alternatives:**
  - (a) Keep the reset.
  - (b) Persist the state, through a provider placed higher up or through storage.
- **Recommended option:** pending UIUX-001.
- **Trade-offs:** continuity versus touching providers in the shell, which is under active development.
- **Affected tasks:** UIUX-001.
- **Blocking impact:** none.
- **Status:** OPEN. **Evidence brief:** pending (UIUX-001). **Owner confirmation:** none. **Final decision:** —. **Date:** —.

---

## Summary

- **13 decisions:** 12 OPEN, 1 RECOMMENDED (OD-10), 0 APPROVED.
- **Blocking:** OD-10 blocks THEME-003 and DOC-004. OD-07 blocks DOC-003. OD-03 limits TEST-004. None of them blocks PH-01 or PH-02.
