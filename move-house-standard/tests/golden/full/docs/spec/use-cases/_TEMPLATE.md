---
id: UC-XXX
title: <verb + object, action-oriented>
status: draft            # draft | implemented | retired
bounded_context: <tentative>   # must match the registry BC column
primary_actor: A-XXX     # one ACTORS.md ID
secondary_actors: []     # ACTORS.md IDs
related_adrs: []
# related_e2e: scenario -> E2E gate (A3). Path convention is owned by the test-harness
# spec; leave as a comment placeholder until then.
---

# UC-XXX — <title>

> Two altitudes. **Behavior** sections narrate the flow — for understanding and event-storming,
> not gated by anything. **Contract** sections are the testable commitment. The "user scenarios"
> that gate to E2E are the `Scenario:` blocks under Acceptance criteria; the narrative above is
> their source, not a duplicate.

## Context

### Goal
<the user capability this delivers>

### Trigger
<what starts it>

### Preconditions
- <state that must hold before>

## Behavior (narrative — not gated)

### Main scenario (primary success)
1. <step, user-surface language — no wire detail>

### Alternative flows
- <branches / exceptions, each leading to a named outcome>

### Commands & events
<event-storming notes; input to LLM-based BC extraction. Commands the user issues and
domain events that result — named, not typed.>

## Contract (testable — gated to E2E)

### Invariants
- <rules that must always hold>

### Acceptance criteria — user scenarios (`UC-XXX-Sn`)
```gherkin
Feature: <this Use Case>

  Scenario: UC-XXX-S1 <primary success>
    Given <context>
    When <action>
    Then <observable outcome>
```
> Each `Scenario:` here is one **user scenario**, carrying ID `UC-XXX-Sn`. Each must have an E2E
> test whose title contains that ID (A3 scenario -> E2E one-way gate). Use ARIA-role selectors,
> never text/CSS. Do not write field names, types, HTTP status, or endpoints here — use meaning
> labels and named rejection categories.

## Boundaries

### Out of scope
- <explicitly excluded>

### Open questions
- <unknowns>
