# ADR-0002：自研 Node HTTP 适配器

- 状态：已接受
- 日期：2026-08-24

## 背景

`@hono/node-server` 会增加一个不在 Tier 0 白名单中的运行时包，而 Node 的 `IncomingMessage` 与 Fetch API 之间只需要很薄的转换层。

## 决策

由 `scripts/node-http-adapter.mjs` 负责 Node 请求/响应与标准 `Request`/`Response` 的转换，业务代码继续只依赖 `app.fetch`。

## 后果

Node 入口多维护一层原生桥接，但 Hono 应用可以在四个平台复用，生产依赖仍只有 Hono。
