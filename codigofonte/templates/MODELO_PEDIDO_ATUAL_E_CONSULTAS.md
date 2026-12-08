# 🛒 SEU MODELO DE PEDIDO ATUAL - GUIA COMPLETO

## 📊 ESTRUTURA DO SEU MODELO ATUAL

### 🏗️ **Modelo no Código** (`app/models.py`)

```python
class Order(Document):
    user_id: str              # ID do usuário que fez o pedido
    products: list[dict]      # Lista de produtos (formato flexível)
    total_amount: float       # Valor total do pedido
    status: str              # Status: "pending", "completed", "cancelled", etc.
    created_at: datetime     # Data/hora de criação automática
    updated_at: datetime     # Data/hora da última atualização
```

### 🎯 **Tipo GraphQL** (`app/graphql_schema.py`)

```python
@strawberry.type
class OrderType:
    id: str                   # ID único do pedido (ObjectId convertido)
    user_id: str             # ID do usuário
    products: List[str]      # Lista de produtos (como strings JSON)
    total_amount: float      # Valor total
    status: str             # Status atual
    created_at: datetime    # Data de criação
    updated_at: datetime    # Data de atualização
```

## 🚀 COMO CONSULTAR VIA PLAYGROUND

### 1️⃣ **Iniciar a API**

```bash
cd codigofonte/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2️⃣ **Acessar o GraphQL Playground**

- URL: **http://localhost:8000/graphql**
- Interface visual com autocomplete e documentação

### 3️⃣ **QUERIES DISPONÍVEIS**

## 📋 CONSULTAS BÁSICAS

### ✅ **Todos os Pedidos**

```graphql
query TodosOsPedidos {
  orders {
    id
    user_id
    products
    total_amount
    status
    created_at
    updated_at
  }
}
```

### ✅ **Pedido Específico por ID**

```graphql
query PedidoPorID {
  order(id: "COLE_SEU_ID_AQUI") {
    id
    user_id
    products
    total_amount
    status
    created_at
    updated_at
  }
}
```

## 🔍 CONSULTAS AVANÇADAS

### ✅ **Pedidos por Status**

```graphql
query PedidosPorStatus {
  ordersByStatus(status: "pending") {
    id
    user_id
    total_amount
    status
    created_at
  }
}
```

**Status disponíveis:**

- `"pending"` - Pendente
- `"completed"` - Concluído
- `"cancelled"` - Cancelado
- `"processing"` - Processando

### ✅ **Pedidos de um Usuário**

```graphql
query PedidosDoUsuario {
  ordersByUser(userId: "65e23c7b2e3f4a5b6c7d8e9f") {
    id
    total_amount
    status
    products
    created_at
  }
}
```

### ✅ **Pedidos por Faixa de Valor**

```graphql
query PedidosPorValor {
  ordersByAmountRange(minAmount: 100.0, maxAmount: 1000.0) {
    id
    user_id
    total_amount
    status
    created_at
  }
}
```

## 🎛️ CONSULTA COMPLETA COMBINADA

```graphql
query RelatorioCompleto {
  # Todos os pedidos
  todosPedidos: orders {
    id
    user_id
    total_amount
    status
    created_at
  }

  # Pedidos pendentes
  pedidosPendentes: ordersByStatus(status: "pending") {
    id
    total_amount
    user_id
  }

  # Pedidos processando
  pedidosProcessando: ordersByStatus(status: "processing") {
    id
    total_amount
    user_id
  }

  # Pedidos concluídos
  pedidosConcluidos: ordersByStatus(status: "completed") {
    id
    total_amount
    user_id
  }
}
```

## 📝 EXEMPLO DE RESPOSTA

```json
{
  "data": {
    "orders": [
      {
        "id": "68c572055e56b0b77b452233",
        "user_id": "65e23c7b2e3f4a5b6c7d8e9f",
        "products": [
          "{\"nomeProduto\": \"Teclado Mecânico\", \"quantidade\": 1, \"precoUnitario\": 599.9}",
          "{\"nomeProduto\": \"Mouse Gamer\", \"quantidade\": 1, \"precoUnitario\": 349.99}"
        ],
        "total_amount": 949.89,
        "status": "processing",
        "created_at": "2025-07-20T10:30:00Z",
        "updated_at": "2025-07-20T10:30:00Z"
      }
    ]
  }
}
```

## 🔧 MUTATIONS (CRIAR/EDITAR PEDIDOS)

### ✅ **Criar Novo Pedido**

```graphql
mutation CriarPedido {
  createOrder(
    input: {
      userId: "65e23c7b2e3f4a5b6c7d8e9f"
      products: [
        "{\"nomeProduto\": \"Produto Teste\", \"quantidade\": 2, \"precoUnitario\": 50.0}"
      ]
      totalAmount: 100.0
      status: "pending"
    }
  ) {
    id
    user_id
    total_amount
    status
    created_at
  }
}
```

## 🆚 COMPARAÇÃO: SEU MODELO vs. EXEMPLO FORNECIDO

### 📊 **Diferenças Identificadas:**

| Campo                   | Modelo Atual             | Seu Exemplo JSON                 |
| ----------------------- | ------------------------ | -------------------------------- |
| **Número do Pedido**    | ❌ Não tem               | ✅ `numeroPedido: "PED-2025001"` |
| **ID do Usuário**       | ✅ `user_id`             | ✅ `idUsuario`                   |
| **Data do Pedido**      | ✅ `created_at`          | ✅ `dataPedido`                  |
| **Status**              | ✅ `status`              | ✅ `status`                      |
| **Produtos**            | ✅ `products` (genérico) | ✅ `itens` (estruturado)         |
| **Valor Total**         | ✅ `total_amount`        | ✅ `valorTotal`                  |
| **Endereço de Entrega** | ❌ Não tem               | ✅ `enderecoEntrega`             |

## 💡 SUGESTÕES DE MELHORIA

Para alinhar com seu exemplo real, considere adicionar:

1. **Campo `numeroPedido`** - Identificador único legível
2. **Campo `enderecoEntrega`** - Dados de entrega estruturados
3. **Estrutura mais detalhada para `products`** - Com campos específicos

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
  -d '{"query": "{ orders { id user_id total_amount status } }"}'
```

## 🔗 ARQUIVOS RELACIONADOS

- `codigofonte/backend/app/models.py` - Modelos de dados
- `codigofonte/backend/app/graphql_schema.py` - Schema GraphQL
- `codigofonte/backend/app/main.py` - Configuração da API
- `codigofonte/backend/app/exemplos_queries_pedidos.graphql` - Exemplos de queries

## 🎯 PRÓXIMOS PASSOS

1. ✅ Execute a API
2. ✅ Abra o GraphQL Playground em `http://localhost:8000/graphql`
3. ✅ Cole uma das queries acima
4. ✅ Execute e veja seus dados do MongoDB Azure!
5. 🔄 Considere implementar as melhorias sugeridas para alinhar com seu exemplo

---

**💡 DICA**: O GraphQL Playground tem autocomplete inteligente. Digite `Ctrl + Espaço` para ver todas as opções disponíveis!
