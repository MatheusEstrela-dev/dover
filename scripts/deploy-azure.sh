#!/bin/bash

# 🚀 Script de Deploy Rápido para Azure
# Dover Frontend Deployment Script
# Versão: 1.0.0

set -e  # Parar em caso de erro

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
RESOURCE_GROUP="dover-rg"
WEBAPP_NAME="doversite"
ACR_NAME="doverregistry"
IMAGE_NAME="dover-frontend"
LOCATION="eastus"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Dover Frontend - Azure Deploy Script ${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Função para verificar se comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verificar pré-requisitos
echo -e "${YELLOW}📋 Verificando pré-requisitos...${NC}"

if ! command_exists az; then
    echo -e "${RED}❌ Azure CLI não encontrado. Instale: https://aka.ms/azure-cli${NC}"
    exit 1
fi

if ! command_exists docker; then
    echo -e "${RED}❌ Docker não encontrado. Instale: https://www.docker.com/${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Pré-requisitos verificados${NC}\n"

# Login no Azure
echo -e "${YELLOW}🔐 Verificando login no Azure...${NC}"
if ! az account show &>/dev/null; then
    echo -e "${YELLOW}Fazendo login no Azure...${NC}"
    az login
fi

SUBSCRIPTION=$(az account show --query name -o tsv)
echo -e "${GREEN}✅ Logado na subscription: ${SUBSCRIPTION}${NC}\n"

# Perguntar o que fazer
echo -e "${BLUE}Escolha uma opção:${NC}"
echo "1) Deploy completo (criar ACR + Web App + Deploy)"
echo "2) Apenas build e push da imagem"
echo "3) Apenas atualizar Web App"
echo "4) Ver logs do Web App"
read -p "Opção (1-4): " OPTION

case $OPTION in
    1)
        echo -e "\n${YELLOW}🏗️  Iniciando deploy completo...${NC}\n"

        # Criar Resource Group
        echo -e "${YELLOW}📦 Criando Resource Group...${NC}"
        az group create --name $RESOURCE_GROUP --location $LOCATION --output none
        echo -e "${GREEN}✅ Resource Group criado${NC}\n"

        # Criar ACR
        echo -e "${YELLOW}🐳 Criando Azure Container Registry...${NC}"
        if ! az acr show --name $ACR_NAME --resource-group $RESOURCE_GROUP &>/dev/null; then
            az acr create \
                --resource-group $RESOURCE_GROUP \
                --name $ACR_NAME \
                --sku Basic \
                --admin-enabled true \
                --output none
            echo -e "${GREEN}✅ ACR criado${NC}\n"
        else
            echo -e "${GREEN}✅ ACR já existe${NC}\n"
        fi

        # Build e Push
        echo -e "${YELLOW}🔨 Building Docker image...${NC}"
        cd ../codigofonte/frontend
        az acr build \
            --registry $ACR_NAME \
            --image $IMAGE_NAME:latest \
            --image $IMAGE_NAME:$(date +%Y%m%d-%H%M%S) \
            --target serve \
            --file Dockerfile \
            .
        echo -e "${GREEN}✅ Imagem buildada e pushed${NC}\n"

        # Criar App Service Plan
        echo -e "${YELLOW}📱 Criando App Service Plan...${NC}"
        if ! az appservice plan show --name dover-plan --resource-group $RESOURCE_GROUP &>/dev/null; then
            az appservice plan create \
                --name dover-plan \
                --resource-group $RESOURCE_GROUP \
                --is-linux \
                --sku B1 \
                --output none
            echo -e "${GREEN}✅ App Service Plan criado${NC}\n"
        else
            echo -e "${GREEN}✅ App Service Plan já existe${NC}\n"
        fi

        # Criar Web App
        echo -e "${YELLOW}🌐 Criando Web App...${NC}"
        ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username -o tsv)
        ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value -o tsv)

        if ! az webapp show --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP &>/dev/null; then
            az webapp create \
                --resource-group $RESOURCE_GROUP \
                --plan dover-plan \
                --name $WEBAPP_NAME \
                --deployment-container-image-name ${ACR_NAME}.azurecr.io/${IMAGE_NAME}:latest \
                --output none

            az webapp config container set \
                --name $WEBAPP_NAME \
                --resource-group $RESOURCE_GROUP \
                --docker-custom-image-name ${ACR_NAME}.azurecr.io/${IMAGE_NAME}:latest \
                --docker-registry-server-url https://${ACR_NAME}.azurecr.io \
                --docker-registry-server-user $ACR_USERNAME \
                --docker-registry-server-password $ACR_PASSWORD \
                --output none

            az webapp config appsettings set \
                --name $WEBAPP_NAME \
                --resource-group $RESOURCE_GROUP \
                --settings WEBSITES_PORT=80 \
                --output none

            echo -e "${GREEN}✅ Web App criado e configurado${NC}\n"
        else
            echo -e "${GREEN}✅ Web App já existe, atualizando...${NC}\n"
            az webapp config container set \
                --name $WEBAPP_NAME \
                --resource-group $RESOURCE_GROUP \
                --docker-custom-image-name ${ACR_NAME}.azurecr.io/${IMAGE_NAME}:latest \
                --output none

            az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP --output none
        fi

        echo -e "\n${GREEN}========================================${NC}"
        echo -e "${GREEN}✅ Deploy completo!${NC}"
        echo -e "${GREEN}========================================${NC}"
        echo -e "${BLUE}🌐 Site: ${GREEN}https://${WEBAPP_NAME}.azurewebsites.net${NC}"
        echo -e "${BLUE}📊 Portal: ${GREEN}https://portal.azure.com${NC}\n"
        ;;

    2)
        echo -e "\n${YELLOW}🔨 Building e pushing imagem...${NC}\n"
        cd ../codigofonte/frontend

        az acr login --name $ACR_NAME

        az acr build \
            --registry $ACR_NAME \
            --image $IMAGE_NAME:latest \
            --image $IMAGE_NAME:$(date +%Y%m%d-%H%M%S) \
            --target serve \
            --file Dockerfile \
            .

        echo -e "\n${GREEN}✅ Imagem atualizada no ACR${NC}\n"
        ;;

    3)
        echo -e "\n${YELLOW}🔄 Atualizando Web App...${NC}\n"

        az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP --output none

        echo -e "${GREEN}✅ Web App reiniciado${NC}"
        echo -e "${BLUE}🌐 Site: ${GREEN}https://${WEBAPP_NAME}.azurewebsites.net${NC}\n"
        ;;

    4)
        echo -e "\n${YELLOW}📋 Logs do Web App:${NC}\n"
        az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
        ;;

    *)
        echo -e "${RED}❌ Opção inválida${NC}"
        exit 1
        ;;
esac

echo -e "${GREEN}🎉 Processo concluído!${NC}\n"
