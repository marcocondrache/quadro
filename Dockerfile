# syntax=docker/dockerfile:1

FROM oven/bun:1.4.5 AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
# The release that "Impostazioni" shows. A build without one calls itself "Sviluppo".
ARG NEXT_PUBLIC_VERSION
RUN bun run build

FROM cgr.dev/chainguard/nginx@sha256:0116459d97c4e1556bd987c32075802d49d4b64b90e4f4f0acf9c438fe20953f

COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/out /usr/share/nginx/html

EXPOSE 8080
