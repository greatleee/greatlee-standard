# Make is the single entry point (G4b)

- DO run every task that has a Makefile target via `make <target>`: `test`, `lint`,
  `lint-file`, `format`, `typecheck`, `gen-contract`, `setup`, `dev`.
- DO run each test layer via its target: `test-domain`, `test-util`, `test-fake-integration`,
  `test-real-integration`, `test-fake-e2e`, `test-full-e2e`. `test` runs the fast lanes (L1–L5);
  `test-all` adds full e2e (L6). (Layers: `.claude/rules/testing.md`.)
- NOTE `lint-file` is the engine's per-file lint entry — the house-standard PostToolUse
  hook calls `make lint-file FILE=<path>` after each edit. Its recipe is host-wired.
- DON'T call underlying tools directly (pytest, vitest, playwright, ruff, mypy, pnpm, eslint,
  prettier) when a make target exists — direct calls drift from the Makefile (flags/env/order).
- DO bootstrap the environment with `make setup`. DON'T call `./init.sh` directly.
- One-off commands with no defined target are free.

> Reasoning: see `.claude/house-standard.md` and `overview.md` §4.4.
