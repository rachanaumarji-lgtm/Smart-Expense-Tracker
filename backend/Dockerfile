FROM node:22-bookworm-slim AS build

WORKDIR /app

RUN apt-get update && apt-get install -y \
    openssl python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

RUN npm ci

COPY prisma ./prisma

RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    npx prisma generate

COPY tsconfig.json ./
COPY src ./src

RUN npm run build


FROM build AS migrate

USER node

CMD ["npx", "prisma", "migrate", "deploy"]


FROM build AS production-deps

RUN npm prune --omit=dev


FROM node:22-bookworm-slim AS runtime

WORKDIR /app

RUN apt-get update && apt-get install -y \
    openssl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=production-deps --chown=node:node \
    /app/node_modules ./node_modules

COPY --from=build --chown=node:node \
    /app/dist ./dist

COPY --from=build --chown=node:node \
    /app/package.json ./package.json

USER node

EXPOSE 5000

CMD ["node", "dist/server.js"]