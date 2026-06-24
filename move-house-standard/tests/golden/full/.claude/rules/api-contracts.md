# API contracts — schema-first (A1)

- DO author `openapi.json` first; it is the single contract SoT.
- DO keep the contract in JSON. DON'T use YAML for the contract.
- DO generate BE Pydantic models and FE TS types + zod from the contract (codegen).
- DON'T hand-edit any codegen output — it is derivative.
- DON'T hand-write zod/Pydantic schemas that mirror the API shape (codegen is SoT).
- DO run `make gen-contract` after editing `openapi.json`, in the same PR.
- DO represent domain failures as a 200 response union in the contract; transport failures
  are 5xx (see naming.md / testing.md and `.claude/house-standard.md#a1`).
- DO keep drift gates direction-neutral; source/derivative paths are host config, not engine.

> Reasoning and trade-offs: see `.claude/house-standard.md` (A1).
