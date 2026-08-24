# ADR-0003：Turso 使用 Hrana HTTP

- 状态：已接受
- 日期：2026-08-24

## 背景

Turso 官方客户端会引入额外运行时依赖，而模板要求 Vercel、Deno 和 Docker 仍保持零 SDK 依赖。

## 决策

`TursoAdapter` 使用原生 `fetch` 调用 `/v2/pipeline`，将参数编码为 Hrana 参数值，并把响应归一化为统一 `DbAdapter` 接口。

## 后果

适配器需要处理协议编码和错误归一化；换来的好处是数据库访问在 Edge 和 Node 上都不增加依赖。
