.PHONY: be-test-domain be-test-util be-test-fake-integration be-test-real-integration be-test-full-e2e be-lint be-format be-typecheck be-importlint be-lint-file gen-be

test-domain:: be-test-domain
test-util:: be-test-util
test-fake-integration:: be-test-fake-integration
test-real-integration:: be-test-real-integration
test-full-e2e:: be-test-full-e2e
lint:: be-lint
format:: be-format
typecheck:: be-typecheck
gen-contract:: gen-be
lint-file:: be-lint-file

be-test-domain: ## L1 backend domain unit
	@echo "TODO: wire backend L1 domain tests (host-specific, see testing.md)"

be-test-util: ## L2 backend util unit
	@echo "TODO: wire backend L2 util tests (host-specific, see testing.md)"

be-test-fake-integration: ## L3 backend fake integration
	@echo "TODO: wire backend L3 fake integration tests (host-specific, see testing.md)"

be-test-real-integration: ## L4 backend real integration (real RDB/cache)
	@echo "TODO: wire backend L4 real integration tests (host-specific, see testing.md)"

be-test-full-e2e: ## L6 backend participation in full e2e
	@echo "TODO: wire backend L6 full-e2e participation (host-specific, see testing.md)"

be-lint: be-importlint ## Lint backend (ruff + import-linter)
	cd backend && .venv/bin/ruff check .

be-format: ## Format backend
	cd backend && .venv/bin/ruff format .

be-typecheck: ## Type-check backend
	cd backend && .venv/bin/mypy .

be-importlint: ## import-linter (no-op until a BC contract is uncommented)
	@cd backend && if grep -qE '^\[importlinter:contract' .importlinter; then \
		.venv/bin/lint-imports; \
	else \
		echo "import-linter: no contracts yet (add one per BC in .importlinter)"; \
	fi

be-lint-file: ## Lint one backend file (no-op unless FILE is under backend/)
	@case "$(FILE)" in \
	  backend/*) echo "TODO: wire backend per-file lint for $(FILE) (host-specific, see make-only.md)";; \
	  *) : ;; \
	esac

gen-be: ## Regenerate backend Pydantic models from ../openapi.json into backend/**/_generated/
	@echo "TODO: wire contract codegen (host-specific tool, output to _generated/, see api-contracts.md)"
