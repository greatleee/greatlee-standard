---
paths: ["frontend/**"]
---
# Frontend domain purity (A16, C2)

- DO keep domain zod-free, pure, and synchronous TS (types, branded types, invariant
  functions, outcome unions).
- DON'T import zod in domain (type-only imports included) — enforced by eslint `no-restricted-imports`.
- DON'T call `Date.now()` / `Math.random()`, fetch, use React, or do any I/O in domain.
- DO receive clock/uuid/random from shell injection; domain takes already-resolved values.
- DON'T derive domain types from the contract via `z.infer`; declare them directly (dual-schema).

> Reasoning: see `.claude/house-standard.md` (A16, C2).
