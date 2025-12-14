# --- Estágio 1: Builder  ---
# Usei um estágio separado para instalar dependências, mantendo a imagem final limpa.
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./

# Instalo apenas dependências de produção para economizar espaço e reduzir vulnerabilidades
RUN npm install --only=production

# --- Estágio 2: Runner ---
# Esta é a imagem que vai de fato para o ar
FROM node:18-alpine
WORKDIR /app

# Copio do estágio 'builder' apenas o necessário (node_modules)
COPY --from=builder /app/node_modules ./node_modules
COPY . .

# SEGURANÇA: Por padrão o Docker roda como 'root'.
# Mudei para o usuário 'node' para mitigar riscos de segurança caso o container seja invadido.
USER node

EXPOSE 3000
CMD ["node", "server.js"]
