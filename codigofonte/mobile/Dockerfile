# syntax=docker/dockerfile:1.7

#############################
# Base (Node 20)
#############################
FROM node:20-bookworm-slim AS base
WORKDIR /app
ENV NODE_ENV=development \
    EXPO_DEVTOOLS_LISTEN_ADDRESS=0.0.0.0 \
    REACT_NATIVE_PACKAGER_HOSTNAME=0.0.0.0 \
    CHOKIDAR_USEPOLLING=1 \
    WATCHPACK_POLLING=true \
    NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends \
    git ca-certificates curl && \
    rm -rf /var/lib/apt/lists/*

#############################
# Dev (hot reload) - Expo SDK 54
#############################
FROM base AS dev
COPY package.json package-lock.json* ./
RUN npm config set legacy-peer-deps true \
    && npm cache clean --force \
    && rm -rf node_modules package-lock.json \
    && NODE_ENV=development npm install --include=dev --no-audit --no-fund
COPY . .
# Copiar e tornar executável o script de entrada
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
EXPOSE 19000 19001 19002 8081
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["npx", "expo", "start", "--lan"]

#############################
# Prod (build opcional Web)
#############################
FROM base AS prod
ENV NODE_ENV=production
ARG EXPO_EXPORT_WEB=0
COPY package.json package-lock.json* ./
# 👇 evita ERESOLVE em ambientes de build reproduzíveis
RUN npm config set legacy-peer-deps true \
    && npm ci --omit=dev --no-audit --no-fund \
    && npm i -g serve
COPY . .
# export web só se explicitamente pedido
RUN if [ "$EXPO_EXPORT_WEB" = "1" ]; then \
    npx expo export -p web; \
    else \
    echo "Skipping expo export -p web (EXPO_EXPORT_WEB=0)"; \
    fi
EXPOSE 8081
CMD [ "sh", "-lc", "if [ \"$EXPO_EXPORT_WEB\" = \"1\" ] && [ -d dist ]; then serve -s dist -l 8081; else echo 'Image pronta (sem Web export). Use o estágio dev para rodar o Expo.'; sleep infinity; fi" ]
