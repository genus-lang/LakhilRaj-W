# Worker Dockerfile
FROM node:18-alpine AS base
RUN apk add --no-cache openssl
RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

# Dependencies stage
FROM base AS dependencies
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/worker/package.json ./packages/worker/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile

# Builder stage
FROM base AS builder
WORKDIR /app
COPY . .
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/packages/worker/node_modules ./packages/worker/node_modules
COPY --from=dependencies /app/packages/shared/node_modules ./packages/shared/node_modules
RUN pnpm --filter @ngo-ecommerce/shared build
RUN pnpm --filter @ngo-ecommerce/worker build

# Runner stage
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 worker

COPY --from=builder --chown=worker:nodejs /app/packages/worker/dist ./packages/worker/dist
COPY --from=builder --chown=worker:nodejs /app/packages/shared/dist ./packages/shared/dist
# In a pnpm workspace, hoisted dependencies are stored in the root `node_modules`
COPY --from=builder --chown=worker:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=worker:nodejs /app/packages/worker/node_modules ./packages/worker/node_modules
COPY --from=builder --chown=worker:nodejs /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=builder --chown=worker:nodejs /app/packages/worker/package.json ./packages/worker/

# Create logs directory
RUN mkdir -p /app/packages/worker/logs && chown worker:nodejs /app/packages/worker/logs

USER worker

WORKDIR /app/packages/worker
CMD ["node", "dist/index.js"]
