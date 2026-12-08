# 🛒 Como Buscar Pedidos no MongoDB Azure - GUIA PRÁTICO

## 🚀 PASSO A PASSO RÁPIDO

### 1️⃣ Iniciar a API

```bash
cd codigofonte/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2️⃣ Abrir GraphQL Playground

- Acesse: **http://localhost:8000/graphql**
- Interface visual para fazer queries

### 3️⃣ Copiar e Colar a Query

```graphql
query {
  orders {
    id
    userId
    products
    totalAmount
    status
    createdAt
    updatedAt
  }
}
```

### 4️⃣ Executar

- Clique no botão ▶️ (Play)
- Ou pressione `Ctrl + Enter`

## 📋 QUERIES DISPONÍVEIS

### ✅ Todos os Pedidos

```graphql
query {
  orders {
    id
    userId
    totalAmount
    status
    createdAt
  }
}
```

### ✅ Pedido por ID

```graphql
query {
  order(id: "SEU_ID_AQUI") {
    id
    userId
    totalAmount
    status
    products
  }
}
```

### ✅ Pedidos por Status

```graphql
query {
  ordersByStatus(status: "pending") {
    id
    userId
    totalAmount
    status
    createdAt
  }
}
```

### ✅ Pedidos de um Usuário

```graphql
query {
  ordersByUser(userId: "ID_DO_USUARIO") {
    id
    totalAmount
    status
    createdAt
  }
}
```

### ✅ Pedidos por Faixa de Valor

```graphql
query {
  ordersByAmountRange(minAmount: 100.0, maxAmount: 1000.0) {
    id
    userId
    totalAmount
    status
  }
}
```

## 🧪 TESTAR RAPIDAMENTE

### Opção 1: Script Automático

```bash
cd codigofonte/backend
python testar_pedidos.py
```

### Opção 2: cURL

```bash
curl -X POST http://localhost:8000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ orders { id userId totalAmount status } }"}'
```

## 📊 EXEMPLO DE RESPOSTA

```json
{
  "data": {
    "orders": [
      {
        "id": "64f1234567890abcdef12345",
        "userId": "64f1234567890abcdef11111",
        "totalAmount": 299.9,
        "status": "completed",
        "createdAt": "2024-01-15T10:30:00"
      },
      {
        "id": "64f1234567890abcdef12346",
        "userId": "64f1234567890abcdef22222",
        "totalAmount": 150.5,
        "status": "pending",
        "createdAt": "2024-01-16T14:20:00"
      }
    ]
  }
}
```

## 🔧 RESOLUÇÃO DE PROBLEMAS

### ❌ "Connection refused"

- Certifique-se que a API está rodando
- Execute: `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`

### ❌ "Empty result"

- Normal se não houver dados ainda
- Execute o script de teste para criar dados de exemplo

### ❌ "Invalid ObjectId"

- Use IDs válidos do MongoDB (24 caracteres hexadecimais)
- Exemplo: `64f1234567890abcdef12345`

## 📁 ARQUIVOS ÚTEIS

- `codigofonte/backend/app/exemplos_queries_pedidos.graphql` - Todas as queries
- `codigofonte/backend/testar_pedidos.py` - Script de teste
- `codigofonte/backend/app/queries_pedidos.md` - Documentação completa

## 🎯 PRÓXIMOS PASSOS

1. ✅ Execute a API
2. ✅ Abra o GraphQL Playground
3. ✅ Cole uma query de pedidos
4. ✅ Veja seus dados do MongoDB Azure!

---

**💡 DICA**: Use o GraphQL Playground para explorar todas as queries disponíveis. Ele tem autocomplete e documentação integrada!
