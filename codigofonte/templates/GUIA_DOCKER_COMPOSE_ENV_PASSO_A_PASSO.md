# 🐳 GUIA PASSO A PASSO: Docker Compose + Variáveis de Ambiente + MongoDB Azure

## 📚 ÍNDICE

1. [Preparação Inicial](#1-preparação-inicial)
2. [Configuração do Arquivo .env](#2-configuração-do-arquivo-env)
3. [Docker Compose com Variáveis](#3-docker-compose-com-variáveis)
4. [Executando os Containers](#4-executando-os-containers)
5. [Populando o MongoDB Azure](#5-populando-o-mongodb-azure)
6. [Testando Queries GraphQL](#6-testando-queries-graphql)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. PREPARAÇÃO INICIAL

### 1.1 Estrutura do Projeto

```
Dover/
├── codigofonte/
│   ├── .env                    # ← Arquivo principal de configuração
│   ├── docker-compose.yml     # ← Configuração dos containers
│   ├── backend/
│   ├── frontend/
│   ├── mobile/
│   └── db/
```

### 1.2 Verificar Dependências

- ✅ Docker Desktop instalado
- ✅ Docker Compose funcionando
- ✅ Acesso ao MongoDB Azure

---

## 2. CONFIGURAÇÃO DO ARQUIVO .env

### 2.1 Criar Arquivo .env na Raiz

**Localização**: `codigofonte/.env`

```bash
# 🌍 VARIÁVEIS DE AMBIENTE - PROJETO DOVER

# ========== CONFIGURAÇÕES GERAIS ==========
PROJECT_NAME=Dover
ENVIRONMENT=development
DEBUG=true

# ========== PORTAS DOS SERVIÇOS ==========
API_PORT=8000
WEB_PORT=3000
MOBILE_PORT=19000
MONGO_PORT=27017

# ========== CONFIGURAÇÕES DO BACKEND/API ==========
FASTAPI_HOST=0.0.0.0
FASTAPI_PORT=8000
FASTAPI_RELOAD=true

# ========== CONFIGURAÇÕES DO BANCO DE DADOS ==========
# MongoDB Azure (CONFIGURAÇÃO PRINCIPAL)
MONGO_URI=mongodb+srv://<usuario>:<senha>@<seu-cluster>/
MONGODB_AZURE_URL=mongodb+srv://<usuario>:<senha>@<seu-cluster>/
MONGODB_AZURE_DATABASE=Dover

# MongoDB Local (para desenvolvimento local)
MONGODB_URL=mongodb://db:27017/dover_dev
MONGODB_DATABASE=dover_dev

# CONFIGURAÇÃO ATIVA (IMPORTANTE!)
DATABASE_TYPE=azure
# DATABASE_TYPE=local  # Descomente para usar MongoDB local

# ========== CONFIGURAÇÕES DO FRONTEND ==========
REACT_APP_API_URL=http://localhost:8000
REACT_APP_API_URL_DOCKER=http://backend:8000
REACT_APP_ENVIRONMENT=development
REACT_APP_DEBUG=true

# ========== CONFIGURAÇÕES DE DESENVOLVIMENTO ==========
CHOKIDAR_USEPOLLING=1
WATCHPACK_POLLING=true

# ========== SEGURANÇA ==========
JWT_SECRET_KEY=your-super-secret-jwt-key-here
CORS_ORIGINS=http://localhost:3000,http://localhost:19000
```

### 2.2 Verificar se Arquivo Foi Criado

```bash
# No PowerShell (Windows)
cd codigofonte
dir .env

# Deve mostrar:
# -a----        13/09/2025     17:35           2693 .env
```

---

## 3. DOCKER COMPOSE COM VARIÁVEIS

### 3.1 Como o Docker Compose Lê o .env

O arquivo `docker-compose.yml` está configurado assim:

```yaml
x-env: &default-env
  env_file:
    - ./.env # ← Lê o arquivo .env
  environment:
    - PROJECT_NAME=${PROJECT_NAME:-Dover}
    - ENVIRONMENT=${ENVIRONMENT:-development}
    - DEBUG=${DEBUG:-true}

services:
  backend:
    <<: *default-env # ← Herda as configurações
    environment:
      # Variáveis específicas do backend
      - DATABASE_TYPE=${DATABASE_TYPE:-azure}
      - MONGO_URI=${MONGO_URI}
      - MONGODB_AZURE_URL=${MONGODB_AZURE_URL}
      # ... outras variáveis
```

### 3.2 Sintaxe das Variáveis

- `${VARIAVEL}` - Usa valor do .env
- `${VARIAVEL:-default}` - Usa valor do .env ou default se não existir
- `"${VARIAVEL}"` - Para valores com espaços

---

## 4. EXECUTANDO OS CONTAINERS

### 4.1 Parar Containers Existentes (se houver)

```bash
cd codigofonte
docker-compose down
```

### 4.2 Verificar se Não Há Conflitos

```bash
docker ps -a
# Deve estar vazio ou sem containers com nomes dover-*
```

### 4.3 Iniciar Containers com Perfil Dev

```bash
docker-compose --profile dev up -d
```

**Saída esperada:**

```
[+] Running 8/8
 ✔ dover-backend              Built
 ✔ dover-frontend             Built
 ✔ dover-mobile               Built
 ✔ Volume "dover_mongo_data"  Created
 ✔ Container dover-db         Started
 ✔ Container dover-backend    Started
 ✔ Container dover-mobile     Started
 ✔ Container dover-frontend   Started
```

### 4.4 Verificar Status dos Containers

```bash
docker ps
```

**Deve mostrar:**

```
CONTAINER ID   IMAGE           STATUS         PORTS                    NAMES
xxxxxxxxxx     dover-backend   Up X minutes   0.0.0.0:8000->8000/tcp   dover-backend
xxxxxxxxxx     dover-frontend  Up X minutes   0.0.0.0:3000->3000/tcp   dover-frontend
xxxxxxxxxx     dover-mobile    Up X minutes   0.0.0.0:19000->19000/tcp dover-mobile
xxxxxxxxxx     mongo:7         Up X minutes   0.0.0.0:27017->27017/tcp dover-db
```

### 4.5 Verificar Logs do Backend

```bash
docker logs --tail 10 dover-backend
```

**Saída esperada (SUCESSO):**

```
INFO:     Started server process [8]
INFO:     Waiting for application startup.
🌍 Conectando ao MongoDB Azure Cosmos DB...
✅ Conectado ao MongoDB (azure) - Database: Dover
INFO:     Application startup complete.
```

**⚠️ ERRO Comum:**

```
🏠 Conectando ao MongoDB local...
❌ Erro ao conectar ao MongoDB: localhost:27017: Connection refused
```

**Solução**: Verificar se `DATABASE_TYPE=azure` no arquivo .env

---

## 5. POPULANDO O MONGODB AZURE

### 5.1 Executar Script de Migração

```bash
cd codigofonte/backend
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

**Saída esperada:**

```
🚀 INICIANDO MIGRAÇÃO E TESTE DO MODELO APRIMORADO
============================================================
🔌 Conectando ao MongoDB...
🌍 Conectando ao MongoDB Azure Cosmos DB...
✅ Conectado ao MongoDB (azure) - Database: Dover
✅ Conectado com sucesso!
🛒 Criando pedido de exemplo baseado no seu JSON...
✅ Pedido criado com ID: 68c5d8f2ec20d8dcee925527
📦 Criando pedidos adicionais para teste...
✅ Pedido PED-2025002 criado com valor R$ 1200.00
✅ Pedido PED-2025003 criado com valor R$ 2550.00
✅ Pedido PED-2025004 criado com valor R$ 800.00

📊 RESUMO DOS DADOS:
==================================================
📦 Total de pedidos: 4
🆕 Com número do pedido: 4
🏠 Com endereço de entrega: 4
💰 Valor total dos pedidos: R$ 5499.89

🎉 MIGRAÇÃO E TESTE CONCLUÍDOS COM SUCESSO!
```

### 5.2 Verificar se API Está Respondendo

```bash
curl http://localhost:8000/health
```

**Resposta esperada:**

```json
{
  "status": "healthy",
  "service": "dover-backend",
  "database": "mongodb-connected"
}
```

---

## 6. TESTANDO QUERIES GRAPHQL

### 6.1 Acessar GraphQL Playground

- **URL**: http://localhost:8000/graphql
- Interface visual para testar queries

### 6.2 Query Básica - Todos os Pedidos

```graphql
query TodosOsPedidos {
  orders {
    id
    numeroPedido
    idUsuario
    valorTotal
    status
    itens {
      nomeProduto
      quantidade
      precoUnitario
    }
    enderecoEntrega {
      rua
      cidade
      estado
      cep
    }
  }
}
```

**Resposta esperada:**

```json
{
  "data": {
    "orders": [
      {
        "id": "68c5d8f2ec20d8dcee925527",
        "numeroPedido": "PED-2025001",
        "idUsuario": "65e23c7b2e3f4a5b6c7d8e9f",
        "valorTotal": 949.89,
        "status": "Processando",
        "itens": [
          {
            "nomeProduto": "Teclado Mecânico HyperX Alloy Origins Core",
            "quantidade": 1,
            "precoUnitario": 599.9
          }
        ],
        "enderecoEntrega": {
          "rua": "Rua das Flores, 123",
          "cidade": "Belo Horizonte",
          "estado": "MG",
          "cep": "30123-456"
        }
      }
    ]
  }
}
```

### 6.3 Query por Número do Pedido

```graphql
query PedidoEspecifico {
  pedidoPorNumero(numeroPedido: "PED-2025001") {
    id
    numeroPedido
    valorTotal
    status
    itens {
      nomeProduto
      quantidade
    }
  }
}
```

### 6.4 Query por Cidade

```graphql
query PedidosPorCidade {
  pedidosPorCidade(cidade: "Belo Horizonte") {
    numeroPedido
    valorTotal
    status
    enderecoEntrega {
      rua
      cep
    }
  }
}
```

---

## 7. TROUBLESHOOTING

### 7.1 Problema: ERR_EMPTY_RESPONSE em localhost:8000

**Diagnóstico:**

```bash
docker logs --tail 20 dover-backend
```

**Soluções:**

#### A) Container não está rodando

```bash
docker ps | grep dover-backend
# Se vazio, reiniciar:
docker-compose --profile dev up -d
```

#### B) Tentando conectar MongoDB local

**Sintoma nos logs:**

```
🏠 Conectando ao MongoDB local...
❌ Erro ao conectar ao MongoDB: localhost:27017: Connection refused
```

**Solução:**

```bash
# Verificar arquivo .env
cat .env | grep DATABASE_TYPE
# Deve mostrar: DATABASE_TYPE=azure

# Se não, corrigir:
# Edite o arquivo .env e mude para:
DATABASE_TYPE=azure

# Reiniciar container:
docker restart dover-backend
```

### 7.2 Problema: Query retorna lista vazia

**Diagnóstico:**

```bash
# Verificar se dados existem
docker exec -it dover-backend python -c "
import asyncio
from app.database import connect_to_mongo
from app.models import Order

async def check():
    await connect_to_mongo()
    count = await Order.count()
    print(f'Total de pedidos: {count}')

asyncio.run(check())
"
```

**Solução:**

```bash
# Executar script de migração novamente
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### 7.3 Problema: Arquivo .env não existe

**Sintoma:**

- Container não carrega variáveis
- Usa valores padrão

**Solução:**

```bash
cd codigofonte
# Se existe environment.env:
copy environment.env .env

# Ou criar manualmente com o conteúdo do item 2.1
```

### 7.4 Problema: Conflito de nomes de containers

**Sintoma:**

```
Error: The container name "/dover-backend" is already in use
```

**Solução:**

```bash
# Parar todos os containers
docker stop $(docker ps -q)

# Remover containers órfãos
docker container prune

# Reiniciar
docker-compose --profile dev up -d
```

---

## 8. COMANDOS ÚTEIS DE REFERÊNCIA

### 8.1 Gerenciamento de Containers

```bash
# Iniciar projeto
docker-compose --profile dev up -d

# Parar projeto
docker-compose down

# Reiniciar um serviço específico
docker restart dover-backend

# Ver logs em tempo real
docker-compose logs -f backend

# Executar comando dentro do container
docker exec -it dover-backend bash
```

### 8.2 Verificações Rápidas

```bash
# Status dos containers
docker ps

# Logs do backend
docker logs dover-backend

# Teste de conectividade
curl http://localhost:8000/health

# Verificar arquivo .env
cat .env | grep DATABASE_TYPE
```

### 8.3 Limpeza do Ambiente

```bash
# Parar tudo e limpar
docker-compose down
docker system prune -f

# Reconstruir do zero
docker-compose --profile dev up -d --build
```

---

## 9. ARQUIVOS DE CONFIGURAÇÃO IMPORTANTES

### 9.1 Estrutura de Arquivos

```
codigofonte/
├── .env                           # ← Configurações principais
├── docker-compose.yml            # ← Orquestração dos containers
├── backend/
│   ├── app/
│   │   ├── database.py           # ← Conexão com MongoDB
│   │   ├── models.py             # ← Modelos de dados
│   │   └── graphql_schema.py     # ← Schema GraphQL
│   ├── migrar_pedidos_aprimorados.py  # ← Script de dados
│   └── Dockerfile
├── frontend/
│   └── Dockerfile
└── mobile/
    └── Dockerfile
```

### 9.2 Variáveis Mais Importantes

```bash
# Conexão com banco
DATABASE_TYPE=azure              # ← CRUCIAL!
MONGO_URI=mongodb+srv://...      # ← String de conexão Azure

# Portas
API_PORT=8000                    # Backend
WEB_PORT=3000                    # Frontend
MOBILE_PORT=19000               # Mobile

# Ambiente
ENVIRONMENT=development          # Modo de desenvolvimento
DEBUG=true                      # Debug ativado
```

---

## 10. CHECKLIST FINAL

### ✅ Verificação Completa

- [ ] **Arquivo .env criado** em `codigofonte/.env`
- [ ] **DATABASE_TYPE=azure** configurado
- [ ] **MONGO_URI** com string de conexão Azure válida
- [ ] **Containers rodando** (`docker ps` mostra 4 containers)
- [ ] **Backend conectado** (logs mostram "✅ Conectado ao MongoDB (azure)")
- [ ] **API respondendo** (`curl http://localhost:8000/health` retorna 200)
- [ ] **Dados criados** (script de migração executado com sucesso)
- [ ] **GraphQL funcionando** (http://localhost:8000/graphql acessível)
- [ ] **Queries retornam dados** (não mais listas vazias)

### 🎯 Resultado Final

Após seguir este guia, você terá:

- ✅ Docker Compose lendo variáveis do arquivo .env
- ✅ Backend conectado ao MongoDB Azure
- ✅ Dados de exemplo populados
- ✅ Queries GraphQL funcionando
- ✅ API totalmente operacional

---

**💡 DICA FINAL**: Mantenha este guia como referência. Sempre que tiver problemas, volte aos passos de troubleshooting (item 7) para diagnóstico rápido!
