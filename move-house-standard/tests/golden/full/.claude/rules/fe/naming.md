---
paths: ["frontend/**"]
---
# Frontend naming (C1, C9)

- DON'T name domain or UI view types `*Response` / `*Request` / `*Dto` — those suffixes are
  codegen-contract-only (enforced by eslint `no-restricted-syntax`).
- DON'T use `*Service` / `*Factory` / `*Aggregate` / `*Entity` (common C1).
- DO name files: `*.tsx` (components) PascalCase, everything else camelCase (check-file).
  There is no separate `ui/` directory.

> Reasoning: see `.claude/house-standard.md` (C1, C9, A16).
