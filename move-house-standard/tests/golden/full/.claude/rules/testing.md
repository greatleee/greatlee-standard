# Test layers (A7) & integrity doctrine (C12)

## Layers (A7) — split by how much real infra is stood up; fake↔real repeats at integration & e2e

| # | layer | BE | FE | real infra | make target |
|---|---|---|---|---|---|
| 1 | domain unit | pure fns, concrete values (no mock) | pure fns, concrete values | ✗ | `make test-domain` |
| 2 | util unit | non-domain leaf (inject deps if needed) | paths / query-key / formatters | ✗ | `make test-util` |
| 3 | fake integration | application/operation via fake ports | application via fake + adapter via MSW | ✗ | `make test-fake-integration` |
| 4 | real integration | operation+adapter on real RDB/cache (concurrency, tx, constraints) | — (BE-only) | ✓ | `make test-real-integration` |
| 5 | fake e2e | — | full app + MSW | browser ✓, BE fake | `make test-fake-e2e` |
| 6 | full e2e | (BE participates) | full app + real BE, host-isolated | ✓ | `make test-full-e2e` |

- DO test every command (write) operation at layer 4; queries at layer 3 (layer 4 only if non-trivial SQL).
- real integration (layer 4) is BE-only — FE's real dependency is the real BE = layer 6.
- DON'T use MSW where injected fakes belong (application logic); MSW = layer 3 (adapter) + layer 5 (fake e2e).
- fake e2e (5) & full e2e (6) share ONE scenario suite (authored once, backend swapped MSW<->real);
  fake e2e is a superset (adds BE-independent UI-edge + forced transport-failure cases).
- DO make full e2e run-scoped / host-isolated (ephemeral ports, per-run compose project/network/volume/DB)
  so concurrent runs on one host don't collide.
- DO run every layer via its make target; `make test` runs the fast lanes (L1–L5), `make test-all`
  adds L6. DON'T call pytest / vitest / playwright directly (see make-only.md / G4b).

## Integrity doctrine (C12)

- Litmus: if replacing a function body with `pass` / `return None` keeps a test green, it is
  not a test — fix it.
- DON'T write any of the 7 invalid-test shapes: tautology, implementation mirroring,
  snapshot-only, asserting only mock calls, no-crash-only, mocking the SUT, AC-uncovered.
- DON'T weaken, skip, or delete a failing test to make it pass — a failing test means a
  production bug; fix the production code.
- DO test every failure variant (`Rejected`, `NotFound`, ...) explicitly.
- DO add property-based tests (Hypothesis / fast-check) for pure functions with large input spaces.
- DO let real DB constraints (CHECK, computed columns, unique, FK), concurrency, and tx
  boundaries be verified at layer 4 (real integration). Fakes model port *behavior*
  (return shapes, `NotFound`, ordering), NOT schema constraints — no naive dict stores.
- DO bind test doubles to the contract so typing breaks on contract change.
- Test-integrity violations are hard blockers, same tier as correctness and security.

> Reasoning: see `.claude/house-standard.md` (A7, C12, A3).
