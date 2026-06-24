# binary-prediction — Agent Orientation

This project follows the **house-standard**. Guardrails are enforced by `.claude/rules/`
(auto-loaded; path-scoped rules load only when you touch matching files) plus the linter
configs and Makefile.

## Where things live
- **Rules (do/don't):** `.claude/rules/`. Common rules always load. `.claude/rules/be/**`
  load only when editing `backend/**`; `.claude/rules/fe/**` load only when editing `frontend/**`.
- **Rationale / reference (the *why*):** `.claude/house-standard.md`. Consult when a rule's
  reasoning matters. Not auto-loaded — read it on demand.
- **Specs:** `docs/spec/` (USE-CASES registry, ACTORS, GLOSSARY, per-UC files under `use-cases/`).
- **Decisions:** `docs/adr/` (supersede-only). **Charter:** `docs/charter.md`.

## How to run things
- `make` is the single entry point. Use `make <target>`: `setup`, `test`, `lint`,
  `format`, `typecheck`, `gen-contract`.
- Bootstrap the environment with `make setup` (it runs `./init.sh`). Don't call `init.sh`
  or underlying tools (pytest/ruff/mypy/pnpm/eslint/prettier) directly when a target exists.
