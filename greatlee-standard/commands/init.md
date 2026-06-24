---
description: Stamp house-standard guardrails into the current (greenfield) project
---

You are running `/init` for the **house-standard** scaffolder. You gather answers and call a
deterministic engine. You do **not** write any project files yourself — the engine does.

## 1. Locate the engine
Find `scaffold.mjs`. Prefer `${CLAUDE_PLUGIN_ROOT}` if it is set in the shell; otherwise
discover it:

```bash
SCAFFOLD=""
if [ -n "${CLAUDE_PLUGIN_ROOT:-}" ] && [ -f "${CLAUDE_PLUGIN_ROOT}/scaffold/scaffold.mjs" ]; then
  SCAFFOLD="${CLAUDE_PLUGIN_ROOT}/scaffold/scaffold.mjs"
else
  SCAFFOLD="$(find "$HOME/.claude" "$HOME/.config/claude" -type f -path '*-standard/scaffold/scaffold.mjs' 2>/dev/null | head -n1)"
fi
echo "engine: ${SCAFFOLD:-NOT FOUND}"
SETUP="$(dirname "$SCAFFOLD")/setup.mjs"
echo "setup: $([ -f "$SETUP" ] && echo "$SETUP" || echo NOT FOUND)"
```

If the engine or setup is not found, stop and tell the user the plugin install path could not be
resolved.

## 2. Check the target is greenfield
The engine aborts on a non-empty directory (only `.git/` and `README.md` allowed), but check
first so you can warn early:

```bash
ls -A1 | grep -vE '^(\.git|README\.md)$' || echo "EMPTY-OK"
```

If there is other content, stop and explain — `/init` only scaffolds into an empty project.

## 3. Ask the minimum questions
Ask these five (everything else uses house-standard defaults). Accept defaults on empty input:

1. **Project name / slug?** (default: current directory name) — becomes `projectName`; the
   engine derives an import-safe package name automatically.
2. **Backend path?** (default: `backend`) — language is Python (fixed).
3. **Frontend?** (yes/no; if yes, **path?** default `frontend`).
4. **(Only if frontend = yes) Adopt the `frontend_design` module?** (Tailwind + shadcn/ui).
5. **CodeRabbit review bot?** (recommended: yes) — generates `.coderabbit.yaml`.

Note: the database is not asked — Postgres is assumed (A8 `timestamptz`, A11 SQLAlchemy).

## 4. Assemble answers and run the engine
Build a single JSON object and pass the same answers to both calls. Example for a full project:

```bash
ANSWERS='{
  "projectName": "binary-prediction",
  "paths": { "backend": "backend", "frontend": "frontend" },
  "frontend": true,
  "modules": { "frontend_design": true, "review": true }
}'
node "$SCAFFOLD" --target . --answers "$ANSWERS"      # config 외 전부
node "$SETUP"    --target . --from-answers "$ANSWERS" || {
  echo "ERROR: config 생성 실패 — 트리가 불완전합니다. 'node \"$SETUP\" --target . --from-answers ...' 재실행으로 복구하세요." >&2
  exit 1
}
```

Set `frontend` to the boolean answer; include only the modules the user accepted (omit or set
`false`). `standardVersion`는 답 JSON에 넣지 않는다 — config를 쓰는 `setup.mjs`가 `plugin.json`에서
버전을 해석해 박는다(엔진 `scaffold.mjs`는 더 이상 버전을 쓰지 않는다).

## 5. Report
On success the engine and setup print their file lists. Summarize for the user:
- what was created (counts by area: rules, configs, specs, bootstrap, modules chosen),
- that config (`.claude/house-standard.config.json`) is written by setup,
- that the output is now **host-owned** (scaffold-then-own) and free to modify,
- next step: run `make setup` to bootstrap the environment.

If the scaffold step exits non-zero, show its stderr verbatim and stop — do not attempt partial
fixes. If the setup step fails, the file tree is partial (config is missing); show the error and
instruct the user to re-run `node "$SETUP" --target . --from-answers '...'` to recover.
