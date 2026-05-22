# LabInsight AI — Makefile
# Developer shortcuts for common tasks

.PHONY: dev build start lint test db-push db-migrate db-studio docker-up docker-down clean install

# ── Development ───────────────────────────────────────────────────────────────

install: ## Install all dependencies
	npm install

dev: docker-up ## Start development server (auto-starts Docker services)
	npm run dev

build: ## Build production bundle
	npm run build

start: ## Start production server
	npm run start

lint: ## Run linter
	npm run lint

typecheck: ## Run TypeScript type checking
	npm run typecheck

test: ## Run tests
	npm run test

# ── Database ──────────────────────────────────────────────────────────────────

db-generate: ## Generate Prisma client
	npm run db:generate

db-push: ## Push schema changes to database (dev only)
	npm run db:push

db-migrate: ## Run database migrations
	npm run db:migrate

db-studio: ## Open Prisma Studio
	npm run db:studio

db-seed: ## Seed database with sample data
	npm run db:seed

db-reset: ## Reset database (WARNING: destroys all data)
	cd packages/database && npx prisma migrate reset

# ── Docker ────────────────────────────────────────────────────────────────────

docker-up: ## Start PostgreSQL & Redis containers
	docker-compose up -d db redis

docker-down: ## Stop all containers
	docker-compose down

docker-logs: ## View container logs
	docker-compose logs -f

docker-clean: ## Remove containers and volumes (WARNING: destroys data)
	docker-compose down -v

# ── Utilities ─────────────────────────────────────────────────────────────────

clean: ## Clean build artifacts and node_modules
	rm -rf node_modules
	rm -rf apps/web/.next
	rm -rf apps/web/node_modules
	rm -rf packages/*/node_modules

setup: install docker-up db-push ## Full project setup from scratch
	@echo "✅ LabInsight AI is ready! Run 'make dev' to start."

# ── Help ──────────────────────────────────────────────────────────────────────

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
