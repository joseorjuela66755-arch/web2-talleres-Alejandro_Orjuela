# Dockerfile — CampusEats API (Node 22 + Prisma). Sirve también para Railway.
FROM node:22-slim

# Prisma necesita OpenSSL para su motor de consultas
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1) Dependencias primero: esta capa se reutiliza mientras package*.json no cambie
COPY package.json package-lock.json ./
RUN npm ci

# 2) Código y cliente de Prisma
COPY . .
RUN npx prisma generate

ENV NODE_ENV=production
EXPOSE 3000

# Aplica migraciones pendientes y arranca (Express + Socket.IO comparten puerto). Railway inyecta PORT.
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
