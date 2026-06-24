---
paths: ["frontend/**"]
---
# Frontend test organization & layers (A7, C12)

- DO put tests in `src/features/<bc>/<segment>/tests/*.test.ts` — no root tree; group per segment.
- L1 domain: pure functions, concrete values. L2 util: `paths` / query-key / formatter leaf
  functions — call directly.
- L3 fake integration: application/operation logic with injected in-memory fakes; adapter
  (`features/<bc>/api`) with MSW.
- DON'T write React-Testing-Library component unit tests — fully banned. If there is logic to
  test, extract it to domain (FC). Verify composition + UI edge cases via L5 fake e2e / L6 full
  e2e with ARIA-role selectors (text/CSS matching banned).
- DO use MSW only at L3 (adapter) and L5 (fake e2e); DON'T use MSW for application logic — inject fakes.
- DO author the scenario suite ONCE and run it on both fake e2e (MSW) and full e2e (real BE) by
  swapping the backend; fake e2e additionally carries BE-independent UI-edge + forced
  transport-failure cases.
- DO bind test doubles to the contract: parse MSW fixtures with contract zod; declare type fakes
  with `satisfies components["schemas"][...]` so tsc breaks on contract change.
- DO test all failure variants. (Common: testing.md / C12.)

> Reasoning: see `.claude/house-standard.md` (A3, A7, C12).
