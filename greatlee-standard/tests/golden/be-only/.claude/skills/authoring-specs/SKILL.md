---
name: authoring-specs
description: >-
  Use when adding or changing a feature spec in this house-standard project — writing a
  Use Case, acceptance criteria, scenarios, user stories, or anything under `docs/spec/`.
  Triggers: "스펙 써줘 / 작성", "UC 추가", "use case 작성", "write a spec for X", "add
  acceptance criteria", "this feature needs a spec". Use it even when the user just
  describes a new user-facing capability without saying "spec" — in this codebase new
  behavior starts as a registered Use Case (spec → plan → execute), so reach for this
  before writing any feature code. Handles the registry, per-UC file, actors, glossary,
  and scenario→E2E IDs so coverage stays in sync.
---

# Authoring specs (Use Cases)

In this project, new user-facing behavior starts as a **registered Use Case** under
`docs/spec/`, not as code (workflow: spec → plan → execute). A spec is the testable
commitment that later gates to E2E. This skill is the *procedure* for writing one so
coverage stays in sync; the binding do/don'ts live in `.claude/rules/spec-system.md`
and the reasoning in `.claude/house-standard.md` (A3, A6) — consult them, don't restate.

## Before you start
- Read `docs/spec/use-cases/_TEMPLATE.md` — the skeleton you copy.
- Read `docs/spec/use-cases/_EXAMPLE.md` — the same form filled in (UC-000), so you can
  see the altitude expected in each section.
- Skim `docs/spec/USE-CASES.md` (the registry) for the next free `UC-NNN` and the
  Bounded Contexts already in use.

Units (full definitions + bans in `spec-system.md` / A6): **Bounded Context** · **Use
Case** `UC-NNN` (= one Gherkin `Feature:`) · **scenario** `UC-NNN-Sn` (= one Gherkin
`Scenario:`, the unit that gates to E2E). Don't call a code unit a "use case".

## Procedure
1. **Place it in a Bounded Context.** Reuse a registry BC, or introduce one deliberately —
   a BC is also an agent write-scope and code/test boundary (A6, A12).
2. **Allocate the file.** Copy `_TEMPLATE.md` to `docs/spec/use-cases/UC-NNN-<slug>.md`
   (next free `NNN`; `<slug>` = short kebab of the title).
3. **Fill front-matter.** `id`, `title` (verb + object), `status: draft`, `bounded_context`
   (= the registry row you add in step 7), `primary_actor` (an `ACTORS.md` id),
   `secondary_actors`, `related_adrs`.
4. **Ensure the actors exist.** Add missing actors to `docs/spec/ACTORS.md`. A **human**
   actor keeps the whole spec user-surface; a **system** actor may carry technical detail.
5. **Write Behavior (narrative — not gated).** Context (goal / trigger / preconditions),
   main scenario, alternative flows, and **Commands & events** named (not typed) — this
   narrative is the input to Bounded-Context extraction.
6. **Write Contract (testable — gated).** Invariants, then Acceptance-criteria Gherkin
   where each `Scenario:` carries its `UC-NNN-Sn` id; cover every outcome (success + each
   named rejection + your alt-flow edges). `Then` steps use ARIA-role selectors, not
   text/CSS. Keep wire detail out — no field names, types, HTTP status, or endpoints;
   meaning labels + named rejection categories only (`spec-system.md` / A3).
7. **Register — 1:1.** Add one row to `docs/spec/USE-CASES.md`; a coverage checker enforces
   registry ↔ per-UC-file 1:1.
8. **Glossary.** Add new canonical terms to `docs/spec/GLOSSARY.md`; obey the anti-glossary (C5).

## After
Write each scenario to be independently E2E-able: every `UC-NNN-Sn` later needs an E2E
whose title contains that id (one-way gate — orphan E2E is fine; `spec-system.md`). Spec
freshness is a model-mediated warning (PostToolUse / pre-push), not a hard block — keeping
registry, files, and scenarios coherent is on you.
