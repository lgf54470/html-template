# Vercel Edge

1. 在 Vercel 项目环境变量中配置 `TURSO_DATABASE_URL`、`TURSO_AUTH_TOKEN`、`AUTH_PASSWORD_HASH`、`AUTH_TOKEN_SECRET` 和 `APP_ENCRYPTION_KEY`。
2. 保持 `DATABASE_DRIVER=auto`，应用会在存在 Turso 配置时选择 `TursoAdapter`。
3. 使用 Vercel CLI 或 Git 集成部署，入口由 `vercel.json` 指向 `entry.vercel.js`。

Turso 请求使用原生 Hrana HTTP，不需要安装 Turso SDK。
