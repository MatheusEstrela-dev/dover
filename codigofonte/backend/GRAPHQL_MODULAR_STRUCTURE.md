# Estrutura GraphQL Modularizada - Sistema Dover ERP

## Visão Geral

A estrutura GraphQL foi modularizada para melhor organização, manutenibilidade e escalabilidade. Cada módulo é responsável por uma área específica do sistema, facilitando o desenvolvimento e manutenção.

## Estrutura de Pastas

```
app/graphql/
├── __init__.py                 # Módulo principal
├── schema.py                   # Schema principal que combina todos os módulos
├── types/                      # Tipos GraphQL
│   ├── __init__.py
│   ├── enums.py               # Enums do sistema
│   ├── inputs.py              # Tipos de input
│   └── outputs.py             # Tipos de output
├── queries/                    # Queries GraphQL
│   ├── __init__.py
│   ├── auth_queries.py        # Queries de autenticação
│   ├── user_queries.py        # Queries de usuários
│   ├── product_queries.py     # Queries de produtos
│   ├── order_queries.py       # Queries de pedidos
│   └── store_queries.py       # Queries de lojas
├── mutations/                  # Mutations GraphQL
│   ├── __init__.py
│   ├── auth_mutations.py      # Mutations de autenticação
│   ├── user_mutations.py      # Mutations de usuários
│   ├── product_mutations.py   # Mutations de produtos
│   ├── order_mutations.py     # Mutations de pedidos
│   └── store_mutations.py     # Mutations de lojas
└── subscriptions/              # Subscriptions GraphQL
    ├── __init__.py
    ├── order_subscriptions.py # Subscriptions de pedidos
    └── product_subscriptions.py # Subscriptions de produtos
```

## Módulos Detalhados

### 1. Types (`types/`)

#### `enums.py`
- **OrderStatus**: Status dos pedidos (PENDENTE, EM_ANDAMENTO, ENVIADO, ENTREGUE, CANCELADO)
- **UserRoleEnum**: Roles de usuário (ADMIN, USER)
- **SortOrder**: Ordem de classificação (ASC, DESC)

#### `inputs.py`
- **Inputs de Entidades**: UserInputType, ProductInputType, StoreInputType, OrderInputType
- **Inputs de Autenticação**: LoginInput, RegisterInput
- **Inputs de Filtros**: UserFilter, ProductFilter, OrderFilter, StoreFilter
- **Inputs de Paginação**: PaginationInput, SortInput

#### `outputs.py`
- **Tipos de Entidades**: UserType, ProductType, StoreType, OrderType
- **Tipos de Resposta**: AuthResponse, PaginationInfo
- **Tipos Paginados**: PaginatedUsers, PaginatedProducts, PaginatedOrders, PaginatedStores

### 2. Queries (`queries/`)

#### `auth_queries.py`
- **me**: Retorna informações do usuário logado

#### `user_queries.py`
- **users**: Lista usuários com filtros e paginação
- **user**: Busca usuário por ID

#### `product_queries.py`
- **products**: Lista produtos com filtros e paginação
- **product**: Busca produto por ID

#### `order_queries.py`
- **orders**: Lista pedidos com filtros e paginação
- **order**: Busca pedido por ID

#### `store_queries.py`
- **stores**: Lista lojas com filtros e paginação
- **store**: Busca loja por ID

### 3. Mutations (`mutations/`)

#### `auth_mutations.py`
- **login**: Autentica usuário e retorna token JWT
- **register**: Registra novo usuário

#### `user_mutations.py`
- **create_user**: Cria novo usuário
- **update_user**: Atualiza usuário existente
- **delete_user**: Remove usuário

#### `product_mutations.py`
- **create_product**: Cria novo produto
- **update_product**: Atualiza produto existente
- **delete_product**: Remove produto

#### `order_mutations.py`
- **create_order**: Cria novo pedido com validação de estoque
- **update_order_status**: Atualiza status do pedido

#### `store_mutations.py`
- **create_store**: Cria nova loja
- **update_store**: Atualiza loja existente
- **delete_store**: Remove loja

### 4. Subscriptions (`subscriptions/`)

#### `order_subscriptions.py`
- **order_status_changed**: Notifica mudanças de status de pedidos

#### `product_subscriptions.py`
- **product_stock_updated**: Notifica atualizações de estoque

## Schema Principal

O arquivo `schema.py` combina todos os módulos em um schema unificado:

```python
@strawberry.type
class Query(
    UserQueries,
    ProductQueries,
    OrderQueries,
    StoreQueries,
    AuthQueries
):
    pass

@strawberry.type
class Mutation(
    UserMutations,
    ProductMutations,
    OrderMutations,
    StoreMutations,
    AuthMutations
):
    pass

@strawberry.type
class Subscription(
    OrderSubscriptions,
    ProductSubscriptions
):
    pass

schema = strawberry.Schema(
    query=Query, 
    mutation=Mutation, 
    subscription=Subscription
)
```

## Vantagens da Estrutura Modular

### 1. **Organização**
- Cada módulo tem responsabilidade específica
- Fácil localização de código
- Estrutura clara e intuitiva

### 2. **Manutenibilidade**
- Mudanças isoladas em módulos específicos
- Menor impacto em outras partes do sistema
- Facilita debugging e testes

### 3. **Escalabilidade**
- Fácil adição de novos módulos
- Possibilidade de desenvolvimento paralelo
- Reutilização de código

### 4. **Testabilidade**
- Testes unitários por módulo
- Mocks mais específicos
- Cobertura de testes mais eficiente

### 5. **Colaboração**
- Múltiplos desenvolvedores podem trabalhar simultaneamente
- Menos conflitos de merge
- Responsabilidades bem definidas

## Como Usar

### Importação do Schema

```python
# Importar o schema modularizado
from app.graphql import schema

# Usar em FastAPI
from strawberry.fastapi import GraphQLRouter

graphql_app = GraphQLRouter(schema)
app.include_router(graphql_app, prefix="/graphql")
```

### Adicionando Novos Módulos

1. **Criar novo arquivo** na pasta apropriada
2. **Definir a classe** com decorador `@strawberry.type`
3. **Importar no `__init__.py`** da pasta
4. **Adicionar ao schema principal** em `schema.py`

### Exemplo: Adicionando Módulo de Relatórios

```python
# app/graphql/queries/report_queries.py
@strawberry.type
class ReportQueries:
    @strawberry.field
    async def sales_report(self, date_from: str, date_to: str):
        # Implementação do relatório
        pass

# app/graphql/queries/__init__.py
from .report_queries import ReportQueries

# app/graphql/schema.py
@strawberry.type
class Query(
    UserQueries,
    ProductQueries,
    OrderQueries,
    StoreQueries,
    AuthQueries,
    ReportQueries  # Novo módulo
):
    pass
```

## Migração da Estrutura Anterior

### Antes (Monolítico)
```python
# graphql_schema_enhanced.py - 862 linhas
# Tudo em um arquivo único
```

### Depois (Modular)
```python
# app/graphql/ - Múltiplos arquivos organizados
# Cada módulo com responsabilidade específica
```

### Passos de Migração

1. **Backup** da estrutura anterior
2. **Criar** nova estrutura de pastas
3. **Mover** código para módulos apropriados
4. **Testar** funcionalidades
5. **Atualizar** imports no sistema

## Configuração de Desenvolvimento

### Estrutura de Testes

```
tests/
├── test_graphql/
│   ├── test_types/
│   ├── test_queries/
│   ├── test_mutations/
│   └── test_subscriptions/
```

### Linting e Formatação

```bash
# Verificar estrutura
python -m app.graphql

# Testar imports
python -c "from app.graphql import schema; print('✅ Schema carregado com sucesso')"
```

## Próximos Passos

### 1. **Implementação de Subscriptions Reais**
- Integração com Redis
- WebSockets para tempo real
- Eventos de sistema

### 2. **Middleware e Interceptors**
- Logging de queries
- Rate limiting
- Cache automático

### 3. **Validações Avançadas**
- Validação de permissões
- Sanitização de dados
- Auditoria de operações

### 4. **Documentação Automática**
- Schema introspection
- Documentação gerada automaticamente
- Exemplos de uso

## Conclusão

A estrutura modular oferece:

- ✅ **Organização clara** e intuitiva
- ✅ **Manutenibilidade** aprimorada
- ✅ **Escalabilidade** para crescimento
- ✅ **Colaboração** eficiente
- ✅ **Testabilidade** melhorada

Esta estrutura está preparada para o crescimento do Sistema Dover ERP e facilita a manutenção e evolução do código GraphQL.
