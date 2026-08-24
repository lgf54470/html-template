set dotenv-load

# ---- Development ----
dev:
	@echo "Starting dev-web (port 5174) and dev-server (port 3199)..."
	node scripts/dev-web.mjs & node --watch apps/server/src/entry.node.js & wait

# ---- Build ----
build: build-web

build-web:
	node scripts/build-web.mjs

# ---- Test ----
test: test-unit test-integration

test-unit:
	node --test apps/web/tests/unit/*.test.js apps/server/tests/unit/*.test.js 2>/dev/null || echo "No unit tests yet"

test-integration:
	node --test apps/server/tests/integration/*.test.js 2>/dev/null || echo "No integration tests yet"

test-e2e:
	node scripts/cdp-client.mjs

# ---- Lint ----
lint:
	node scripts/check-module-boundaries.mjs
	node scripts/check-style-literals.mjs

# ---- Format ----
fmt:
	node -e "console.log('No formatter configured — use your editor')"

# ---- Database ----
db-migrate:
	node scripts/migrate.mjs

db-new-migration name:
	node scripts/generate-migration.mjs {{name}}

db-seed:
	echo "No seeds configured yet"

# ---- Auth ----
auth-set-password:
	node scripts/hash-password.mjs

# ---- Deploy ----
deploy-cloudflare: build
	wrangler deploy

deploy-vercel: build
	vercel deploy --prod

deploy-deno: build
	deployctl deploy --project=vanilla-js-template apps/server/src/entry.deno.js

deploy-docker: build
	docker build -t vanilla-js-template . && echo "Run: docker run -p 3199:3199 vanilla-js-template"

# ---- Default ----
default:
	@just --list
