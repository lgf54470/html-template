# ADR-0001: Dependency Policy — Three-Tier Model

## Status
Accepted (2025-01)

## Context
The project mandates "zero runtime dependencies" while also requiring Hono.js for the server. Additionally, tools like Turso SDK, test frameworks, and linters are traditionally npm packages. A strict "zero dependencies" reading would prevent any implementation.

## Decision
Adopt a three-tier dependency model:

| Tier | Definition | Examples |
|---|---|---|
| Tier 0 — Runtime | Ships in production | `hono` (only exception) |
| Tier 1 — Platform Native | Built into the runtime | Web Crypto, `node:sqlite`, Cloudflare D1 binding, native `fetch` |
| Tier 2 — Dev Tools | CI/local only, never in production | `wrangler` CLI, `vercel` CLI, `just` |

Explicitly excluded: React/Vue, Tailwind, Webpack/Vite, Prisma/Drizzle, `@libsql/client`, lodash, Jest/Vitest/Playwright, ESLint/Prettier.

Three key zero-dependency substitutions:
1. **Turso via HTTP/Hrana** — native `fetch` instead of `@libsql/client`
2. **No bundler** — browser native ESM `import()` for code splitting
3. **No Jest/Playwright** — `node:test` + Hono `app.request()` + self-built CDP driver

## Consequences
- +: Minimal supply-chain attack surface, fast cold starts, readable stack traces
- -: Some "glue code" must be hand-written (Node↔Fetch adapter, CDP driver, migration runner)