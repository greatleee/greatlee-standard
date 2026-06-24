---
paths: ["frontend/**"]
---
# Frontend architecture (A15–A17)

> **Baseline paradigm:** bulletproof-react (feature-sliced) × Functional Core / Imperative Shell.
> The rules below are where the house-standard **diverges from or sharpens** the textbook, and
> they **override it on conflict** (e.g. bulletproof-react over FSD; URL as view-state SoT; no RTL
> component tests). For cases these rules don't cover, reason from the named paradigms.

## Structure (A15)
- DO use bulletproof-react feature-slicing. Dependency flow: `shared -> features -> app`.
- DO make `features/<bc>/` one BC (api/domain/hooks/stores/types/components/utils as needed);
  feature name = BC name.
- DO compose pages in `app/routes/<page>/` (cross-BC orchestration) — composition only, zero BC logic.
- DON'T import across features; compose features only in `app/routes` (pages).
- DO expose each feature via `features/<bc>/index.ts`; DON'T deep-import feature internals.
- DO put page-only cross-BC widgets in `app/routes/<page>/`; promote to feature (BC-owned) or
  shared (generic) only on 2nd reuse. DON'T pre-extract.

## Domain validation (A16)
- DO parse at boundaries with generated contract zod only (`schema.parse()` in `features/<bc>/api`);
  also parse form input, URL params, localStorage at the boundary.
- DO keep domain zod-free pure TS; declare domain types directly. DON'T derive them via `z.infer`
  from the contract (dual-schema).
- DO model invariant values as branded type + smart constructor returning Result; `as` only
  inside parser/constructor modules.
- DO put business invariants in domain pure functions returning outcome unions; DON'T put them
  in zod `.refine()`.
- DO keep FE domain functions synchronous; no `Promise`/`async` in domain.
- DO import generated contract types/zod only in `features/<bc>/api`; ui/hooks/domain see
  domain types only.
- DO use a single `Unauthenticated` class (shared auth domain): 401 thrown by the http adapter,
  caught by ui.
- DO define schemas once at module top.
- FC/IS: core in `features/<bc>/domain/` (no I/O/React/fetch/`Date.now()`/`Math.random()`);
  shell in api/hooks/stores/components/app injects clock/uuid. DON'T manufacture core in glue —
  a pass-through feature may have no `domain/`.

## State, data & paths (A17)
- DO keep server state in React Query (don't copy to a store).
- DO make shared/navigable view state (selection, filters, time window) live in URL search
  params as SoT — even a single value; DON'T use `useState`/store for it. Volatile UI state ->
  `useState`/Context. Real global client state -> Zustand, on demand only.
- DO call `useQuery`/`useMutation` only in named hooks under `features/<bc>/{api,hooks}`;
  DON'T call them in components.
- DO declare query keys as constants in one module shared by reads & invalidations; DON'T
  inline array keys.
- DO build internal paths via `shared/lib/paths.ts` (pure builder); no URL string literals in
  ui; external URLs via paths + `rel="noopener"`. Navigation is not a domain command — the
  call site decides `navigate()`.
- DO use the router (TanStack Router) from day-1; add store/forms (RHF)/optimistic updates on demand.

> Reasoning: see `.claude/house-standard.md` (A15–A17).
