---
id: UC-000
title: Place a prediction order
status: draft            # draft | implemented | retired
bounded_context: Trading   # must match the registry BC column
primary_actor: A-001     # one ACTORS.md ID
secondary_actors: []     # ACTORS.md IDs
related_adrs: []
# related_e2e: scenario -> E2E gate (A3). Path convention is owned by the test-harness
# spec; leave as a comment placeholder until then.
---

# UC-000 — Place a prediction order

> Worked example — illustrative, NOT a registered Use Case. The `_EXAMPLE` filename and the
> `UC-000` id keep it out of the registry's 1:1 coverage check (which only tracks
> `UC-NNN-<slug>.md`). Copy `_TEMPLATE.md` to start a real one. This shows the form filled in:
> narrative under **Behavior**, the gated user scenarios under **Contract**. Domain: an app where
> participants buy/sell on a "Yes"/"No" event outcome, priced in season points. The `A-001` actor
> and `Trading` context are illustrative — a real UC must reference rows that exist in `ACTORS.md`
> / `USE-CASES.md`.

## Context

### Goal
A participant places a buy or sell order on one side ("Yes" or "No") of an event's binary outcome
and immediately learns whether it filled, rested on the book, or was rejected.

### Trigger
The participant taps the "Yes" or "No" action on an open event's detail screen.

### Preconditions
- The participant is signed in.
- The event is open for trading — not closed, season not ended, outside the nightly block window.
- The chosen side has a price reference (resting quotes, last trade, or the neutral default).

## Behavior (narrative — not gated)

### Main scenario (primary success)
1. The participant taps "Yes" (or "No") on the event detail screen; the order ticket opens for
   that side, defaulting to Buy.
2. They set a price and quantity, optionally using a ratio quick-fill that derives quantity from
   their available balance (Buy) or current holdings (Sell).
3. The ticket continuously shows order total and projected gain / realized P&L as price and
   quantity change.
4. They submit; the submit control disables and shows progress until the outcome returns.
5. The order fully matches a counterpart's resting quote; the participant sees a "fully filled"
   confirmation (filled quantity, average fill price, counterpart) and the ticket closes.

### Alternative flows
- **Partial fill** → "partially filled" confirmation (filled amount + remainder now resting); ticket closes.
- **No fill** → "order rested on the book" confirmation; ticket closes.
- **Rejected** → red notice naming the reason category (insufficient balance, insufficient holdings,
  market closed, season ended, night block, invalid input); ticket stays open.
- **Not signed in** → the participant is sent to sign-in; on return the ticket does not reopen
  automatically — they re-tap to restart. (Sign-in gate policy is another Use Case's concern.)
- **Trade-blocked at open** (closed / season-ended / night-block) → ticket opens but submit is
  disabled with a reason notice.
- **Sell with zero holdings on a side** → Sell mode is disabled with a notice; Buy stays available.

### Commands & events
Event-storming notes — input to LLM-based BC extraction. Named, not typed:
- Command: **PlaceOrder** (side, buy/sell, price, quantity) — issued on submit.
- Events: **OrderFullyFilled** · **OrderPartiallyFilled** · **OrderRested** · **OrderRejected**
  (with reason category). Exactly one results per submit. Matching/fill lifecycle is owned by a
  separate Use Case.

## Contract (testable — gated to E2E)

### Invariants
- Values frozen at ticket open (price default, available balance, holdings, quick-fill baseline)
  do not change while the ticket is open even as live quotes update; only the in-ticket quote
  display reflects updates.
- An over-balance (Buy) or over-holdings (Sell) order is blocked before it can be issued — the
  submit control is disabled, not rejected after the fact.
- Re-submitting while an outcome is pending issues at most one order.
- Every submit resolves to exactly one of the four outcomes (fully filled / partially filled /
  rested / rejected).
- A self-only match never surfaces as a distinct outcome — it appears as rested or partially filled.

### Acceptance criteria — user scenarios (`UC-000-Sn`)
```gherkin
Feature: Place a prediction order

  # The four outcomes — exhaustive (Invariant: every submit resolves to exactly one).
  Scenario: UC-000-S1 Buy fully fills
    Given a signed-in participant on an open event
    When they submit a Buy order that a resting quote can fully match
    Then a fully-filled confirmation shows filled quantity, average fill price, and counterpart
    And the order ticket closes

  Scenario: UC-000-S2 Order partially fills
    Given a signed-in participant on an open event
    When they submit an order that a resting quote can match only in part
    Then a partially-filled confirmation shows the filled amount and the resting remainder
    And the order ticket closes

  Scenario: UC-000-S3 Unmatched order rests on the book
    Given a signed-in participant on an open event
    When they submit an order that no resting quote can match
    Then an order-rested confirmation appears and the order ticket closes

  Scenario: UC-000-S4 Rejected order names its reason
    Given a signed-in participant on an open event
    When their submitted order is rejected
    Then a reason-categorized notice appears and the order ticket stays open

  # Guardrails (Invariant: over-limit and trade-blocked submits are blocked before issue).
  Scenario: UC-000-S5 Market-state block disables submit
    Given an event that is closed, season-ended, or in the nightly block window
    When the participant opens the order ticket
    Then the submit control is disabled with a reason notice

  Scenario: UC-000-S6 Insufficient balance or holdings disables submit
    Given a signed-in participant composing an order on an open event
    When the order would exceed their available balance (Buy) or holdings (Sell)
    Then the submit control is disabled before the order can be issued

  Scenario: UC-000-S7 Sell is disabled with zero holdings
    Given a participant on a side where they hold no position
    When they open the order ticket
    Then Sell mode is disabled with a notice and Buy stays available

  # Integrity invariants.
  Scenario: UC-000-S8 Frozen-on-open values ignore live updates
    Given an open order ticket
    When live quotes update while the ticket stays open
    Then the ticket's price default, available balance, and holdings stay as they were at open
    And only the in-ticket quote display reflects the update

  Scenario: UC-000-S9 Re-submit yields a single order
    Given a participant who has submitted an order and is awaiting the outcome
    When they submit again before the outcome returns
    Then exactly one order exists — one confirmation, and the order appears once

  Scenario: UC-000-S10 Self-only match rests or partially fills, with no skip notice
    Given a participant whose order could only match their own resting quote
    When they submit
    Then the outcome is rested or partially filled, with no distinct self-match notice
```
> Each `Scenario:` here is one **user scenario**, carrying ID `UC-000-Sn`; each must have an E2E
> test whose title contains that ID (A3 scenario -> E2E one-way gate). Use ARIA-role selectors —
> "the order ticket (dialog)", "the submit button (button)" — never text/CSS. No field names,
> types, HTTP status, or endpoints — meaning labels and named rejection categories only.

## Boundaries

### Out of scope
- Matching / fill lifecycle and resting-quantity exposure on the book and in the profile.
- Quote polling cadence and live-update mechanics.
- Reason-code ↔ copy / localization mapping.
- Sign-in gate policy and the external sign-in screen.
- Order cancellation.

### Open questions
- Should price be hard-clamped to the valid range on input, or rejected on submit? (design-time)
- How to show counterpart when one order fills against many counterparts at once.
