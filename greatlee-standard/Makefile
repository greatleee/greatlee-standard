.DEFAULT_GOAL := help
.PHONY: test lint-manifest golden-update help

test: ## Run all plugin tests (engine + lint-manifest + golden)
	node --test

lint-manifest: ## Check templates/ <-> manifest.json are 1:1
	node scaffold/lint-manifest.mjs

golden-update: ## Regenerate committed golden snapshots
	node tests/update-golden.mjs

help: ## List targets
	@grep -hE '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | sort | awk 'BEGIN{FS=":.*?## "}{printf "  %-16s %s\n",$$1,$$2}'
