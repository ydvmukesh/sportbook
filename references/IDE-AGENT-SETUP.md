# IDE agent setup (Cursor + Antigravity)

Sportbook keeps **portable** agent context in git. Do not rely on IDE chat history or machine-local transcripts.

## Single source of truth

| What | Path |
|------|------|
| Roadmap, stack, npm gates | [`AGENTS.md`](../AGENTS.md) (repo root) |
| UI-first standing policy | [`references/PROJECT-DEVELOPMENT-DIRECTION.md`](PROJECT-DEVELOPMENT-DIRECTION.md) |
| Regression protection alias | [`SPORTBOOK-REGRESSION-PROTECTION.md`](../SPORTBOOK-REGRESSION-PROTECTION.md) |
| User UI locks | [`references/USER-CORRECTIONS.md`](USER-CORRECTIONS.md) |
| P8 prompts | [`references/P8-CHAT-PROMPT.md`](P8-CHAT-PROMPT.md) |
| P8 intake | [`references/user-intake/manifest.json`](user-intake/manifest.json) |

## Antigravity paths (verified)

Official docs: [Rules](https://antigravity.google/docs/rules/), [Skills](https://antigravity.google/docs/skills), [Workflows](https://antigravity.google/docs/ide/workflows/) (legacy; migrating to skills).

| Resource | **Use this path** | Legacy |
|----------|-------------------|--------|
| Workspace rules | **`.agents/rules/*.md`** (flat — no subfolders) | `.agent/rules/` |
| Workspace skills | **`.agents/skills/<name>/SKILL.md`** | `.agent/skills/` |
| Legacy slash workflows | **`.agents/workflows/*.md`** | Prefer skills long-term |
| Optional pointer | `.agents/AGENTS.md` | Also reads root `AGENTS.md` |
| Global rules | `~/.gemini/AGENTS.md` or `~/.gemini/GEMINI.md` | See [`AGENT-GLOBAL-RULES.md`](AGENT-GLOBAL-RULES.md) |

**This repo uses `.agents/` (plural)** — matches Antigravity 1.18+ default. Keep [`.cursor/rules/`](../.cursor/rules/) while using both IDEs; edit rules in **both** or only in `.agents/` + `.cursor/` mirrors.

### Always On rules (Antigravity)

Set `trigger: always_on` in frontmatter (or **Always On** in Customizations UI):

- `visual-refinement.md` — Turn A gate, band lock, scope
- `p8-chat-prompt.md` — `go` / `ACCEPTED` keywords
- `p8-typography-color.md` — diff columns, font/color map
- `user-corrections.md` — token and component locks
- `ui-first-development.md` — mock-data UI policy, no-repeat, regression alias

Skill: **`p8-visual-refinement`** — run for every P8 screenshot task.

### Slash workflows (optional)

| Workflow file | Invoke |
|---------------|--------|
| `.agents/workflows/p8-turn-a.md` | `/p8-turn-a` (name may match filename) |
| `.agents/workflows/p8-implement-go.md` | After user `go` |
| `.agents/workflows/p8-inspected-go.md` | User pasted hex/font + `go` |

Workflows are deprecated upstream; copying content into new skills under `.agents/skills/` is fine when you upgrade Antigravity.

## Cursor paths

| Resource | Path |
|----------|------|
| Rules | `.cursor/rules/*.mdc` (`alwaysApply: true` for P8 and `ui-first-development.mdc`) |
| Plans | User-local `.cursor/plans/` (not required for Antigravity) |

## First open checklist (Antigravity)

1. Open repo root `sportbook` as workspace (rules do not load from subfolders only).
2. Customizations → Rules: confirm workspace rules listed and **Always On** for P8 set.
3. `npm install` && `npm run dev` for CDP measure @ 1920×1080.
4. Run **P8 smoke test** below once.

## P8 smoke test (gate verification)

**Goal:** New screenshot **without** `go` → agent outputs diff table only → **zero** edits under `src/`.

1. Attach any UI crop (or reuse `references/user-intake/*.png`).
2. Send only:

```text
P8 | scope: [pick one band from image]
Desktop 1920×1080. Turn A only — NO code until go.
```

3. **Pass:** Response includes numbered diff table + asset list + ends with *Reply `go`…*; `git status` shows no changes to `src/`.
4. **Fail:** Any `src/` edit before `go` → fix Always On rules in Customizations or frontmatter `trigger: always_on`.

After pass, reply `go` in a follow-up to test Turn B separately.

## Global personal rules

Copy [`references/AGENT-GLOBAL-RULES.md`](AGENT-GLOBAL-RULES.md) into `~/.gemini/GEMINI.md` (or Antigravity global rules UI). Not committed as your live global file unless you choose to.