# Deno Deploy

将 `entry.deno.js` 作为 Deno Deploy 入口，并配置以下环境变量：`TURSO_DATABASE_URL`、`TURSO_AUTH_TOKEN`、`AUTH_PASSWORD_HASH`、`AUTH_TOKEN_SECRET` 和 `APP_ENCRYPTION_KEY`。

Deno 原生提供 Fetch、Web Crypto 和 `Deno.serve`；数据库自动使用 Turso HTTP 适配器。不要在 Deno 入口引入 Node 专属模块。
