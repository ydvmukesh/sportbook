# Commit Message Rule

When the user asks for a commit message (e.g. "commit message do", "generate commit", "commit banao"):

1. Run `git diff --cached --stat` and `git diff --cached` first. If nothing is staged, inspect `git status --short` and `git diff`.
2. Follow `.github/commit-instructions.md` strictly.
3. Base the commit title and bullet points **only** on the actual diff—never invent or pull in unrelated work.
4. Provide a ready-to-copy single-line or title+body commit message.
