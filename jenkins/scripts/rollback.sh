#!/bin/bash

###############################################################################
# Script de Rollback Automático - Projeto Dover
# Restaura versão anterior em caso de falha no deploy
###############################################################################

set -e

BUILD_NUMBER="${1:-latest}"
PREVIOUS_BUILD=$((BUILD_NUMBER - 1))

echo "🔄 Executando rollback para build #${PREVIOUS_BUILD}..."

# Azure CLI login (usar credenciais do Jenkins)
az login --service-principal \
    --username ${AZURE_SP_ID} \
    --password ${AZURE_SP_PASSWORD} \
    --tenant ${AZURE_TENANT_ID}

# Rollback Frontend
echo "⏪ Rollback Frontend..."
az webapp config container set \
    --name doversite \
    --resource-group dover-rg \
    --docker-custom-image-name apidover.azurecr.io/dover-frontend:${PREVIOUS_BUILD}

az webapp restart --name doversite --resource-group dover-rg

# Rollback Backend
echo "⏪ Rollback Backend..."
az webapp config container set \
    --name apidover \
    --resource-group dover-rg \
    --docker-custom-image-name apidover.azurecr.io/dover-backend:${PREVIOUS_BUILD}

az webapp restart --name apidover --resource-group dover-rg

echo "✅ Rollback concluído para build #${PREVIOUS_BUILD}"
