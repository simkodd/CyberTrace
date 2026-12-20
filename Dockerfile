# syntax=docker/dockerfile:1
# Multi-stage build: one small image that serves both the React game and the API.

# ---- Stage 1: build the React/Vite game into static files (dist/) ----
FROM node:22-alpine AS web
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.ts tsconfig*.json ./
COPY public ./public
COPY src ./src
RUN npm run build

# ---- Stage 2: install only the API's production dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# ---- Stage 3: runtime image (no compilers, no dev dependencies) ----
FROM node:22-alpine
ENV NODE_ENV=production \
    PORT=8080 \
    PUBLIC_DIR=/app/public \
    LEVELS_DIR=/app/levels
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY server/package.json ./
COPY server/src ./src
COPY src/game/levels ./levels
COPY --from=web /web/dist ./public
# run as the unprivileged "node" user that the base image provides
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health || exit 1
CMD ["node", "src/index.js"]
