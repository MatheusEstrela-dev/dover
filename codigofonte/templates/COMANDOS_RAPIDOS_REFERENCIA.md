# ⚡ COMANDOS RÁPIDOS - REFERÊNCIA DOVER

## 🚀 INÍCIO RÁPIDO (5 MINUTOS)

### 1. Configurar Ambiente

```bash
# Ir para pasta do projeto
cd codigofonte

# Criar .env (se não existir)
copy environment.env .env

# Verificar configuração principal
cat .env | grep DATABASE_TYPE
# Deve mostrar: DATABASE_TYPE=azure
```

### 2. Iniciar Containers

```bash
# Iniciar todos os serviços
docker-compose --profile dev up -d

# Verificar se subiram
docker ps
```

### 3. Popular Banco com Dados

```bash
# Executar script de migração
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### 4. Testar API

```bash
# Teste básico
curl http://localhost:8000/health

# Acessar GraphQL
# http://localhost:8000/graphql
```

---

## 🐳 DOCKER COMMANDS

### Gerenciamento Básico

```bash
# Iniciar projeto
docker-compose --profile dev up -d

# Parar projeto
docker-compose down

# Reiniciar um serviço
docker restart dover-backend

# Ver status
docker ps
```

### Logs e Debug

```bash
# Logs de um container
docker logs dover-backend

# Logs em tempo real
docker logs -f dover-backend

# Últimas 20 linhas
docker logs --tail 20 dover-backend

# Logs de todos os serviços
docker-compose logs -f
```

### Executar Comandos

```bash
# Executar script Python
docker exec -it dover-backend python script.py

# Entrar no container
docker exec -it dover-backend bash

# Executar comando específico
docker exec dover-backend ls -la
```

### Limpeza

```bash
# Parar e remover containers
docker-compose down

# Limpar containers órfãos
docker container prune

# Limpar imagens não utilizadas
docker image prune

# Limpeza completa (CUIDADO!)
docker system prune -a
```

---

## 🔍 TROUBLESHOOTING RÁPIDO

### API Não Responde (ERR_EMPTY_RESPONSE)

```bash
# 1. Verificar se container está rodando
docker ps | grep dover-backend

# 2. Ver logs do backend
docker logs --tail 10 dover-backend

# 3. Se não estiver rodando, reiniciar
docker-compose --profile dev up -d

# 4. Verificar saúde da API
curl http://localhost:8000/health
```

### MongoDB Não Conecta

```bash
# 1. Verificar configuração
cat .env | grep DATABASE_TYPE

# 2. Ver logs de conexão
docker logs dover-backend | grep -i mongo

# 3. Se DATABASE_TYPE=local, mudar para azure
# Editar .env: DATABASE_TYPE=azure

# 4. Reiniciar container
docker restart dover-backend
```

### Query Retorna Lista Vazia

```bash
# 1. Verificar se há dados
docker exec -it dover-backend python -c "
import asyncio
from app.database import connect_to_mongo
from app.models import Order

async def check():
    await connect_to_mongo()
    count = await Order.count()
    print(f'Pedidos: {count}')

asyncio.run(check())
"

# 2. Se count = 0, popular dados
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### Container Não Inicia

```bash
# 1. Ver erro específico
docker-compose --profile dev up

# 2. Verificar conflitos de nome
docker ps -a | grep dover

# 3. Remover containers conflitantes
docker rm -f $(docker ps -aq --filter name=dover)

# 4. Tentar novamente
docker-compose --profile dev up -d
```

---

## 📊 QUERIES GRAPHQL ESSENCIAIS

### Acessar Playground

```
URL: http://localhost:8000/graphql
```

### Query 1: Todos os Pedidos

```graphql
query {
  orders {
    id
    numeroPedido
    valorTotal
    status
    itens {
      nomeProduto
      quantidade
      precoUnitario
    }
  }
}
```

### Query 2: Pedido Específico

```graphql
query {
  pedidoPorNumero(numeroPedido: "PED-2025001") {
    numeroPedido
    valorTotal
    status
    enderecoEntrega {
      cidade
      estado
    }
  }
}
```

### Query 3: Pedidos por Cidade

```graphql
query {
  pedidosPorCidade(cidade: "Belo Horizonte") {
    numeroPedido
    valorTotal
    status
  }
}
```

---

## 🔧 VARIÁVEIS DE AMBIENTE CRÍTICAS

### Arquivo: codigofonte/.env

```bash
# PRINCIPAL - Tipo de banco
DATABASE_TYPE=azure

# CONEXÃO AZURE
MONGO_URI=mongodb+srv://<usuario>:<senha>@<seu-cluster>/

# PORTAS
API_PORT=8000
WEB_PORT=3000
MOBILE_PORT=19000
```

### Verificar Configurações

```bash
# Ver todas as variáveis importantes
cat .env | grep -E "DATABASE_TYPE|MONGO_URI|API_PORT"

# Verificar se container carregou
docker exec dover-backend env | grep DATABASE_TYPE
```

---

## 📁 ESTRUTURA DE ARQUIVOS

### Arquivos Importantes

```
codigofonte/
├── .env                              # ← Configurações principais
├── docker-compose.yml               # ← Orquestração containers
├── backend/
│   ├── migrar_pedidos_aprimorados.py # ← Script popular dados
│   └── app/
│       ├── database.py               # ← Conexão MongoDB
│       ├── models.py                 # ← Modelos dados
│       └── graphql_schema.py         # ← Schema GraphQL
└── templates/                        # ← Guias e documentação
```

### Verificar Arquivos

```bash
# Verificar se .env existe
ls -la codigofonte/.env

# Ver conteúdo do .env
cat codigofonte/.env

# Verificar scripts
ls -la codigofonte/backend/*.py
```

---

## 🎯 ENDPOINTS DISPONÍVEIS

### Backend (API)

- **Root**: http://localhost:8000/
- **Health**: http://localhost:8000/health
- **Docs**: http://localhost:8000/docs
- **GraphQL**: http://localhost:8000/graphql

### Frontend

- **React App**: http://localhost:3000/

### Mobile

- **Expo Dev**: http://localhost:19000/

### Testes Rápidos

```bash
# Testar backend
curl http://localhost:8000/health

# Testar GraphQL (deve retornar HTML)
curl http://localhost:8000/graphql
```

---

## 🚨 SITUAÇÕES DE EMERGÊNCIA

### Reset Completo

```bash
# 1. Parar tudo
docker-compose down

# 2. Limpar containers
docker container prune -f

# 3. Limpar volumes (CUIDADO: perde dados locais)
docker volume prune -f

# 4. Reconstruir
docker-compose --profile dev up -d --build

# 5. Popular dados novamente
docker exec -it dover-backend python migrar_pedidos_aprimorados.py
```

### Backup Rápido dos Dados

```bash
# Exportar dados do MongoDB Azure (via container)
docker exec dover-backend python -c "
import asyncio
from app.database import connect_to_mongo
from app.models import Order
import json

async def backup():
    await connect_to_mongo()
    orders = await Order.find_all().to_list()
    with open('backup_orders.json', 'w') as f:
        json.dump([order.dict() for order in orders], f, indent=2, default=str)
    print('Backup salvo em backup_orders.json')

asyncio.run(backup())
"
```

### Restaurar Configuração Padrão

```bash
# Se .env foi corrompido, recriar:
cd codigofonte
copy environment.env .env

# Verificar se ficou correto:
cat .env | grep DATABASE_TYPE
```

---

## 📋 CHECKLIST FINAL

### Antes de Começar

- [ ] Docker Desktop rodando
- [ ] Pasta codigofonte/.env existe
- [ ] DATABASE_TYPE=azure no .env

### Depois de Iniciar

- [ ] 4 containers rodando (`docker ps`)
- [ ] Backend conectado ao Azure (logs)
- [ ] API respondendo (`curl localhost:8000/health`)
- [ ] Dados populados (script executado)
- [ ] GraphQL acessível (http://localhost:8000/graphql)

### Se Algo Der Errado

1. Ver logs: `docker logs dover-backend`
2. Verificar .env: `cat .env | grep DATABASE_TYPE`
3. Reiniciar: `docker restart dover-backend`
4. Reset completo se necessário

---

**💡 DICA**: Salve este arquivo como referência rápida. Todos os comandos aqui são testados e funcionam!
