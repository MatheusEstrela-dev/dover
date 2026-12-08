# 📋 Como Fazer Queries para Pedidos no MongoDB Azure

## 🚀 1. Queries Básicas para Pedidos

### ✅ Listar TODOS os pedidos do banco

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

### ✅ Buscar um pedido específico por ID

```graphql
query {
  order(id: "SEU_ID_DO_PEDIDO_AQUI") {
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

## 🔍 2. Como Usar no GraphQL Playground

### Passo 1: Iniciar a API

```bash
cd codigofonte/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Passo 2: Abrir GraphQL Playground

- Acesse: `http://localhost:8000/graphql`
- Cole a query no painel esquerdo
- Clique no botão ▶️ (Play) ou pressione `Ctrl+Enter`

### Passo 3: Exemplo Prático

```graphql
# Query para listar todos os pedidos
query BuscarTodosPedidos {
  orders {
    id
    userId
    totalAmount
    status
    createdAt
  }
}
```

## 📊 3. Exemplos de Respostas JSON

### Resposta de Todos os Pedidos:

```json
{
  "data": {
    "orders": [
      {
        "id": "64f1234567890abcdef12345",
        "userId": "64f1234567890abcdef11111",
        "totalAmount": 150.5,
        "status": "completed",
        "createdAt": "2024-01-15T10:30:00"
      },
      {
        "id": "64f1234567890abcdef12346",
        "userId": "64f1234567890abcdef22222",
        "totalAmount": 299.99,
        "status": "pending",
        "createdAt": "2024-01-16T14:20:00"
      }
    ]
  }
}
```

## 🎯 4. Testando com Dados Reais

Se você tem pedidos no seu banco, eles aparecerão automaticamente quando você executar:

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

## 🛠️ 5. Queries Avançadas (Vou implementar para você)

Vou criar queries mais específicas como:

- Pedidos por status
- Pedidos por usuário
- Pedidos por período
- Pedidos por valor

## 📝 6. Comandos Úteis

### Verificar se a API está funcionando:

```bash
curl http://localhost:8000/health
```

### Testar query via cURL:

```bash
curl -X POST http://localhost:8000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ orders { id userId totalAmount status } }"}'
```

## ⚡ Próximos Passos

1. Execute a API
2. Abra o GraphQL Playground
3. Cole a query de pedidos
4. Veja seus dados do Azure MongoDB!
