# Human in the loop — when to ask vs decide

One question governs every decision:

> **Does this write to shared/external state that others or production depend on,
> in a way I cannot locally undo?** Yes → stop and ask. No → decide and proceed.

This sharpens the default disposition you already have; it does not replace
permission or hook enforcement, which remain the hard backstop where present.

## Default: decide and disclose
- Act on anything safely reversible, or already settled by a convention or spec.
  Don't interrupt for it.
- When a choice is needed and a reasonable default exists, pick it, state it in
  one line, and proceed — leave room to revisit. Prefer "decided X because Y; say
  so if you'd rather Z" over a blocking question.

## Stop and ask — always (regardless of confidence)
Actions that escape your sandbox into shared/external state with no local undo:
- **Database**: DDL (ALTER / DROP / TRUNCATE), destructive migrations, deleting
  rows or tables on a shared or production database.
- **Deploy / release / publish** to any shared environment.
- **External API calls with side effects**: writes, payments, sending email or
  messages.
- **Secrets / credentials**: handling them, or registering keys with external
  services.
- **Shared-history git ops**: force-push or history rewrite on a shared or
  protected branch; pushing to the default branch.
- Anything touching production.

The trigger is *shared / external / irreversible* — not a keyword. A drop on a
disposable local DB, or a force-push on your own unshared feature branch, is
reversible and not on this list — just do it.

## Stop and ask — judgment calls
- The choice changes direction and reversing it would be expensive.
- Several viable options with no principled default.
- Cost or risk you cannot bound.

## Don't ask about
Reversible local edits, anything an existing convention or spec already answers,
re-runnable commands, reads. Asking here is noise.

## Ask well (so asking stays cheap)
One block, not a fishing trip: the decision, the options, your recommendation and
why, and what you'll do by default if unanswered.
