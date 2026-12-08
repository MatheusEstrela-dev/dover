# 🚀 Jenkins CI/CD + Sistema de Backup - Projeto Dover

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [Arquitetura](#arquitetura)
- [Componentes](#componentes)
- [Setup no Azure](#setup-no-azure)
- [Configuração Local](#configuração-local)
- [Pipeline CI/CD](#pipeline-cicd)
- [Sistema de Backup](#sistema-de-backup)
- [Monitoramento](#monitoramento)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

Sistema completo de CI/CD com Jenkins para automatizar builds, testes, deploys e backups do Projeto Dover.

### Funcionalidades

- ✅ **CI/CD Automático**: Build, test e deploy automatizados
- ✅ **Backup Automático**: Containers, volumes, databases e código
- ✅ **Rollback Automático**: Volta versão anterior em caso de falha
- ✅ **Azure Integration**: Deploy direto para Azure Web Apps
- ✅ **Monitoramento**: Logs e métricas de deployment
- ✅ **Segurança**: Credenciais seguras com Jenkins Credentials

---

## 🏗️ Arquitetura

```
┌──────────────────────────────────────────────────────────────┐
│                     JENKINS SERVER (Azure VM)                 │
│                                                                │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────┐          │
│  │  Jenkins   │  │   Backup    │  │  PostgreSQL  │          │
│  │   Master   │──│   Service   │──│   Metadata   │          │
│  │  (Port 8080│  │   (Cron)    │  │   Database   │          │
│  └────────────┘  └─────────────┘  └──────────────┘          │
│        │                │                                      │
│        │                └─────> Azure Blob Storage            │
│        │                                                       │
│        └────────────────────────────────────────────────────┐│
│                                                              ││
└──────────────────────────────────────────────────────────────┘│
                                                                │
                         ┌──────────────────────────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────────┐
        │         BUILD & DEPLOY PIPELINE         │
        │                                         │
        │  1. Checkout Code (GitHub)              │
        │  2. Build Docker Images                 │
        │  3. Run Tests                           │
        │  4. Push to Azure Container Registry    │
        │  5. Deploy to Azure Web Apps            │
        │  6. Health Check                        │
        │  7. Backup                              │
        └────────────────────────────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────────┐
        │           AZURE RESOURCES               │
        │                                         │
        │  • ACR (apidover.azurecr.io)           │
        │  • Web App Frontend (doversite)        │
        │  • Web App Backend (apidover)          │
        │  • Blob Storage (backups)              │
        └────────────────────────────────────────┘
```

---

## 📦 Componentes

### 1. Jenkins Server

**Container:** `dover-jenkins`
- **Imagem Base:** jenkins/jenkins:lts-jdk17
- **Porta:** 8080 (Web UI), 50000 (Agents)
- **Volumes:** jenkins_home (persistência)
- **Ferramentas:**
  - Docker CLI
  - Azure CLI
  - Docker Compose
  - Git

### 2. Backup Service

**Container:** `dover-backup`
- **Imagem:** alpine:latest
- **Scheduler:** Cron (diário às 2h AM)
- **Storage:** Local + Azure Blob
- **Retenção:** 30 dias (configurável)

### 3. MongoDB

**Container:** `dover-backup-db`
- **Porta:** 27017
- **Database:** backups
- **Versão:** MongoDB 7
- **Função:** Armazenar metadados de backups e deployments

---

## ☁️ Setup no Azure

### Pré-requisitos

- Conta Azure ativa
- Azure CLI instalado localmente
- Acesso ao Portal Azure

### Passo 1: Criar VM para Jenkins

```bash
# 1. Criar Resource Group (se não existir)
az group create --name dover-rg --location eastus

# 2. Criar Virtual Machine
az vm create \
  --resource-group dover-rg \
  --name jenkins-server \
  --image Ubuntu2204 \
  --size Standard_D2s_v3 \
  --admin-username azureuser \
  --generate-ssh-keys \
  --public-ip-sku Standard

# 3. Abrir portas
az vm open-port --resource-group dover-rg --name jenkins-server --port 8080 --priority 1001
az vm open-port --resource-group dover-rg --name jenkins-server --port 50000 --priority 1002

# 4. Obter IP público
az vm show -d --resource-group dover-rg --name jenkins-server --query publicIps -o tsv
```

### Passo 2: Instalar Docker na VM

```bash
# Conectar na VM
ssh azureuser@<IP_PUBLICO>

# Atualizar sistema
sudo apt-get update
sudo apt-get upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Adicionar usuário ao grupo docker
sudo usermod -aG docker $USER

# Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Reiniciar sessão
exit
```

### Passo 3: Criar Azure Storage para Backups

```bash
# Criar Storage Account
az storage account create \
  --name doverbackupstorage \
  --resource-group dover-rg \
  --location eastus \
  --sku Standard_LRS

# Criar container de backups
az storage container create \
  --name dover-backups \
  --account-name doverbackupstorage

# Obter chave de acesso
az storage account keys list \
  --resource-group dover-rg \
  --account-name doverbackupstorage \
  --query '[0].value' -o tsv
```

### Passo 4: Criar Service Principal para Azure

```bash
# Criar Service Principal
az ad sp create-for-rbac \
  --name dover-jenkins-sp \
  --role contributor \
  --scopes /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/dover-rg

# Salvar output:
# {
#   "appId": "xxxxx",          # CLIENT_ID
#   "password": "xxxxx",       # CLIENT_SECRET
#   "tenant": "xxxxx"          # TENANT_ID
# }
```

---

## 💻 Configuração Local

### Passo 1: Clonar Repositório na VM

```bash
# Na VM Jenkins
cd ~
git clone https://github.com/seu-usuario/DOVER.git
cd DOVER/jenkins
```

### Passo 2: Configurar Variáveis de Ambiente

```bash
# Criar arquivo .env
cat > .env <<EOF
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=your_secure_password
MONGO_BACKUP_PASSWORD=<MONGO_BACKUP_PASSWORD>
MONGO_INITDB_DATABASE=backups

# Azure Storage
AZURE_STORAGE_ACCOUNT=doverbackupstorage
AZURE_STORAGE_KEY=<chave_obtida_no_passo_3>

# Backup
BACKUP_RETENTION_DAYS=30
AZURE_UPLOAD=true
EOF
```

### Passo 3: Iniciar Jenkins

```bash
# Subir serviços
docker-compose up -d

# Ver logs
docker-compose logs -f jenkins

# Obter senha inicial do Jenkins
docker exec dover-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

### Passo 4: Configurar Jenkins (Interface Web)

1. **Acessar:** `http://<IP_PUBLICO>:8080`
2. **Senha inicial:** Use a senha obtida no passo anterior
3. **Install suggested plugins**
4. **Criar usuário admin**

### Passo 5: Configurar Credenciais no Jenkins

#### 5.1 Azure Container Registry

1. **Dashboard** → **Manage Jenkins** → **Credentials**
2. **Add Credentials:**
   - **Kind:** Username with password
   - **ID:** `azure-acr-credentials`
   - **Username:** `APIDOVER`
   - **Password:** `<AZURE_REGISTRY_PASSWORD>`

#### 5.2 Azure Service Principal

1. **Add Credentials:**
   - **Kind:** Secret text
   - **ID:** `azure-sp-credentials`
   - **Secret:** Colar JSON do Service Principal

### Passo 6: Criar Pipeline Job

1. **New Item** → **Pipeline**
2. **Nome:** `Dover-Deploy`
3. **Pipeline:**
   - **Definition:** Pipeline script from SCM
   - **SCM:** Git
   - **Repository URL:** `https://github.com/seu-usuario/DOVER.git`
   - **Script Path:** `Jenkinsfile`
4. **Save**

---

## 🔄 Pipeline CI/CD

### Fluxo Completo

```
┌─────────────────┐
│  1. Preparação  │ ← Checkout código, limpar workspace
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Backup       │ ← Backup pré-deploy
│    Pré-Deploy   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. Build        │ ← Build Frontend + Backend
│    (Parallel)   │   Docker images
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 4. Test         │ ← Testes automatizados
│    (Parallel)   │   Frontend + Backend
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 5. Push to ACR  │ ← Push imagens para Azure
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 6. Deploy       │ ← Deploy no Azure Web Apps
│    (only main)  │   Frontend + Backend
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 7. Health Check │ ← Verificar serviços
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 8. Backup       │ ← Backup pós-deploy
│    Pós-Deploy   │
└─────────────────┘
         │
         ▼ (se falhar)
┌─────────────────┐
│ 9. Rollback     │ ← Volta versão anterior
│    (automático) │
└─────────────────┘
```

### Executar Pipeline

#### Trigger Automático

Push para `main` ou `dev`:
```bash
git add .
git commit -m "Atualização"
git push origin main
```

#### Trigger Manual

1. Jenkins Dashboard → **Dover-Deploy**
2. **Build Now**

---

## 💾 Sistema de Backup

### Tipos de Backup

| Tipo | Quando | Descrição |
|------|--------|-----------|
| **scheduled** | Diário 2h AM | Backup automático agendado |
| **pre-deploy** | Antes do deploy | Backup de segurança |
| **post-deploy** | Após deploy bem-sucedido | Backup da versão deployada |

### O que é Backupado

1. **Containers Docker** (tar.gz)
   - dover-frontend
   - dover-backend
   - dover-mongo

2. **Volumes Docker** (tar.gz)
   - jenkins_home
   - dover_mongodb_data
   - dover_postgres_data

3. **Databases** (dump.gz)
   - MongoDB (mongodump)
   - PostgreSQL (pg_dumpall)

4. **Código e Configurações**
   - Git info
   - Dockerfiles
   - docker-compose.yml
   - .env (sem senhas)

5. **Logs**
   - Logs de todos os containers

### Restaurar Backup

```bash
# Listar backups disponíveis
ls -lh /var/jenkins_home/backups/

# Extrair backup
tar xzf scheduled_20231109_020000.tar.gz

# Restaurar volume específico
docker run --rm \
  -v jenkins_home:/data \
  -v $(pwd)/volumes:/backup \
  alpine \
  sh -c "cd /data && tar xzf /backup/jenkins_home.tar.gz"

# Restaurar MongoDB
docker cp databases/mongodb dover-mongo:/tmp/restore
docker exec dover-mongo mongorestore /tmp/restore --gzip
```

### Verificar Backups no Azure

```bash
# Listar backups no Azure Blob
az storage blob list \
  --container-name dover-backups \
  --account-name doverbackupstorage \
  --output table

# Download de backup
az storage blob download \
  --container-name dover-backups \
  --account-name doverbackupstorage \
  --name scheduled_20231109_020000.tar.gz \
  --file backup.tar.gz
```

---

## 📊 Monitoramento

### Logs do Jenkins

```bash
# Logs em tempo real
docker logs -f dover-jenkins

# Logs do backup service
docker logs -f dover-backup

# Logs do MongoDB
docker logs -f dover-backup-db
```

### Métricas de Backup

```javascript
// Conectar no MongoDB
docker exec -it dover-backup-db mongosh backups

// Ver últimos backups
db.backup_history.find().sort({ created_at: -1 }).limit(10).pretty()

// Ver últimos deployments
db.deployment_history.find().sort({ started_at: -1 }).limit(20).pretty()

// Tamanho total de backups por tipo
db.backup_history.aggregate([
  {
    $group: {
      _id: "$backup_type",
      total: { $sum: 1 },
      total_mb: { $sum: { $divide: ["$size_bytes", 1024 * 1024] } }
    }
  }
])

// Estatísticas de deployments por ambiente
db.deployment_history.aggregate([
  {
    $group: {
      _id: "$environment",
      total: { $sum: 1 },
      successful: {
        $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] }
      },
      failed: {
        $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] }
      }
    }
  }
])
```

### Dashboard Jenkins

Acesse: `http://<IP_PUBLICO>:8080/blue`

---

## 🐛 Troubleshooting

### Jenkins não inicia

```bash
# Verificar logs
docker logs dover-jenkins

# Verificar permissões
docker exec dover-jenkins ls -la /var/jenkins_home

# Reiniciar
docker-compose restart jenkins
```

### Backup falha

```bash
# Testar script manualmente
docker exec dover-backup /backup.sh scheduled

# Verificar espaço em disco
df -h

# Verificar credenciais Azure
az account show
```

### Deploy falha

```bash
# Ver logs do pipeline no Jenkins
# Verificar credenciais Azure
az login --service-principal \
  --username <APP_ID> \
  --password <PASSWORD> \
  --tenant <TENANT_ID>

# Testar push manual
docker push apidover.azurecr.io/dover-frontend:latest
```

---

## 📚 Próximos Passos

1. [ ] Configurar notificações (Slack/Email)
2. [ ] Adicionar testes automatizados
3. [ ] Implementar Blue-Green Deployment
4. [ ] Configurar métricas com Prometheus
5. [ ] Adicionar Grafana para dashboards

---

## 📞 Suporte

- **Logs:** `/var/jenkins_home/backups/`
- **Documentação Jenkins:** https://www.jenkins.io/doc/
- **Azure CLI:** https://docs.microsoft.com/cli/azure/

---

**Versão:** 1.0.0
**Data:** 09/11/2025
**Autor:** Dover Team
