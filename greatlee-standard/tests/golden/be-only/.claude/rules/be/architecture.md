---
paths: ["backend/**"]
---
# Backend architecture (A9–A14)

> **Baseline paradigm:** Clean Architecture × DDD (strategic) × Functional Core / Imperative Shell.
> The rules below are where the house-standard **diverges from or sharpens** the textbook, and
> they **override it on conflict** (e.g. no `*Repository`, no in-memory event dispatcher, aggregate
> discipline without distributed-messaging infra). For cases these rules don't cover, reason from
> the named paradigms.

## Layers & structure (A9)
- DO split top-level by Bounded Context: `<bc>/`. One BC = one agent write scope.
- DO layer each BC one-way: `api -> application -> {ports, adapters} -> domain`.
- DO name the orchestration layer `application/` (not `use_cases/`).
- DO make `ports/` a folder with one file per port (`<noun>_reader.py`). DON'T use a single `ports.py`.
- DO put tests in `<bc>/<layer>/tests/`. DON'T force empty layers (a pass-through BC may have empty `domain/`).
- DO put cross-BC query operations (orchestrators) in a top-level `<cross-bc>/`; keep `shared/` truly generic.

## Boundaries & adapters (A11)
- DO confine ORM to adapters; domain/application/api never import or see ORM or `sqlalchemy`.
- DO convert ORM row <-> domain type at the adapter boundary; public adapter methods return domain types only.
- DON'T have adapters inherit Port classes — satisfy Protocols structurally; adapters don't import `ports`.
- DO verify port conformance by type assignment at the composition root. DON'T use `cast()`.
- DO map contract Pydantic <-> domain via explicit `from_domain`/`to_domain`. DON'T put domain invariants in DTO validators.
- DON'T use `from __future__ import annotations` anywhere in the backend.

## Cross-boundary calls (A12)
- DO separate BCs from day-1. DON'T call operation -> operation; extract shared logic to a
  domain pure function, or compose a new higher operation.
- DO compose domain <-> domain within a BC by passing data between pure functions (application
  reads both ports). DON'T import sideways between domain modules.
- DO read BC <-> BC via a port (ACL adapter) or a top-level query operation composing both BCs' ports.
- DO let each BC commit its own transaction on BC <-> BC commands (no cross-BC atomicity);
  design mid-failure handling explicitly at the call site.
- DON'T use an in-memory domain-event dispatcher. Propagate facts via explicit post-commit
  port calls; escalate to a reconcile sweep, then outbox, only when loss-intolerance +
  real-time actually appears.

## Transactions & effects (A13)
- DO return domain events AND commands as values (commands-as-data, no CRUD exception); the
  operation executes effects via `match`.
- DO keep 1 command operation = 1 UoW = 1 aggregate write; reads unrestricted; queries write nothing.
- DO allow cross-aggregate writes only via `uow.cross_aggregate(reason="ADR-NNNN")` citing a real ADR.
- DON'T write across BCs in one transaction (forbidden). DON'T access `uow.session` (raw session) directly.

## Async infra (A14)
- DON'T stand up event infra (outbox/relay/inbox/DLQ) until a loss-intolerant + real-time flow appears.
- DON'T use in-process schedulers (APScheduler, Celery Beat, in-app leader election);
  time-driven work = an external scheduler triggers a one-shot.
- DO make idempotency a status-guard conditional write (`UPDATE ... WHERE status = expected`).
  DON'T add advisory-lock / idempotency-key tables / dedup decorators for that purpose.

> Reasoning: see `.claude/house-standard.md` (A9–A14).
