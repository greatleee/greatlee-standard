# AGENTS.md — Code review bot guide

> Guide for the **review bot only**. Not agent execution rules (those are in
> `.claude/rules/`). If you are not the review bot, ignore this file.

## Reference docs for review
Consult these while reviewing — they hold the project's do/don't conventions and the reasoning behind them:
- `.claude/rules/*.md` — common (apply to every file).
- `.claude/rules/be/*.md` — backend (each declares its `paths:` scope).
- `.claude/rules/fe/*.md` — frontend (each declares its `paths:` scope).
- `.claude/house-standard.md` — rationale and anchors.
Cite the specific file + section in each finding.

## Review priority
correctness, test-integrity (hard blockers) > security > spec-conformance > maintainability > style.

## What to flag
- DO cite each finding by `path` + section + `file:line` + a minimal fix. Link rule text;
  DON'T paraphrase it.
- DO order findings: blockers -> questions -> nits.
- Test-integrity violations (see `.claude/rules/testing.md`, C12) are **hard blockers**.

## What NOT to flag
- DON'T raise style that a linter already catches (ruff/prettier/eslint/mypy).
- DON'T ever propose suppressions (`eslint-disable`, `# noqa`, `type: ignore`).
- DON'T request refactors unrelated to this PR's purpose.
- DON'T raise hypothetical future requirements.
- DON'T request docstrings/comments when identifiers are already clear.
