# Backend Dockerfile
FROM node:18-alpine AS base
RUN apk add --no-cache openssl
RUN corepack enable && corepack prepare pnpm@8.15.0 --activate

# Dependencies stage
FROM base AS dependencies
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile

# Builder stage
FROM base AS builder
WORKDIR /app
COPY . .
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/packages/backend/node_modules ./packages/backend/node_modules
COPY --from=dependencies /app/packages/shared/node_modules ./packages/shared/node_modules

# Must generate Prisma client inside builder for TS compiler
RUN pnpm --filter @ngo-ecommerce/backend exec prisma generate

RUN pnpm --filter @ngo-ecommerce/shared build
RUN pnpm --filter @ngo-ecommerce/backend build

# Runner stage
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 apiuser

COPY --from=builder --chown=apiuser:nodejs /app/packages/backend/dist ./packages/backend/dist
COPY --from=builder --chown=apiuser:nodejs /app/packages/shared/dist ./packages/shared/dist
# In a pnpm workspace, hoisted dependencies are stored in the root `node_modules`
COPY --from=builder --chown=apiuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=apiuser:nodejs /app/packages/backend/node_modules ./packages/backend/node_modules
COPY --from=builder --chown=apiuser:nodejs /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=builder --chown=apiuser:nodejs /app/packages/backend/package.json ./packages/backend/
COPY --from=builder --chown=apiuser:nodejs /app/packages/backend/prisma ./packages/backend/prisma

# Create logs directory
RUN mkdir -p /app/packages/backend/logs && chown apiuser:nodejs /app/packages/backend/logs

USER apiuser
EXPOSE 4000

WORKDIR /app/packages/backend
CMD ["node", "dist/index.js"]
