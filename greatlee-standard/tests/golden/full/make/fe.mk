.PHONY: fe-test-domain fe-test-util fe-test-fake-integration fe-test-fake-e2e fe-test-full-e2e fe-lint fe-format fe-typecheck fe-lint-file gen-fe

test-domain:: fe-test-domain
test-util:: fe-test-util
test-fake-integration:: fe-test-fake-integration
test-fake-e2e:: fe-test-fake-e2e
test-full-e2e:: fe-test-full-e2e
lint:: fe-lint
format:: fe-format
typecheck:: fe-typecheck
gen-contract:: gen-fe
lint-file:: fe-lint-file

fe-test-domain: ## L1 frontend domain unit
	@echo "TODO: wire frontend L1 domain tests (host-specific, see testing.md)"

fe-test-util: ## L2 frontend util unit
	@echo "TODO: wire frontend L2 util tests (host-specific, see testing.md)"

fe-test-fake-integration: ## L3 frontend fake integration
	@echo "TODO: wire frontend L3 fake integration tests (host-specific, see testing.md)"

fe-test-fake-e2e: ## L5 frontend fake e2e (full app + MSW)
	@echo "TODO: wire frontend L5 fake-e2e tests (host-specific, see testing.md)"

fe-test-full-e2e: ## L6 frontend full e2e (real BE, host-isolated)
	@echo "TODO: wire frontend L6 full-e2e tests (host-specific, see testing.md)"

fe-lint: ## Lint frontend
	cd frontend && pnpm lint

fe-format: ## Format frontend
	cd frontend && pnpm format

fe-typecheck: ## Type-check frontend
	cd frontend && pnpm typecheck

fe-lint-file: ## Lint one frontend file (no-op unless FILE is under frontend/)
	@case "$(FILE)" in \
	  frontend/*) echo "TODO: wire frontend per-file lint for $(FILE) (host-specific, see make-only.md)";; \
	  *) : ;; \
	esac

gen-fe: ## Regenerate frontend types + zod from ../openapi.json into frontend/src/_generated/
	@echo "TODO: wire contract codegen (host-specific tool, output to _generated/, see api-contracts.md)"
