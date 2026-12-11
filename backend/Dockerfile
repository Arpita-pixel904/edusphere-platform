FROM node:20-alpine AS base
WORKDIR /app

COPY package.json ./
COPY prisma ./prisma/

RUN npm install --omit=dev && npx prisma generate

COPY src ./src/

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:4000/health/live || exit 1

USER node
CMD ["node", "src/server.js"]