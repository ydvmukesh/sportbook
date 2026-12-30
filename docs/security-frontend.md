# Sportbook — frontend security checklist (Phase 8)

Read-only pass aligned with [Bulletproof React — security](https://github.com/alan2207/bulletproof-react/blob/master/docs/security.md). **Mock UI clone** — no real auth, payments, or PII processing.

**Not the same as roadmap P8:** [AGENTS.md](../AGENTS.md) **P8** = user screenshot visual match; this doc = **Phase 8sec** architecture audit.

**Last run:** 2026-12-22.

---

## Summary

| Result | Count |
|--------|-------|
| **PASS** | 12 |
| **WATCH** (non-critical, document) | 2 |
| **FAIL / CRITICAL** | 0 |

No CRITICAL fixes applied (none found). Owner approval required before any security-hardening that changes UX (CSP headers, etc.).

---

## Checklist

| # | Control | Result | Evidence |
|---|---------|--------|----------|
| 1 | No `dangerouslySetInnerHTML` / `innerHTML` / `eval` in `src/` | **PASS** | ripgrep `src` — no matches |
| 2 | No committed secrets (`.env`, API keys) | **PASS** | No `.env*` in repo; grep for key patterns in app code — none |
| 3 | No client `fetch` / HTTP client to third parties | **PASS** | No `fetch(` / Axios in `src/` (mock phase) |
| 4 | Server actions boundary | **PASS** | Single action [`favorite-matches.actions.ts`](../src/actions/favorite-matches.actions.ts) — locale + typed `ResourceState` only; calls service |
| 5 | Live route `matchId` gate | **PASS** | [`proxy.ts`](../src/proxy.ts) — locale whitelist + id allowlist from menu JSON; unknown → rewrite (no shell leak) |
| 6 | Registration / phone fields | **PASS** | Mock only — [`mock-registration-action.ts`](../src/lib/mock-registration-action.ts) no network; phone stays client `useState` |
| 7 | `localStorage` usage | **PASS** | Keys: coupon, promo dismiss, markets drawer UI — no credentials; [`safe-storage.ts`](../src/lib/safe-storage.ts) catches `SecurityError` |
| 8 | External links `target="_blank"` | **PASS** | [`sbButtonLinkRel`](../src/components/ui/sb-button.tsx) adds `noopener noreferrer` |
| 9 | Mock download links | **PASS** | [`betting-panel-mobile-app.json`](../src/data/en/betting-panel-mobile-app.json) — relative `/download/*`; clicks `preventDefault` in widget |
| 10 | i18n / user-generated HTML | **PASS** | Copy via `t()` from JSON messages; React text nodes — no raw HTML from users |
| 11 | Next security headers (CSP, HSTS) | **N/A** | Not configured in [`next.config.ts`](../next.config.ts) — **SAFE_TO_DEFER** until production host policy |
| 12 | Auth / sessions / CSRF | **N/A** | Out of scope — `API_CONTRACT_REQUIRED` |
| 13 | Markets drawer `useState(readPersistedDrawerState)` | **WATCH** | [`event-markets-drawer.tsx`](../src/components/dashboard/event-markets-drawer.tsx) — UI prefs from storage on init; possible hydration drift (not PII). Align with NEXT-002 pattern if it causes issues |
| 14 | Menu JSON duplicated at edge | **WATCH** | `proxy.ts` imports `@/data` directly — documented in [`api-layer.md`](api-layer.md); keep ids in sync with repository |

---

## Regression

Preserve scroll, hydration, and storage patterns per [`SPORTBOOK-REGRESSION-PROTECTION.md`](../SPORTBOOK-REGRESSION-PROTECTION.md) when touching proxy, storage, or forms.

---

## Optional follow-ups (owner approval)

| Item | Classification |
|------|----------------|
| CSP / security headers on deploy | `OWNER_DECISION_REQUIRED` |
| `event-markets-drawer` → `useSyncExternalStore` for prefs | `SAFE_TO_DEFER` |
| ESLint rule ban `dangerouslySetInnerHTML` | `SAFE_TO_DEFER` |
| Dependabot / `npm audit` in CI | `SAFE_TO_DEFER` |

---

## Validation

Re-run this checklist when adding: server actions, external scripts, user HTML, auth, or new storage keys.