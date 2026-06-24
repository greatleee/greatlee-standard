---
name: changing-the-api-contract
description: >-
  Use when adding or changing anything that crosses the API in this house-standard
  project — a new endpoint, a request/response field, an enum, an error shape, or what
  an endpoint accepts or returns ("expose/return X in the response", "the endpoint
  should take Y"). Also when BE Pydantic models or the generated contract zod/TS types
  must change. Triggers: "API 추가/변경", "엔드포인트 추가", "응답에 필드 추가", "openapi
  수정", "add an endpoint", "expose X in the response", "new field on X", "make
  gen-contract". Use it even when the user only names the generated model or type, or
  frames it as a feature ("expose the user's holdings") — these are generated from
  `openapi.json` (contract-first), so the change starts at the contract. Distinct from
  authoring a behavior spec (that's the spec skill) and from hand-written form/input
  zod validation (not the contract).
---

# Changing the API contract

This project is **contract-first** (A1): `openapi.json` is the single source of truth, and
BE Pydantic models + FE TS types/zod are **generated** from it. So any change that crosses
the API starts at the contract and flows outward — never the reverse. This skill is the
*procedure*; the binding do/don'ts live in `.claude/rules/api-contracts.md` and the
reasoning in `.claude/house-standard.md` (A1, C10) — consult them, don't restate.

## First, resolve the paths (they're host config)
Source and derivative paths are host config, not fixed by the engine. Read
`.claude/house-standard.config.json` → `gates.codegen`:
- `contract` — the contract file (default `openapi.json`).
- `generated` — the codegen output globs (BE models; FE types/zod). These are
  **derivative** and off-limits to hand edits.

## Procedure
1. **Edit the contract first.** Change `openapi.json` (JSON, never YAML) — add/modify the
   path, schema, field, or enum there. Nothing else yet.
2. **Model failures right.** Domain outcomes (rejected, not-found, …) are a **200
   discriminated union** (`{status, reason, …}`), not 4xx/5xx; 5xx is transport-only
   (`api-contracts.md` / C10).
3. **Regenerate.** `make gen-contract` (not the codegen tool directly). Rewrites BE models,
   and FE types + zod if the project has a frontend.
4. **Don't touch derivatives.** Never hand-edit generated output, and never hand-write a
   zod/Pydantic schema that mirrors the API — fix `openapi.json` and regenerate
   (`api-contracts.md`).
5. **Consume at the boundary only.** BE: contract DTO ↔ domain via explicit
   `from_domain`/`to_domain`. FE: import generated types/zod only in `features/<bc>/api`,
   `schema.parse()` there (`.claude/rules/be/`, `.claude/rules/fe/`).
6. **One PR.** Commit the contract and the regenerated output together, or the drift gate
   (`git diff --exit-code`) and contract validation fail.
