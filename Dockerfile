FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production
ENV SQLITE_PATH=/data/app.db
VOLUME ["/data"]
EXPOSE 3199
CMD ["node", "apps/server/src/entry.node.js"]
