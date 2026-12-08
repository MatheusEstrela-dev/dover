# Guia da Estrutura GraphQL Aprimorada - Sistema Dover ERP

## Visão Geral

Este documento descreve a nova estrutura GraphQL aprimorada para o Sistema Dover ERP, baseada na documentação de arquitetura e seguindo as melhores práticas de desenvolvimento.

## Características Principais

### ✅ Funcionalidades Implementadas

- **Autenticação JWT Completa**: Login, registro e verificação de tokens
- **CRUD Completo**: Operações para todas as entidades (Users, Products, Orders, Stores)
- **Queries Avançadas**: Filtros, paginação e ordenação
- **Validações de Negócio**: Controle de estoque e validações de dados
- **Subscriptions**: Estrutura para atualizações em tempo real
- **Tipagem Forte**: Enums e tipos bem definidos
- **Segurança**: Autorização baseada em roles

### 🏗️ Arquitetura

```
graphql_schema_enhanced.py
├── Enums e Constantes
├── Tipos GraphQL (Output)
├── Tipos de Resposta e Erro
├── Inputs GraphQL
├── Filtros e Paginação
├── Queries (Consultas)
├── Mutations (Modificações)
├── Subscriptions (Tempo Real)
└── Schema Principal
```

## Estrutura de Dados

### Entidades Principais

1. **User** - Usuários do sistema
2. **Product** - Produtos do catálogo
3. **Order** - Pedidos dos clientes
4. **Store** - Lojas cadastradas

### Relacionamentos

- User → Orders (1:N)
- Order → Products (N:M via ProductItem)
- Order → EnderecoEntrega (1:1)

## Exemplos de Uso

### 1. Autenticação

#### Login

```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    access_token
    token_type
    user {
      id
      name
      email
      role
    }
  }
}
```

**Variáveis:**

```json
{
  "input": {
    "username": "usuario@exemplo.com",
    "password": "senha123"
  }
}
```

#### Registro

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    access_token
    token_type
    user {
      id
      name
      email
      role
    }
  }
}
```

**Variáveis:**

```json
{
  "input": {
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "username": "joao123",
    "password": "senha123",
    "age": 30,
    "role": "USER"
  }
}
```

### 2. Consultas de Usuários

#### Listar Usuários com Filtros e Paginação

```graphql
query GetUsers($filter: UserFilter, $pagination: PaginationInput) {
  users(filter: $filter, pagination: $pagination) {
    items {
      id
      name
      email
      role
      is_active
      created_at
    }
    pagination {
      page
      per_page
      total
      total_pages
      has_next
      has_prev
    }
  }
}
```

**Variáveis:**

```json
{
  "filter": {
    "role": "USER",
    "is_active": true
  },
  "pagination": {
    "page": 1,
    "per_page": 10
  }
}
```

#### Buscar Usuário por ID

```graphql
query GetUser($id: String!) {
  user(id: $id) {
    id
    name
    email
    username
    age
    role
    is_active
    created_at
    updated_at
  }
}
```

### 3. Consultas de Produtos

#### Listar Produtos com Filtros

```graphql
query GetProducts($filter: ProductFilter, $pagination: PaginationInput) {
  products(filter: $filter, pagination: $pagination) {
    items {
      id
      name
      description
      price
      category
      stock
      created_at
    }
    pagination {
      page
      per_page
      total
      total_pages
    }
  }
}
```

**Variáveis:**

```json
{
  "filter": {
    "category": "Higiene",
    "min_price": 10.0,
    "max_price": 100.0,
    "in_stock": true
  },
  "pagination": {
    "page": 1,
    "per_page": 20
  }
}
```

### 4. Consultas de Pedidos

#### Listar Pedidos com Filtros Avançados

```graphql
query GetOrders($filter: OrderFilter, $pagination: PaginationInput) {
  orders(filter: $filter, pagination: $pagination) {
    items {
      id
      numeroPedido
      status
      total_amount
      user_id
      products {
        produto
        preco
        quantidade
      }
      enderecoEntrega {
        rua
        cidade
        estado
        cep
      }
      created_at
    }
    pagination {
      page
      per_page
      total
      total_pages
    }
  }
}
```

**Variáveis:**

```json
{
  "filter": {
    "status": "PENDENTE",
    "min_amount": 50.0,
    "date_from": "2025-01-01T00:00:00Z",
    "date_to": "2025-12-31T23:59:59Z"
  },
  "pagination": {
    "page": 1,
    "per_page": 15
  }
}
```

### 5. Mutations de Produtos

#### Criar Produto

```graphql
mutation CreateProduct($input: ProductInputType!) {
  createProduct(input: $input) {
    id
    name
    description
    price
    category
    stock
    created_at
  }
}
```

**Variáveis:**

```json
{
  "input": {
    "name": "Shampoo Pet Premium",
    "description": "Shampoo neutro para cães e gatos",
    "price": 45.9,
    "category": "Higiene",
    "stock": 50
  }
}
```

#### Atualizar Produto

```graphql
mutation UpdateProduct($id: String!, $input: ProductInputType!) {
  updateProduct(id: $id, input: $input) {
    id
    name
    price
    stock
    updated_at
  }
}
```

### 6. Mutations de Pedidos

#### Criar Pedido (com validação de estoque)

```graphql
mutation CreateOrder($input: OrderInputType!) {
  createOrder(input: $input) {
    id
    numeroPedido
    status
    total_amount
    products {
      produto
      preco
      quantidade
    }
    enderecoEntrega {
      rua
      cidade
      estado
      cep
    }
    created_at
  }
}
```

**Variáveis:**

```json
{
  "input": {
    "user_id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "status": "PENDENTE",
    "products": [
      {
        "produto_id": "60f7b3b3b3b3b3b3b3b3b3b4",
        "quantidade": 2
      },
      {
        "produto_id": "60f7b3b3b3b3b3b3b3b3b3b5",
        "quantidade": 1
      }
    ],
    "enderecoEntrega": {
      "rua": "Rua das Flores, 123",
      "cidade": "São Paulo",
      "estado": "SP",
      "cep": "01234-567"
    }
  }
}
```

#### Atualizar Status do Pedido

```graphql
mutation UpdateOrderStatus($id: String!, $status: OrderStatus!) {
  updateOrderStatus(id: $id, status: $status) {
    id
    numeroPedido
    status
    updated_at
  }
}
```

### 7. Consultas de Lojas

#### Listar Lojas por Localização

```graphql
query GetStores($filter: StoreFilter, $pagination: PaginationInput) {
  stores(filter: $filter, pagination: $pagination) {
    items {
      id
      name
      cep
      rua
      numero
      cidade
      estado
      created_at
    }
    pagination {
      page
      per_page
      total
      total_pages
    }
  }
}
```

**Variáveis:**

```json
{
  "filter": {
    "cidade": "São Paulo",
    "estado": "SP"
  },
  "pagination": {
    "page": 1,
    "per_page": 10
  }
}
```

## Enums Disponíveis

### OrderStatus

- `PENDENTE` - Pedido aguardando processamento
- `EM_ANDAMENTO` - Pedido sendo processado
- `ENVIADO` - Pedido enviado para entrega
- `ENTREGUE` - Pedido entregue
- `CANCELADO` - Pedido cancelado

### UserRoleEnum

- `ADMIN` - Administrador do sistema
- `USER` - Usuário comum

### SortOrder

- `ASC` - Ordem crescente
- `DESC` - Ordem decrescente

## Filtros Disponíveis

### UserFilter

- `name` - Filtrar por nome (busca parcial)
- `email` - Filtrar por email (busca parcial)
- `role` - Filtrar por role
- `is_active` - Filtrar por status ativo

### ProductFilter

- `name` - Filtrar por nome (busca parcial)
- `category` - Filtrar por categoria (busca parcial)
- `min_price` - Preço mínimo
- `max_price` - Preço máximo
- `in_stock` - Apenas produtos em estoque

### OrderFilter

- `user_id` - Filtrar por usuário
- `status` - Filtrar por status
- `min_amount` - Valor mínimo
- `max_amount` - Valor máximo
- `date_from` - Data inicial
- `date_to` - Data final

### StoreFilter

- `name` - Filtrar por nome (busca parcial)
- `cidade` - Filtrar por cidade (busca parcial)
- `estado` - Filtrar por estado

## Paginação

Todos os endpoints de listagem suportam paginação:

```json
{
  "pagination": {
    "page": 1, // Página atual (inicia em 1)
    "per_page": 10 // Itens por página
  }
}
```

**Resposta de paginação:**

```json
{
  "pagination": {
    "page": 1,
    "per_page": 10,
    "total": 150,
    "total_pages": 15,
    "has_next": true,
    "has_prev": false
  }
}
```

## Tratamento de Erros

O GraphQL retorna erros estruturados:

```json
{
  "errors": [
    {
      "message": "Estoque insuficiente para 'Shampoo Pet'. Disponível: 5, Solicitado: 10.",
      "locations": [{ "line": 2, "column": 3 }],
      "path": ["createOrder"]
    }
  ]
}
```

## Segurança

### Autenticação JWT

- Tokens com expiração configurável
- Verificação automática em endpoints protegidos
- Refresh token (implementação futura)

### Autorização por Roles

- `ADMIN`: Acesso total ao sistema
- `USER`: Acesso limitado aos próprios dados

### Validações

- Validação de entrada com Pydantic
- Verificação de estoque em pedidos
- Validação de unicidade (email, username)

## Performance

### Otimizações Implementadas

- Paginação para evitar sobrecarga
- Índices no MongoDB para consultas rápidas
- Filtros eficientes com regex
- Lazy loading de relacionamentos

### Recomendações

- Use filtros específicos para reduzir dados transferidos
- Implemente cache para consultas frequentes
- Monitore performance com métricas

## Próximos Passos

### Implementações Futuras

1. **Subscriptions Reais**: Integração com Redis/WebSockets
2. **Cache**: Implementar cache para consultas frequentes
3. **Rate Limiting**: Limitação de requisições por usuário
4. **Auditoria**: Log de todas as operações
5. **Upload de Arquivos**: Suporte a imagens de produtos
6. **Relatórios**: Queries agregadas para dashboards

### Melhorias de Segurança

1. **Refresh Tokens**: Renovação automática de tokens
2. **2FA**: Autenticação de dois fatores
3. **Criptografia**: Criptografia de dados sensíveis
4. **Auditoria**: Log detalhado de acessos

## Integração com Frontend

### React/Next.js

```javascript
import { useQuery, useMutation } from "@apollo/client";

// Query de produtos
const GET_PRODUCTS = gql`
  query GetProducts($filter: ProductFilter, $pagination: PaginationInput) {
    products(filter: $filter, pagination: $pagination) {
      items {
        id
        name
        price
        stock
      }
      pagination {
        page
        per_page
        total
        total_pages
      }
    }
  }
`;

// Hook personalizado
function useProducts(filter, pagination) {
  return useQuery(GET_PRODUCTS, {
    variables: { filter, pagination },
    errorPolicy: "all",
  });
}
```

### React Native/Expo

```javascript
import { useQuery } from "@apollo/client";

// Query de pedidos do usuário
const GET_USER_ORDERS = gql`
  query GetUserOrders($userId: String!) {
    orders(filter: { user_id: $userId }) {
      items {
        id
        numeroPedido
        status
        total_amount
        created_at
      }
    }
  }
`;
```

## Conclusão

A nova estrutura GraphQL aprimorada oferece:

- ✅ **Flexibilidade**: Queries personalizáveis
- ✅ **Performance**: Paginação e filtros eficientes
- ✅ **Segurança**: Autenticação JWT e autorização
- ✅ **Escalabilidade**: Estrutura preparada para crescimento
- ✅ **Manutenibilidade**: Código bem organizado e documentado

Esta estrutura está alinhada com as especificações da documentação de arquitetura e segue as melhores práticas de desenvolvimento GraphQL.
