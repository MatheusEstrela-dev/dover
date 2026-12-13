# ================================================================
# FASE 1: Construção (Build) do React App
# ================================================================

# Usar a versão Node 20
FROM node:20-bookworm-slim AS build

WORKDIR /app

# Copiar package.json e package-lock.json
COPY package.json package-lock.json* ./

# Instalar dependências de forma otimizada
# (o Chromium do puppeteer só serve aos testes E2E, então não é baixado no build)
ENV PUPPETEER_SKIP_DOWNLOAD=true
RUN npm config set legacy-peer-deps true \
    && npm ci --no-audit --no-fund

# Copiar o resto do código fonte
COPY . .

# URLs embutidas no build do React. Vazias, valem os padrões do código
# (config/api.js e components/Dashboard.js).
ARG REACT_APP_API_URL=
ARG REACT_APP_STREAMLIT_URL=
ENV REACT_APP_API_URL=$REACT_APP_API_URL \
    REACT_APP_STREAMLIT_URL=$REACT_APP_STREAMLIT_URL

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
# para o local onde o Nginx procura por configurações.
# NGINX_CONF=nginx.containerapp.conf é a variante com proxy para a API e o dashboard
# no mesmo app (Azure Container Apps).
ARG NGINX_CONF=nginx.conf
COPY ${NGINX_CONF} /etc/nginx/conf.d/default.conf

# Copia os ficheiros estáticos da fase de 'build' para a pasta que o Nginx serve
COPY --from=build /app/build /usr/share/nginx/html

# O Azure App Service espera que o container exponha a porta 8080
EXPOSE 8080

# O Nginx irá arrancar automaticamente quando o container iniciar
CMD ["nginx", "-g", "daemon off;"]