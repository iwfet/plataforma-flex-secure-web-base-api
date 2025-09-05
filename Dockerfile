FROM node:22.17.0-alpine3.22 AS builder

WORKDIR /usr/src/app

RUN npm install -g npm@11.5.2
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

RUN pnpm prune --prod

FROM node:20-alpine AS production

WORKDIR /usr/src/app

ENV NODE_ENV=production
RUN addgroup -S node && adduser -S node -G node

COPY --from=builder /usr/src/app/package.json ./package.json
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/node_modules ./node_modules

RUN chown -R node:node /usr/src/app

USER node

EXPOSE 5000

CMD ["node", "dist/main.js"]