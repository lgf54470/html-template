# 部署：Cloudflare Workers

`apps/server/src/entry.cloudflare.js` 是 Workers 入口：导出 `fetch` 处理器，
每请求从 `env` 注入平台上下文，`DB` 为 D1 binding（`DATABASE_DRIVER` 自动识别）。

## 配置

`wrangler.toml`（示例，按需修改）：

```toml
name = "vanilla-js-template"
main = "apps/server/src/entry.cloudflare.js"
compatibility_date = "2025-08-01"

[[d1_databases]]
binding = "DB"
database_name = "vanilla-js-template"
database_id = "<your-database-id>"

[vars]
AUTH_PASSWORD_HASH = "<pbkdf2-hash>"
AUTH_TOKEN_SECRET = "<random-32-bytes>"
DEFAULT_LOCALE = "zh-CN"
```

## 部署

```bash
just build
just deploy-cloudflare   # 内部执行 wrangler deploy
```

## 迁移

Workers 无持久 shell，迁移放在 CI 里对 D1 执行：

```bash
wrangler d1 execute vanilla-js-template --file db/migrations/0001_init.sql
```

新增迁移后把 `db/migrations/` 下新文件依次执行（顺序见 `scripts/migrate.mjs`）。

## 前端静态资源

模板本身是 API；前端 `dist/web` 可部署到 Cloudflare Pages（`build_output_directory = "dist/web"`），
再通过路由把 `/api/*` 代理到 Worker。同源部署下无 CORS 问题。
