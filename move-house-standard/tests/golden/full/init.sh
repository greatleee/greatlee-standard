#!/usr/bin/env bash
# Worktree-local, idempotent environment bootstrap. Invoked by `make setup`.
# Do not call directly — go through `make setup` (single entry point).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ -d "$ROOT/backend" ]; then
  echo "==> backend: creating worktree-local venv"
  python3 -m venv "$ROOT/backend/.venv"
  "$ROOT/backend/.venv/bin/python" -m pip install --upgrade pip
  if [ -f "$ROOT/backend/pyproject.toml" ]; then
    "$ROOT/backend/.venv/bin/pip" install -e "$ROOT/backend[dev]" || \
      "$ROOT/backend/.venv/bin/pip" install -e "$ROOT/backend"
  fi
fi

if [ -d "$ROOT/frontend" ]; then
  echo "==> frontend: installing node deps (pnpm)"
  ( cd "$ROOT/frontend" && corepack enable && pnpm install )
fi

# Activate house-standard git hooks LAST — only after a successful bootstrap,
# so hooks never fire before the toolchain is installed (idempotent; only inside a git work tree).
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git config core.hooksPath .githooks
fi

echo "==> setup complete"
