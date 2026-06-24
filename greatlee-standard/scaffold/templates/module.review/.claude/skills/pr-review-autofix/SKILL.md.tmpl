---
name: pr-review-autofix
description: Use when the user asks to automatically process, fix, and reply to bot review comments (coderabbit, Copilot, etc.) on a GitHub PR — phrased as "리뷰 코멘트 처리해줘", "review comments 자동 처리", "fix the coderabbit comments on PR N", or invoked as /pr-review-autofix <PR>. Fixes code and pushes, not just triage. Designed to be wrapped in /loop for repeated rounds.
---

# PR Review Autofix

Collect unresolved bot review threads on a PR, fix what is valid, rebut
what is not, push to the PR branch, then reply to every thread in Korean
with the fix commit SHA. One invocation = one round; repetition is the
caller's job (`/loop 15m /pr-review-autofix <PR>`).

## Arguments

- `<PR>` (required): PR number. Stop and ask if missing.
- `[bot]` (optional): reviewer bot login. Default: `coderabbit`.

## Lead procedure

1. **Collect.** Fetch the PR's review threads from the bot. Keep only
   unresolved ones — a thread that has replies but is not resolved still
   counts as unresolved. **If zero, report "no threads to process" and
   stop immediately.** (This is the loop's natural termination.)
2. **Checkout.** Ensure the PR's head branch is checked out locally.
   Never work on the default branch.
3. **Partition.** Group threads by file so groups are file-disjoint.
   Two groups must never touch the same file — merge them if they would.
4. **Dispatch.**
   - **2+ groups:** spawn one subagent per group via the **Agent tool**,
     all in a single message so they run concurrently (cap 4). Each
     subagent prompt must include: the full Worker procedure below, its
     assigned threads + file list, and these hard constraints —
     *no writes outside assigned files, no commits, no pushes*.
   - **1 group, or all threads are reply-only (no code change):**
     handle directly without spawning.
5. **Reconcile.** Collect each worker's report (threads handled, files
   changed, rebuttals drafted, anything unresolved). Finish incomplete
   work yourself.
6. **Verify.** Run the project's full test + lint gates. Red → fix
   before proceeding. Never push red.
7. **Commit & push** to the PR head branch. Do NOT create a new PR —
   fixes must land on the branch the threads point at, or the bot
   cannot resolve them.
8. **Reply (after push).** Reply to every processed thread **in
   Korean**, written plainly for a human developer: what was wrong, what
   changed, citing the fix commit SHA. Post rebuttals drafted in step 5
   as-is.

## Worker procedure (steps 3–7 go into each subagent prompt)

1. **Dedup.** If a thread duplicates another thread's point, reply with
   a link to the canonical thread and skip it.
2. **Judge** each comment against the actual code.
   - Valid → fix it.
   - Invalid → draft a rebuttal citing code evidence (lead posts it).
   - Valid but out of this PR's scope → step 5.
3. **Design first** for non-trivial fixes: short design note + task
   list before coding; include the summary in the report. Skip for
   one-liner fixes.
4. **Proactive sweep.** Don't stop at the flagged line. Review all
   aspects related to the comment's subject — the same defect pattern
   elsewhere, adjacent weaknesses the bot would plausibly flag next
   round — and fix them proactively. This shrinks the review loop.
   Constraint: writes stay within your assigned files. Improvements
   you spot in someone else's files → report to lead, do not touch.
5. **No evasion.** Never dismiss a comment as "not my jurisdiction" or
   reply with a bare "this is a follow-up". If it won't be fixed in
   this PR, create a GitHub issue yourself and put the issue number +
   reasoning in the draft reply.
6. **Report** back: per-thread verdict (fixed / rebutted / issue #N /
   duplicate-of), files changed, draft replies.
7. **Never commit, never push, never write outside assigned files.**

## Common mistakes

- **Replying before pushing** — the bot re-reviews the stale remote and
  repeats the same findings. Push first, then reply citing the SHA.
- **Creating a new PR for the fixes** — detaches fixes from the review
  threads; the bot can't resolve them.
- **Fixing only the flagged line** — the bot flags the sibling
  occurrence next round and the loop drags on. Sweep the comment's
  whole subject area proactively (step 4).
- **Letting workers commit** — workers share the lead's worktree;
  concurrent commits mix half-done changes. Lead commits once, at the
  end.
- **Treating a replied-but-unresolved thread as done** — it isn't;
  process it.
