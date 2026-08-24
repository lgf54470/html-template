# vanilla-js-template

> 零运行时依赖（Hono 除外）、模块化、多平台自适应的纯 Vanilla JS 全栈项目模板。
> Sidebar-with-Header 布局 · shadcn/zinc 视觉风格 · 本地 SQLite / Cloudflare D1 / Turso 自动切换 · 一套代码四端部署。

这是一个项目模板，目标是在不引入前端框架、UI 库、状态管理库、ORM 或打包器的前提下，构建可维护的中后台风格多模块 Web 应用。完整设计细节见 [`ARCHITECTURE.md`](./ARCHITECTURE.md)，具体编码规则见 [`AGENTS.md`](./AGENTS.md)。

## 当前实现

当前 `freebuff-luna` 分支已提供架构基线：

- 原生 ESM 前端：App Shell、Sidebar/Header/Main、History API 路由、Web Components 和懒加载模块。
- `dashboard`、`notes`、`chat`、`settings` 四个前端/后端模块，边界由静态检查脚本验证。
- Hono API：健康检查、PBKDF2 密码登录、HMAC 会话令牌、登录限流、统一错误响应和 CSP。
- SQLite/D1/Turso HTTP/Memory 数据库适配器，notes 使用参数化 SQL 和游标分页。
- AES-256-GCM 字段加密、TTL 缓存、Trace ID、分级日志和敏感字段脱敏。
- CSS design tokens、浅色/深色主题、system/dark/light 三态主题切换。
- 简体中文、繁体中文、英文 locale 文件与键完整性检查。
- Node 内置单元测试和 Hono `app.request()` 集成测试。

## 快速开始

环境要求：Node.js ≥ 22。Hono 是唯一允许的生产运行时第三方依赖。

```bash
npm install
cp .env.example .env
node scripts/hash-password.mjs
# 将输出写入 .env 的 AUTH_PASSWORD_HASH，并配置两个 32 字节 base64 密钥
node scripts/migrate.mjs
node scripts/seed.mjs
just dev
```

访问 `http://localhost:5174`。前端开发服务器会将 `/api/*` 代理到 `PORT`（默认 `3199`）的 Node Hono 服务。

## 常用命令

```bash
just lint
just test-unit
just test-integration
just test
just build
just db-migrate
just db-seed
```

如果没有 `just`，可直接运行：

```bash
node scripts/check-module-boundaries.mjs
node scripts/check-style-literals.mjs
node scripts/check-file-lines.mjs
node scripts/check-i18n-keys.mjs
node --test apps/web/tests/unit/*.test.js apps/server/tests/unit/*.test.js
node --test apps/server/tests/integration/*.test.js
```

## 环境变量

复制 `.env.example` 后至少配置：

- `AUTH_PASSWORD_HASH`：`scripts/hash-password.mjs` 生成的 PBKDF2 哈希。
- `AUTH_TOKEN_SECRET`：32 字节 base64 会话签名密钥。
- `APP_ENCRYPTION_KEY`：32 字节 base64 AES-GCM 密钥。
- `DATABASE_DRIVER`：`auto`、`sqlite`、`d1`、`turso` 或测试用 `memory`。

不要提交 `.env`、数据库文件或任何真实密钥。完整变量说明见 `.env.example` 和架构文档 § 6.3/§ 6.4。

## 目录结构

```text
apps/web/                 # 原生 ESM 浏览器应用
apps/server/              # Hono 应用和四个平台入口
packages/contracts/       # 前后端共享契约
scripts/                  # 边界检查、迁移、构建和 Node HTTP 适配器
db/migrations/            # 版本化 SQL
docs/decisions/           # 架构决策记录
```

## 架构约束摘要

- 前端模块只能通过本模块 `api.js` 访问后端，不能出现模块内裸 `fetch`。
- 模块之间禁止直接 import；新增 UI 只能挂载在 `.app-shell__main`，浮层必须走共享组件通道。
- 所有 SQL 参数化；敏感字段通过 `core/crypto` 加密；密码仅保存 PBKDF2 哈希。
- 禁止裸 `console.log`、原生 `alert/confirm/prompt` 以及 CSS 颜色、间距、圆角、字号字面量。
- 源代码文件硬上限 500 行；新增模块和平台必须同步契约、测试、文档及迁移。

## 文档

- [`ARCHITECTURE.md`](./ARCHITECTURE.md)：架构设计、平台适配、安全基线和性能预算。
- [`AGENTS.md`](./AGENTS.md)：实现流程、红线、测试要求和提交规范。
- `docs/decisions/`：依赖策略、Node 适配器、Turso HTTP、无 Shadow DOM、原生 ESM 等 ADR。

## License

MIT（或按实际项目选择替换）。
