# Dockerfile genérico para CUALQUIER app del monorepo.
# Se elige con el build-arg APP (api-gateway, auth-service, etc).
# Multi-stage: 1) instala deps, 2) compila la app, 3) imagen final liviana.

# ---------- 1. deps ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

# ---------- 2. build ----------
FROM node:20-alpine AS build
ARG APP
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx nx build ${APP} --skip-nx-cache

# ---------- 3. runtime ----------
FROM node:20-alpine AS runtime
ARG APP
ENV NODE_ENV=production
ENV APP_MAIN=dist/apps/${APP}/main.js
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# Arranca la app elegida. (sh -c para expandir la variable en runtime)
CMD ["sh", "-c", "node $APP_MAIN"]
