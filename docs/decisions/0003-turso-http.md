# ADR-0003: Turso via HTTP/Hrana Protocol (No SDK)

## Status
Accepted (2025-01)

## Context
Turso (managed libSQL) is the default database for Vercel/Deno/Docker deployments. The official `@libsql/client` SDK is a convenient npm package, but adds a runtime dependency.

## Decision
Use the native HTTP/Hrana protocol via the pipeline endpoint:
```
POST {url}/v2/pipeline
Body: { requests: [{ type: 'execute', stmt: { sql, args } }] }
```

All interaction goes through native `fetch()`. Results are parsed from JSON responses. Transaction support uses `begin`/`execute`/`commit` request sequences.

## Consequences
- +: Zero additional runtime dependencies
- +: Works on any platform with `fetch` (Node 18+, Workers, Deno, browsers)
- -: Manual result parsing (column name mapping, type coercion)
- -: Must handle HTTP errors ourselves