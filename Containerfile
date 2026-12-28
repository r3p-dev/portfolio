FROM docker.io/oven/bun:1 AS base
WORKDIR /usr/src/app

FROM base AS build
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .

ENV NODE_ENV=production
RUN bun run build && bun scripts/csp_hashes.ts

FROM docker.io/oven/bun:1-alpine AS release
WORKDIR /usr/src/app

COPY --from=build /usr/src/app/dist ./dist
COPY healthcheck.ts server.ts ./

ENV PORT=4321
ENV HOST=0.0.0.0

USER bun
EXPOSE 4321/tcp
ENTRYPOINT [ "bun", "server.ts" ]
