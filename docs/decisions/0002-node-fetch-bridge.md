# ADR-0002：自研 Node ⇄ Fetch 桥接（不依赖 @hono/node-server）

- 状态：已接受（2026-08-25）
- 相关代码：`scripts/node-http-adapter.mjs`、`apps/server/src/entry.node.js`

## 背景

Hono 的核心抽象是标准 `Request`/`Response`。在 Cloudflare / Vercel / Deno 上
运行时直接给的是标准对象；唯独 Node 原生是 `IncomingMessage`/`ServerResponse`。
社区标准解是 `@hono/node-server`，但按 ADR-0001，它不在白名单内。

## 决策

自研 `node-http-adapter.mjs`，职责仅限：

- `toFetchRequest(req)`：把 Node 请求转成标准 `Request`（URL、method、headers、body）；
- `sendFetchResponse(response, res)`：把标准 `Response` 写回 Node 响应。

`entry.node.js` 用 `http.createServer` 接收请求 → 转标准 `Request` →
`app.fetch(...)` → 转回 Node 响应。平台信息（来源 IP）经 `__platform`/`__clientIp`
注入到 `app.fetch` 的 env 参数。

## 备选方案

- `@hono/node-server`：成熟，但违反零依赖红线（多一个依赖、多一份平台分支）。
- 直接用 `node:http` 手写路由：放弃 Hono 的中间件与多平台同构收益。

## 后果

- 桥接层约 60 行，有明确职责边界，可整体替换为 `@hono/node-server` 而不影响业务代码。
- 边界检查强制：`entry.node.js` 是唯一使用该桥接的入口。
