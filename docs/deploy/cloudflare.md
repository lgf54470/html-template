# Cloudflare Workers / D1

1. 创建 D1 数据库并将 ID 写入 `wrangler.toml`。
2. 用 Wrangler 执行 `db/migrations/*.sql`，或在 CI 中调用等价的 D1 migration 流程。
3. 将 `AUTH_PASSWORD_HASH`、`AUTH_TOKEN_SECRET` 和 `APP_ENCRYPTION_KEY` 配置为 Workers secrets。
4. 使用 `wrangler deploy` 发布 `apps/server/src/entry.cloudflare.js`。

Workers 通过 `env.DB` 自动选择 `D1Adapter`。不要把任何密钥写入 `wrangler.toml`。
