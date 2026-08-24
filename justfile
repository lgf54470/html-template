set dotenv-load

web-port := env_var_or_default('DEV_WEB_PORT', '5174')
# Start static web server and Node API server in parallel.
dev:
    #!/usr/bin/env bash
    set -e
    DEV_WEB_PORT={{web-port}} node scripts/dev-web.mjs &
    web_pid=$!
    env -u AUTH_PASSWORD_HASH -u AUTH_TOKEN_SECRET -u APP_ENCRYPTION_KEY node apps/server/src/entry.node.js &
    server_pid=$!
    trap 'kill $web_pid $server_pid 2>/dev/null || true' EXIT INT TERM
    wait

build:
    node scripts/build-web.mjs
    node scripts/build-server.mjs
    mkdir -p dist/packages
    cp -R packages/. dist/packages/

lint:
    node scripts/check-module-boundaries.mjs
    node scripts/check-style-literals.mjs
    node scripts/check-file-lines.mjs
    node scripts/check-i18n-keys.mjs

test: test-unit test-integration
test-unit:
    node --test apps/web/tests/unit/*.test.js apps/server/tests/unit/*.test.js
test-integration:
    node --test apps/server/tests/integration/*.test.js
test-e2e:
    node scripts/run-e2e.mjs

db-migrate:
    node scripts/migrate.mjs

db-seed:
    node scripts/seed.mjs

db-new-migration name:
    node scripts/generate-migration.mjs {{name}}

auth-set-password:
    node scripts/hash-password.mjs

# Platform recipes intentionally delegate to the platform CLIs.
deploy-cloudflare: build
    wrangler deploy
deploy-vercel: build
    vercel deploy --prod
deploy-deno: build
    deployctl deploy --project=vanilla-js-template apps/server/src/entry.deno.js
deploy-docker: build
    docker build -t vanilla-js-template .
