# ADR-0001：零运行时依赖政策（唯一例外 hono）

- 状态：已接受（2026-08-25）
- 相关代码：`scripts/check-module-boundaries.mjs`、`package.json`、`scripts/cdp-client.mjs`

## 背景

模板要同时跑在 Node / Cloudflare Workers / Vercel Edge / Deno 四种平台，
运行时依赖（polyfill、SSR 框架、UI 库）会放大平台差异、拉高体积与供应链风险。
但完全不依赖任何库，路由/校验/会话这些基础能力全部手写成本过高。

## 决策

1. **运行时依赖白名单仅一项：`hono`**（路由/中间件，各平台同构）。
2. 其余一切能力（加解密、缓存、logger、Store、i18n、Router、UI 组件、DB 适配器、
   迁移/种子、构建脚本、E2E 驱动）全部自研，放 `core/`、`shared/`、`scripts/`。
3. 需要新能力时，先查 `ARCHITECTURE.md § 2` 是否有零依赖替代方案；
   没有就写 ADR 提案（本文件为模板），**不得直接 `npm install`**。
4. 静态检查（`just lint`）强制：前端禁止任何裸依赖 import；
   服务端 import 仅允许 `hono`、`hono/*`、`node:*`。

## 关键零依赖替代方案

| 常见需求 | 自研方案 |
|---|---|
| WebSocket CDP 驱动 | `scripts/cdp-client.mjs`（原生 `WebSocket` + Chrome 调试端口） |
| 密码哈希 | `core/auth/password.js`（PBKDF2，`crypto`） |
| 对称加密 | `core/crypto/index.js`（AES-GCM，`crypto.subtle`） |
| TTL 缓存 | `core/cache/index.js`（Map + 时间戳） |
| 响应式状态 | `core/state/index.js`（Proxy + 发布订阅） |
| 路由 | `core/router/index.js`（History API + 模块路由表） |
| UI 组件库 | `shared/components/`（Custom Elements + 轻量 DOM） |
| 本地 SQLite | `core/adapters/db/sqlite.adapter.js`（`node:sqlite`） |

## 后果

- 正向：四平台共享同一套代码路径，无框架版本地狱；首屏 JS 约 79 KB。
- 成本：每个"本可用库解决"的能力都要自己维护；
  缓解方式是严格模块边界 + 每个自研件都有单元测试。

## 为什么是 ADR（而非口头约定）

边界检查脚本把它变成**机器可执行的红线**——任何裸依赖 import 直接 CI 失败。
