# =============================================================================
# vanilla-js-template — 任务入口唯一权威来源（ARCHITECTURE.md § 8.2）
# CI 与本地开发共用同一套 recipe；新增/修改 recipe 必须同步更新 docs/deploy/。
# =============================================================================

set dotenv-load

# ---- 开发 ----
# 单进程开发服务器：API + 静态资源同源，启动时自动迁移 + 幂等种子
dev:
    node scripts/dev.mjs

# 仅 API（Node 入口，供调试/生产容器形态预览）
dev-server:
    node apps/server/src/entry.node.js

# ---- 静态检查 ----
lint:
    node scripts/check-module-boundaries.mjs
    node scripts/check-style-literals.mjs
    node scripts/check-i18n-keys.mjs

fmt: lint

# ---- 测试 ----
test: test-unit test-integration

test-unit:
    node --test "apps/web/tests/unit/**/*.test.js" "apps/server/tests/unit/**/*.test.js"

test-integration:
    node --test "apps/server/tests/integration/**/*.test.js"

test-e2e:
    node scripts/run-e2e.mjs

# ---- 数据库 ----
db-migrate:
    node scripts/migrate.mjs

db-new-migration name:
    node scripts/generate-migration.mjs {{name}}

db-seed:
    node scripts/seed.mjs

# 生成网关密码哈希并写入 .env 的 AUTH_PASSWORD_HASH
#   just auth-set-password             # 交互式输入密码
#   just auth-set-password 'admin123'  # 直接传入密码
auth-set-password password='':
    node scripts/hash-password.mjs {{password}} --overwrite

# ---- 构建 ----
build:
    node scripts/build-web.mjs
    node scripts/build-server.mjs

# ---- 部署（详见 docs/deploy/）----
deploy-cloudflare: build
    wrangler deploy

deploy-vercel: build
    vercel deploy --prod

deploy-deno: build
    deployctl deploy --project=vanilla-js-template apps/server/src/entry.deno.js

deploy-docker: build
    docker build -t vanilla-js-template . && docker push vanilla-js-template
