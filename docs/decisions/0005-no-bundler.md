# ADR-0005: No Bundler — Native ESM in Production

## Status
Accepted (2025-01)

## Context
Modern bundlers (Vite, Webpack, esbuild) provide code splitting, minification, and HMR. However, they add a build step and are excluded from the Tier 0 runtime whitelist.

## Decision
Ship native ES Modules directly to browsers:
- Module lazy loading via browser-native `import()`
- Production "build" is file copy + content-based hashing for cache busting
- No minification — rely on code brevity (single-file limit enforced by AGENTS.md)
- Dev server is a simple static file server with MIME type detection

## Consequences
- +: Stack traces match source code exactly (file:line:column)
- +: No build step, instant dev server start
- +: True lazy loading without chunk manifests
- -: No tree shaking — all exported symbols in a module are parseable
- -: No TypeScript compilation (use JSDoc annotations instead)
- -: Larger wire size for complex modules (mitigated by the 500-line file limit)