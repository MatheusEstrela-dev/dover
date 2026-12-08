# ⚡ DEPLOY RÁPIDO - Manda o Container para o Azure AGORA!

## 🎯 O QUE FAZER AGORA (ESCOLHA UMA OPÇÃO)

---

## 🚀 OPÇÃO 1: Deploy Manual (MAIS RÁPIDO - 5 minutos)

### Passo 1: Fazer Login no ACR

```powershell
# Abra o PowerShell e execute:
docker login apidover.azurecr.io
```

**Credenciais:** Pegue no Portal Azure:
1. Acesse https://portal.azure.com
2. Busque "apidover" (Container Registry)
3. Vá em "Access keys"
4. Copie username e password

### Passo 2: Push do Container Atual

O container **88bde036b71e** está rodando agora. Vou fazer commit e push dele:

```powershell
# Commit do container em execução
docker commit 88bde036b71e apidover.azurecr.io/dover-frontend:now

# Push para Azure
docker push apidover.azurecr.io/dover-frontend:now
```

### Passo 3: Atualizar Web App

**No Portal Azure:**
1. Vá em **"doversite"** (Web App)
2. Clique em **"Deployment Center"**
3. Configure:
   - Registry: `apidover`
   - Image: `dover-frontend`
   - Tag: `now`
4. Clique em **"Save"**
5. Clique em **"Restart"** no topo

**Aguarde 2-3 minutos e acesse:** https://doversite.azurewebsites.net

---

## 🔧 OPÇÃO 2: Build Otimizado (MELHOR - 10 minutos)

Usa a imagem otimizada com NGINX (menor e mais rápida):

### Passo 1: Build da Imagem Otimizada

```powershell
cd C:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\frontend

docker build --target serve -t apidover.azurecr.io/dover-frontend:latest .
```

**Aguarde 3-5 minutos** para o build completar.

### Passo 2: Login e Push

```powershell
# Login no ACR
docker login apidover.azurecr.io
# [Digite username e password do Portal Azure]

# Push da imagem
docker push apidover.azurecr.io/dover-frontend:latest
```

### Passo 3: Configurar Web App

**No Portal Azure:**
1. Vá em **"doversite"** (Web App)
2. **"Deployment Center"**:
   - Registry: `apidover`
   - Image: `dover-frontend`
   - Tag: `latest`
   - Save
3. **"Configuration"** → **"Application settings"**:
   - Adicione: `WEBSITES_PORT` = `80`
   - Save
4. **Restart** o Web App

**Aguarde 2-3 minutos** e acesse: https://doversite.azurewebsites.net

---

## 🤖 OPÇÃO 3: GitHub Actions (AUTOMÁTICO)

Para ter deploy automático sempre que fizer push:

### Configure o Secret no GitHub

1. **Baixar Publish Profile:**
   - Portal Azure → doversite → Get publish profile
   - Salve o arquivo `.PublishSettings`

2. **Adicionar no GitHub:**
   - https://github.com/seu-usuario/DOVER/settings/secrets/actions
   - New secret: `AZURE_WEBAPP_PUBLISH_PROFILE`
   - Cole TODO o conteúdo do arquivo

3. **Fazer Push:**
```bash
git add .
git commit -m "Deploy Azure"
git push origin dev
```

Vá em **Actions** no GitHub e acompanhe o deploy!

---

## 🎯 QUAL OPÇÃO ESCOLHER?

| Opção | Tempo | Vantagens | Desvantagens |
|-------|-------|-----------|--------------|
| **1 - Manual Rápido** | 5 min | ⚡ Mais rápido | Container grande (1.17GB) |
| **2 - Build Otimizado** | 10 min | 🚀 Melhor performance, menor tamanho | Demora mais |
| **3 - GitHub Actions** | 15 min inicial | 🤖 Automático depois | Setup inicial |

**RECOMENDAÇÃO:**
- **Agora:** Use Opção 1 para testar rápido
- **Depois:** Configure Opção 3 para deploys automáticos

---

## 📊 Status Atual

| Item | Status |
|------|--------|
| Container local | ✅ Rodando (88bde036b71e) |
| Dockerfile corrigido | ✅ Pronto para build |
| ACR configurado | ✅ apidover.azurecr.io |
| Web App criado | ✅ doversite.azurewebsites.net |
| GitHub Actions | ✅ Workflow criado |

---

## 🆘 Problemas?

### Erro ao fazer push

**Solução:** Habilite Admin no ACR:
1. Portal Azure → apidover → Access keys
2. Ative "Admin user"
3. Tente novamente

### Site mostra erro

1. **Aguarde 2-3 minutos** (Azure está iniciando)
2. Verifique logs: Web App → Log stream
3. Verifique porta: Configuration → `WEBSITES_PORT=80`

### Build falha

Execute:
```bash
git pull origin dev
cd codigofonte/frontend
npm run build
```

Se compilar localmente, o Docker também vai funcionar.

---

## 📚 Documentação Completa

- 📖 [Deploy Manual Detalhado](DEPLOY_MANUAL_AZURE.md)
- 🚀 [Quick Start (8 min)](QUICKSTART_AZURE.md)
- 📖 [Guia Completo](AZURE_DEPLOY_GUIDE.md)
- 🐳 [Deploy via Docker](AZURE_DOCKER_DEPLOY.md)

---

## ✅ Depois do Deploy

Verifique se está tudo funcionando:

```bash
# Testar frontend
curl https://doversite.azurewebsites.net

# Testar backend
curl https://apidover.azurewebsites.net/health

# Ver logs
# Portal Azure → doversite → Log stream
```

---

**🎉 Boa sorte com o deploy!**

**Versão:** 1.0.0
**Data:** 09/11/2025
