---
paths: ["backend/**"]
---
# Backend test organization & layers (A7)

- DO put tests in `<bc>/<layer>/tests/test_<subject>.py` — no root `tests/` tree; source + tests
  in one BC subtree (one agent owns a BC whole). Split within a BC by layer only.
- L1 domain: test with concrete values, no mocks.
- L2 util: non-domain leaf helpers — call directly; inject clock/uuid if needed.
- L3 fake integration: test application/operation orchestration with injected in-memory fake ports.
- L4 real integration: wire operation + adapter to a real RDB/cache — verify DB constraints,
  computed columns, concurrency, and transaction boundaries (A13/A14). DO test EVERY command
  (write) operation here; a query needs L4 only if it carries non-trivial SQL.
- Fakes model port behavior, not DB constraints (those → L4). DO test all failure variants;
  add property-based tests for large-input pure functions. DON'T use MSW on the backend
  (HTTP mock) except for an outbound external-API adapter. (Common: testing.md / C12.)

> Reasoning: see `.claude/house-standard.md` (A7, C12).
