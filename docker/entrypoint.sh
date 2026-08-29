#!/bin/sh
# Container entrypoint for the `api` service.
#
# Applies any pending Prisma migrations against DATABASE_URL before the app
# starts listening — safe to run on every boot: `migrate deploy` is a no-op
# when the schema is already up to date. This is the "automatic migrations"
# path referenced in docker-compose.yml.
#
# Seeding is intentionally NOT run here (see prisma/seed.ts) — it is a one-off,
# opt-in step: `docker compose exec api npx prisma db seed`.
set -e

echo "[entrypoint] Applying Prisma migrations (prisma migrate deploy)..."
npx prisma migrate deploy

echo "[entrypoint] Starting application..."
exec "$@"
