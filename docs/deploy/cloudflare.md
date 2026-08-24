# Deploy: Cloudflare Workers + Pages

## Prerequisites
- Cloudflare account
- `wrangler` CLI installed globally (`npm i -g wrangler`)
- D1 database created: `wrangler d1 create app-db`

## Configuration

`wrangler.toml`:
```toml
name = "vanilla-js-template"
main = "apps/server/src/entry.cloudflare.js"
compatibility_date = "2025-01-01"

[[d1_databases]]
binding = "DB"
database_name = "app-db"
database_id = "<your-db-id>"

[env.production.vars]
AUTH_PASSWORD_HASH = "..."
AUTH_TOKEN_SECRET = "..."
APP_ENCRYPTION_KEY = "..."
```

## Deploy
```bash
just deploy:cloudflare
# or: wrangler deploy
```

## Frontend
Deploy static assets to Cloudflare Pages:
```bash
npx wrangler pages deploy dist/web
```