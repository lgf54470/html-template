# Deploy: Node.js / Docker

## Local Development

```bash
# Terminal 1: Backend (with watch mode)
node --watch apps/server/src/entry.node.js

# Terminal 2: Frontend dev server
node scripts/dev-web.mjs

# Or both at once:
just dev
```

## Docker

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci --production
ENV NODE_ENV=production
ENV PORT=3199
EXPOSE 3199
CMD ["node", "apps/server/src/entry.node.js"]
```

## Environment Variables
See `.env.example` — all variables are required for production.