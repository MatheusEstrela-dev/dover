# ─────────────────────────────────────────────
# Gateway dos endereços antigos do Dover (Azure App Service)
#
# O app mobile (APK) chama https://apidover.azurewebsites.net e o README aponta para
# doversite e dashboarddover. Esta imagem mantém esses endereços vivos na frente da
# demo no Azure Container Apps. O modo vem do diretório de templates:
#
#   proxy:    NGINX_ENVSUBST_TEMPLATE_DIR=/etc/nginx/templates-proxy
#             UPSTREAM_HOST=dover.<ambiente>.azurecontainerapps.io  UPSTREAM_PATH=/api/
#   redirect: NGINX_ENVSUBST_TEMPLATE_DIR=/etc/nginx/templates-redirect
#             REDIRECT_TO=https://dover.<ambiente>.azurecontainerapps.io
#
# O entrypoint oficial do nginx aplica envsubst só nas variáveis definidas.
# ─────────────────────────────────────────────
FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf

COPY templates-proxy/ /etc/nginx/templates-proxy/
COPY templates-redirect/ /etc/nginx/templates-redirect/

ENV NGINX_ENVSUBST_TEMPLATE_DIR=/etc/nginx/templates-proxy \
    UPSTREAM_PATH=/

EXPOSE 80
