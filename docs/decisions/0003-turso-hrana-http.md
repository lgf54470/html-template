# ADR-0003：Turso 走 Hrana-over-HTTP（零 SDK）

- 状态：已接受（2026-08-25）
- 相关代码：`apps/server/src/core/adapters/db/turso.adapter.js`

## 背景

`ARCHITECTURE.md § 6.3` 要求三种 DB 适配器：本地 SQLite（`node:sqlite`）、
Cloudflare D1（原生 binding）、以及一个"远程兼容 SQLite"。远程可选 Turso（libSQL）。

## 决策

Turso 适配器用 **Hrana-over-HTTP** 协议直连 `https://<org>-<db>.turso.io`，
不引入 `@libsql/client` SDK：

- 简单 HTTP + 流式 JSON-RPC（`hrana` 协议），`fetch` 即可实现；
- 单语句 `query`/`run` 走 v1 端点，事务走 `batch`（单批原子提交）；
- 会话令牌经 `Authorization: Bearer <token>` 请求头传递。

## 备选方案

- `@libsql/client`：官方 SDK，但引入原生绑定/打包复杂度，违反 ADR-0001。
- 只支持 SQLite + D1：丢掉了"任意远程 SQLite"的部署自由度。

## 后果

- 三种适配器接口完全一致（`query/run/transaction/exec/close`），
  `DATABASE_DRIVER=auto` 按环境变量自动选择，测试可自由注入。
- Hrana 协议只实现了本模板用到的子集（无交互式事务）；事务内读会抛
  `NOT_IMPLEMENTED`，写路径统一走 `batch` 保证原子性。
