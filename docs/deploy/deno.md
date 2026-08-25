# 部署：Deno Deploy

`apps/server/src/entry.deno.js` 导出 `fetch` 处理器（Deno Deploy 兼容）。

## 步骤

```bash
just build
just deploy-deno   # 内部执行 deployctl deploy --project=vanilla-js-template apps/server/src/entry.deno.js
```

## 环境变量

在 Deno Deploy 控制台配置：`AUTH_PASSWORD_HASH`、`AUTH_TOKEN_SECRET`、
`DATABASE_DRIVER`（建议 `turso`，Deno 无本地磁盘）。

## 注意

- Deno 自带 `fetch`/`WebSocket`/`crypto.subtle`，无需 polyfill；
- 本地 Deno 运行时用 `deno run --allow-net --allow-env apps/server/src/entry.deno.js` 冒烟。
