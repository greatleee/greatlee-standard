---
paths: ["backend/**"]
---
# Backend naming (C1)

- DON'T name persistence adapters `*Repository` or `*Repo` (abbreviations banned).
- DO name read/write adapters `Postgres<Noun>Reader` / `Postgres<Noun>Writer`; combine as
  `<Tech><Noun>Adapter` when read+write must live together.
- DO use only these adapter/port suffixes: `*Reader`, `*Writer`, `*Adapter`, `*Port`.
- DO name lookups by absence semantics: `find_*` returns `X | NotFound`; `get_*` returns `X`
  (raises if absent). DON'T use `Optional`/`None` to express absence.
- (Common bans `*Service`/`*Factory`/`*Aggregate`/`*Entity` also apply — see `naming.md`.)

> Reasoning: see `.claude/house-standard.md` (C1, A10).
