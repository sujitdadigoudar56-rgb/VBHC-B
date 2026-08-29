# syntax=docker/dockerfile:1

# ── VBHC-B API image ────────────────────────────────────────────────────────
# Multi-stage build: deterministic install -> compile -> slim runtime.
# See docker-compose.yml (api service) and docker/entrypoint.sh for how this
# image is wired up (migrations-on-boot, health endpoint, env wiring).

ARG NODE_VERSION=20-alpine

# ---------------------------------------------------------------------------
# Stage 1: deps — install *all* deps (incl. dev) with a deterministic, cached
# install, needed to compile TypeScript and generate the Prisma client.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

# node-gyp toolchain for native modules (bcrypt, sharp) built from source on
# platforms without prebuilt binaries for this base image.
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2: build — generate the Prisma client and compile Nest to dist/.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3: prod-deps — install only production dependencies (no devDeps).
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS prod-deps
WORKDIR /app

RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---------------------------------------------------------------------------
# Stage 4: runner — slim final image, non-root user, no devDependencies.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
ENV NODE_ENV=production
WORKDIR /app

# node:*-alpine already ships an unprivileged `node` user (uid/gid 1000).
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/generated ./generated
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY package.json ./package.json
COPY docker/entrypoint.sh ./docker/entrypoint.sh

# Defensive normalization in case the build context was checked out with CRLF
# (e.g. Windows without .gitattributes applied) — a CRLF shebang line breaks
# `/bin/sh` in the container.
RUN sed -i 's/\r$//' ./docker/entrypoint.sh \
  && chmod +x ./docker/entrypoint.sh \
  && chown -R node:node /app

USER node

EXPOSE 4000

ENTRYPOINT ["./docker/entrypoint.sh"]
CMD ["node", "dist/main"]
