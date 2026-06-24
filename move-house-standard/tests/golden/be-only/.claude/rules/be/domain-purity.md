---
paths: ["backend/**"]
---
# Backend domain purity (A10, C2, C3)

- DO build domain from `@dataclass(frozen=True)` + pure functions + sum types.
- DON'T use validation libraries (Pydantic) or error monads (`returns.Result`, `Either`) in domain.
- DON'T do I/O, async, framework imports, or call `datetime.now()` / `uuid4()` / `random` in domain.
- DO return domain failures as sum-type values. DON'T raise in domain.
- DON'T use `Optional`/`None` for absence — use a named `NotFound` sum-case, or raise for an
  invariant that must hold.
- DO inject clock/uuid/random as Protocols (`ClockPort`, `UUIDPort`, `RandomPort`); tests use
  `FixedClock`. Type imports are fine; only the `.now()` call is banned.
- DON'T add inline `noqa` / `type: ignore` in domain. Every ignore carries an error code
  (`ignore-without-code`). Fix violations instead of suppressing.
- DON'T import private names across module boundaries (`from x import _name`; PLC2701) in
  production code.

> Reasoning: see `.claude/house-standard.md` (A10, C2, C3).
