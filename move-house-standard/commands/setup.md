---
description: 하우스 스탠다드 호스트 config의 런타임 스위치를 편집한다
---

You are running `/setup` for the **house-standard** scaffolder. You edit only the
**runtime switches** of an existing project's `.claude/house-standard.config.json`.
You do **not** write the file yourself — the deterministic `setup.mjs` helper does.

## 1. Locate the helper
Find `setup.mjs` (same install dir as `scaffold.mjs`). Prefer `${CLAUDE_PLUGIN_ROOT}`:

```bash
SETUP=""
if [ -n "${CLAUDE_PLUGIN_ROOT:-}" ] && [ -f "${CLAUDE_PLUGIN_ROOT}/scaffold/setup.mjs" ]; then
  SETUP="${CLAUDE_PLUGIN_ROOT}/scaffold/setup.mjs"
else
  SETUP="$(find "$HOME/.claude" "$HOME/.config/claude" -type f -path '*house-standard/scaffold/setup.mjs' 2>/dev/null | head -n1)"
fi
echo "setup: ${SETUP:-NOT FOUND}"
```

If not found, stop and tell the user the plugin install path could not be resolved.

## 2. Require an initialized project
```bash
test -f .claude/house-standard.config.json || echo "NO-CONFIG"
```
If missing, stop: this is not a house-standard project — run `/init` first.

## 3. Show current switches
Read `.claude/house-standard.config.json` and show the user the current values of the
editable runtime switches:
- `gates.lint`
- `gates.specFreshness`
- `gates.codegen.contract`
- `gates.codegen.regenerate`
- `gates.codegen.generated`

## 4. Ask what to change
Ask which switches to change. **Refuse out-of-scope requests** — changing
`paths`, `projectName`, `frontend`, or `modules` rewrites generated files and is NOT
`/setup`'s job; tell the user that needs `/upgrade` (or manual editing) and do not
attempt it here.

## 5. Apply via the helper
Build a `--patch` JSON containing **only** the switches being changed and run:

```bash
node "$SETUP" --target . --patch '{ "gates": { "lint": false } }'
```

If the helper exits non-zero, show its stderr verbatim and stop — do not hand-edit
the config.

## 6. Report
Show the diff and what changed:

```bash
git --no-pager diff -- .claude/house-standard.config.json
```

Note in one line that toggling a gate changes edit-time · commit · CI behavior.
