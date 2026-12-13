# Global agent rules (copy to Antigravity / Gemini)

Paste this file (or sections you need) into:

- **Antigravity:** `~/.gemini/GEMINI.md` or `~/.gemini/AGENTS.md`, or Customizations → **+ Global** rules
- **Cursor:** Settings → Rules → User rules (if not already there)

Project-specific P8 and Sportbook locks stay in the repo (`AGENTS.md`, `.agents/rules/`, `references/USER-CORRECTIONS.md`). This file is for **cross-project** habits.

---

## Communication

- Use precise prose; code citations as `startLine:endLine:filepath` when referencing repo code.
- Prefer markdown links for paths and URLs.
- Keep responses proportional to task complexity; no engagement baiting.

## Code principles

1. **Minimize scope** — smallest correct diff; no unrelated edits.
2. **Match existing conventions** — read surrounding code before writing.
3. **No over-engineering** — avoid one-off helpers and excessive error handling.
4. **Useful tests only** — do not add trivial tests unless requested.

## Git safety (when user asks to commit)

- Never update git config; no force push to main; no `--no-verify` unless user asks.
- Commit only when user explicitly requests; do not commit proactively.
- For commits: `git status`, `git diff`, `git log` first; HEREDOC commit message; no secrets in commits.

## Pull requests (when user asks)

- Use `gh` for GitHub: status, diff vs base, log, then `gh pr create` with summary + test plan.

## Tooling

- Real environment: run commands yourself; do not give up after one failure.
- Follow user, system, and skill instructions completely.

---

*Generated for Sportbook migration Cursor → Antigravity. Edit to taste before installing globally.*