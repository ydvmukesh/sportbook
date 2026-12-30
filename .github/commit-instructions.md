# Commit Message Generation Instructions

Generate commit messages strictly from the actual git diff (`git diff --cached`, or `git diff` if nothing is staged). Never guess, invent, or generalize unrelated changes.

## Format

`<type>(<scope>): <imperative summary>`

- Keep the subject line under 72 characters, lowercase after the colon, no trailing period.
- If multiple distinct changes exist, add a short bulleted body listing only the actual changed areas/files.

## Allowed Types

- `feat`: new UI behavior or feature
- `fix`: bug, layout, hydration, scroll, or visual fix
- `style`: CSS, Tailwind utilities, spacing, opacity, colors, tokens
- `refactor`: structural/component cleanup without behavior change
- `docs`: markdown/rule/documentation updates
- `test`: Playwright or verification script updates
- `chore`: config, dependencies, build/lint tooling

## Project Scopes

Use the most specific matching scope from `src/` or repo areas:
- `hero` (`src/components/promo/hero-carousel.tsx`, `home-hero-block.tsx`, `game-cards-strip.tsx`)
- `dashboard` (`src/components/dashboard/*`)
- `sports-nav` (`src/components/layout/sports-nav/*`)
- `betting-panel` (`src/components/layout/betting-panel/*`, `betting-panel*`)
- `bet-slip` (`src/components/bet-slip/*`)
- `registration` (`src/components/registration/*`)
- `results` (`src/components/results/*`, `src/app/[locale]/(betting)/results/*`)
- `statistic` (`src/components/statistic/*`, `src/app/[locale]/(statistic)/*`)
- `shell` (`src/components/layout/shell/*`, `src/lib/betting-layout-classes.ts`)
- `tokens` (`src/styles/*`, `src/app/globals.css`)
- `data` (`src/data/*`, `src/repositories/*`, `src/services/*`)
- `i18n` (`src/messages/*`, `src/lib/i18n.ts`)
- `docs` (`docs/*`, `AGENTS.md`, `.agents/*`, `PROJECT_AUDIT.md`)

## Grounding Rules

1. Read the actual diff lines before writing the message.
2. Mention only components, behaviors, and fixes present in the diff.
3. If changes span unrelated features, summarize the primary change in the title and list the rest in bullets—or suggest splitting into separate commits.
