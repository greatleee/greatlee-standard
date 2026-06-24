.DEFAULT_GOAL := help
-include make/*.mk

.PHONY: setup test test-all test-domain test-util test-fake-integration test-real-integration test-fake-e2e test-full-e2e lint format typecheck gen-contract lint-file check-drift contract-validate help

setup: ## Bootstrap worktree-local environment (idempotent)
	./init.sh

# Per-layer test aggregates — gate makefiles (make/be.mk, make/fe.mk) append lanes via "::".
test-domain:: ## L1 domain unit
test-util:: ## L2 util unit
test-fake-integration:: ## L3 fake integration
test-real-integration:: ## L4 real integration (BE-only)
test-fake-e2e:: ## L5 fake e2e (FE-only)
test-full-e2e:: ## L6 full e2e

test: test-domain test-util test-fake-integration test-real-integration test-fake-e2e ## Run fast lanes (L1-L5)
test-all: test test-full-e2e ## Run full suite (L1-L6)

# Aggregate targets — gate makefiles append prerequisites via "::".
lint:: ## Lint everything
format:: ## Format everything
typecheck:: ## Type-check everything
gen-contract:: ## Regenerate code from openapi.json
lint-file:: ## Lint a single edited file (engine: make lint-file FILE=<path>)

# git pathspec targeting generated output only (host-tunable). Quote on every use — :(glob) has shell metachars.
GENERATED_PATHSPEC ?= :(glob)**/_generated/**

check-drift: ## Fail if regenerated codegen drifts from openapi.json (tree-invariant)
	@$(MAKE) gen-contract
	@if [ -n "$$(git status --porcelain -- "$(GENERATED_PATHSPEC)")" ]; then \
	  echo "ERROR: generated code is stale — run 'make gen-contract' and commit"; \
	  git status --porcelain -- "$(GENERATED_PATHSPEC)"; \
	  if [ -n "$$(git diff --name-only HEAD -- "$(GENERATED_PATHSPEC)")" ]; then \
	    git checkout HEAD -- "$(GENERATED_PATHSPEC)"; \
	  fi; \
	  git clean -fdq -- "$(GENERATED_PATHSPEC)"; \
	  exit 1; \
	fi

# contract-validate tuning — host-overridable. Tools are real (spectral via npx, oasdiff via docker).
CONTRACT_FILE     ?= openapi.json
CONTRACT_BASE_REF ?= origin/main
CONTRACT_FETCH    ?= git fetch origin --quiet
SPECTRAL          ?= npx @stoplight/spectral-cli
OASDIFF           ?= docker run --rm -v "$$PWD":/work -w /work tufin/oasdiff

contract-validate: ## Validate openapi.json on change: spectral lint + oasdiff breaking vs $(CONTRACT_BASE_REF)
	@if [ ! -f "$(CONTRACT_FILE)" ]; then \
	  echo "contract-validate: no $(CONTRACT_FILE) — skip"; exit 0; \
	fi; \
	$(CONTRACT_FETCH) || { echo "ERROR: contract-validate: base refresh failed ($(CONTRACT_FETCH))"; exit 1; }; \
	base=.contract-base.json; \
	trap 'rm -f "$$base"' EXIT; \
	if git show "$(CONTRACT_BASE_REF):$(CONTRACT_FILE)" > "$$base" 2>/dev/null; then \
	  has_base=1; \
	elif git rev-parse --verify --quiet "$(CONTRACT_BASE_REF)^{commit}" >/dev/null; then \
	  has_base=0; \
	else \
	  echo "ERROR: contract-validate: base ref '$(CONTRACT_BASE_REF)' unresolved — fetch it or set CONTRACT_BASE_REF"; \
	  exit 1; \
	fi; \
	if [ "$$has_base" = 1 ] && cmp -s "$$base" "$(CONTRACT_FILE)"; then \
	  echo "contract-validate: $(CONTRACT_FILE) unchanged vs $(CONTRACT_BASE_REF) — skip"; exit 0; \
	fi; \
	echo "==> spectral lint $(CONTRACT_FILE)"; \
	$(SPECTRAL) lint "$(CONTRACT_FILE)" || exit 1; \
	if [ "$$has_base" = 1 ]; then \
	  echo "==> oasdiff breaking $(CONTRACT_BASE_REF) -> working"; \
	  $(OASDIFF) breaking --fail-on ERR "$$base" "$(CONTRACT_FILE)" || exit 1; \
	else \
	  echo "contract-validate: new contract (no base) — spectral only"; \
	fi

help: ## List available targets
	@grep -hE '^[a-zA-Z0-9_-]+::?.*?## ' $(MAKEFILE_LIST) | sort | awk 'BEGIN{FS=":+.*?## "}{printf "  %-16s %s\n",$$1,$$2}'
