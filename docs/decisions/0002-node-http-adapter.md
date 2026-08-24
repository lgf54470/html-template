# ADR-0002: Self-Built Node HTTP Adapter vs `@hono/node-server`

## Status
Accepted (2025-01)

## Context
The server must run on Node.js for local development and Docker deployments. Hono's standard approach uses `@hono/node-server`, but that's a separate npm package, violating the Tier 0 runtime dependency constraint.

## Decision
Build our own Node `IncomingMessage`/`ServerResponse` ↔ Fetch `Request`/`Response` bridge (~40 lines in `scripts/node-http-adapter.mjs`).

The conversion is straightforward:
- Map HTTP method, URL, headers from `IncomingMessage` to `Request`
- Convert `Node`'s `Readable` stream to `ReadableStream` via `Readable.toWeb()`
- Write `Response` body chunks back to `ServerResponse`

## Consequences
- +: Runtime dependency tree has exactly one package (`hono`)
- +: Full control over adapter behavior, no surprises on Node version upgrades
- -: Must test the adapter ourselves (integration test in `entry.node.js` startup)