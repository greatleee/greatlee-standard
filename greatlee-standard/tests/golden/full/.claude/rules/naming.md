# Naming — common (C1)

- DON'T name anything `*Service`, `*Factory`, `*Aggregate`, `*Entity` (anywhere; no
  exceptions). Use concrete nouns (`Order`, not `OrderAggregate`).
- DO name domain events as past-tense verbs without an `Event` suffix (`OrderPlaced`).
- DO name failure cases descriptively (`NotFound`, `Rejected`) — no `*Error` suffix.

> Backend-specific naming: `.claude/rules/be/naming.md`. Frontend-specific:
> `.claude/rules/fe/naming.md`. Reasoning: `.claude/house-standard.md` (C1).
