# Docker / VPS

```bash
docker build -t vanilla-js-template .
docker run --rm -p 3199:3199 -v vanilla-data:/data \
  -e AUTH_PASSWORD_HASH='...' \
  -e AUTH_TOKEN_SECRET='...' \
  -e APP_ENCRYPTION_KEY='...' \
  vanilla-js-template
```

容器默认使用 `/data/app.db`。生产环境应通过 secret manager 注入密钥，并在容器启动前运行数据库迁移。若使用 Turso，将 `DATABASE_DRIVER=turso` 和两个 Turso 变量注入容器。
