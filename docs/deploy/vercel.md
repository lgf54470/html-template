# 部署：Vercel

`apps/server/src/entry.vercel.js` 导出 `fetch` 处理器（Edge Runtime 兼容）。

## 步骤

1. 项目设置：Framework Preset 选 **Other**，Build Command `just build`，
   Output Directory `dist`（`vercel.json` 会把路由指向 serverless function）。

`vercel.json`（示例）：

```json
{
  "functions": {
    "apps/server/src/entry.vercel.js": { "runtime": "edge" }
  },
  "routes": [
    { "src": "/api/(.*)", "dest": "/apps/server/src/entry.vercel.js" }
  ]
}
```

2. 环境变量（与 `docs/deploy/node.md` 相同，除 `PORT`）：
   `AUTH_PASSWORD_HASH`、`AUTH_TOKEN_SECRET`、`DATABASE_DRIVER`。

## 数据库

Vercel 无本地磁盘，生产建议 `DATABASE_DRIVER=turso`（远程 SQLite）。
D1 不在 Vercel 环境内可直接访问，因此 Vercel 平台矩阵只支持 sqlite/turso。

## 部署

```bash
just build
just deploy-vercel    # 内部执行 vercel deploy --prod
```
