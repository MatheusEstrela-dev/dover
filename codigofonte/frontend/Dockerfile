# ================================================================
# FASE 1: Construção (Build) do React App
# ================================================================

# Usar a versão Node 20
FROM node:20-bookworm-slim AS build

WORKDIR /app

# Copiar package.json e package-lock.json
COPY package.json package-lock.json* ./

# Instalar dependências de forma otimizada
RUN npm config set legacy-peer-deps true \
    && npm ci --no-audit --no-fund

# Copiar o resto do código fonte
COPY . .

# Construir a aplicação para produção
# Isto irá criar a pasta /app/build com os ficheiros estáticos
RUN npm run build

# ================================================================
# FASE 2: Servidor de Produção (Nginx)
# ================================================================

# Usar a imagem oficial e leve do Nginx
FROM nginx:1.27-alpine-slim

# Remove a configuração padrão do Nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copia o nosso ficheiro de configuração personalizado (Ficheiro 2)
# para o local onde o Nginx procura por configurações
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os ficheiros estáticos da fase de 'build' para a pasta que o Nginx serve
COPY --from=build /app/build /usr/share/nginx/html

# O Azure App Service espera que o container exponha a porta 8080
EXPOSE 8080

# O Nginx irá arrancar automaticamente quando o container iniciar
CMD ["nginx", "-g", "daemon off;"]