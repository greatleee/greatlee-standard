# Spec system — registry + per-Use-Case files (A3, A6)

- DO keep `docs/spec/USE-CASES.md` 1:1 with `use-cases/UC-NNN-<slug>.md`.
- DO declare `bounded_context` in each UC front-matter and match the registry BC column.
- DO use the unit vocabulary exactly: **Bounded Context**, **Use Case** (`UC-NNN`),
  **scenario** (`UC-NNN-Sn`), **operation** (code). DON'T call code units "use case".
- DO give every scenario an ID `UC-NNN-Sn`; every user scenario MUST have an E2E test whose
  title contains that ID (one-way gate; orphan E2E is allowed).
- DON'T put wire detail in specs — no field names, types, enum literals, HTTP status,
  endpoints, header/cookie lifetimes. Use natural-language meaning labels + named rejection
  categories.
- DO write user-surface-only specs when the actor is human; include technical detail only
  when the actor is another system.

> Reasoning: see `.claude/house-standard.md` (A3, A6).
