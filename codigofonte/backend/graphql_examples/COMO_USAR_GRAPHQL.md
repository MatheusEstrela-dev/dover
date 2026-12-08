# Guia de Uso dos Arquivos GraphQL - Sistema Dover ERP

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Estrutura dos Arquivos](#estrutura-dos-arquivos)
3. [Como Usar](#como-usar)
4. [Exemplos Práticos](#exemplos-práticos)
5. [Ferramentas Recomendadas](#ferramentas-recomendadas)
6. [Dicas e Boas Práticas](#dicas-e-boas-práticas)
7. [Troubleshooting](#troubleshooting)

## 🎯 Visão Geral

Os arquivos `.graphql` do sistema Dover ERP foram organizados de forma modular para facilitar o desenvolvimento, teste e manutenção. Cada arquivo contém exemplos específicos de queries, mutations e subscriptions para diferentes funcionalidades do sistema.

### Funcionalidades Cobertas

- **Autenticação**: Login, registro e gerenciamento de usuários
- **Usuários**: CRUD completo de usuários
- **Produtos**: Gestão de produtos e estoque
- **Pedidos**: Criação e acompanhamento de pedidos
- **Lojas**: Gerenciamento de lojas e filiais
- **Relatórios**: Dashboard e estatísticas
- **Testes**: Exemplos para testes de integração

## 📁 Estrutura dos Arquivos

```
graphql_examples/
├── README.md                    # Documentação da estrutura
├── INDEX.md                     # Índice navegável
├── auth/                        # Autenticação
│   ├── login.graphql           # Exemplos de login
│   └── register.graphql        # Exemplos de registro
├── users/                       # Usuários
│   ├── queries.graphql         # Consultas de usuários
│   └── mutations.graphql       # Operações de usuários
├── products/                    # Produtos
│   ├── queries.graphql         # Consultas de produtos
│   └── mutations.graphql       # Operações de produtos
├── orders/                      # Pedidos
│   ├── queries.graphql         # Consultas de pedidos
│   ├── mutations.graphql       # Operações de pedidos
│   └── subscriptions.graphql   # Subscriptions de pedidos
├── stores/                      # Lojas
│   ├── queries.graphql         # Consultas de lojas
│   └── mutations.graphql       # Operações de lojas
├── reports/                     # Relatórios
│   └── dashboard.graphql       # Dashboard e estatísticas
└── complete/                    # Exemplos completos
    ├── full_examples.graphql    # Exemplos completos
    └── integration_tests.graphql # Testes de integração
```

## 🚀 Como Usar

### 1. **Ferramentas Recomendadas**

#### GraphQL Playground

- **URL**: `http://localhost:8000/graphql`
- **Uso**: Interface web para testar queries
- **Vantagens**: Interface visual, autocompletar, documentação

#### Postman

- **Uso**: Testes de API e automação
- **Vantagens**: Coleções organizadas, testes automatizados

#### VS Code Extensions

- **GraphQL: Language Feature Support**
- **GraphQL: Syntax Highlighting**

### 2. **Configuração Inicial**

#### Headers Necessários

```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer SEU_TOKEN_JWT"
}
```

#### Variáveis de Ambiente

```bash
# Backend
GRAPHQL_ENDPOINT=http://localhost:8000/graphql

# Frontend
REACT_APP_GRAPHQL_ENDPOINT=http://localhost:8000/graphql
```

### 3. **Fluxo de Uso**

#### Passo 1: Autenticação

```graphql
# 1. Login
mutation Login {
  login(input: { username: "admin@dover.com", password: "admin123" }) {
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

#### Passo 2: Usar o Token

```json
{
  "Authorization": "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

#### Passo 3: Executar Queries

```graphql
# 2. Listar usuários
query GetAllUsers {
  users {
    items {
      id
      name
      email
      role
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

## 📝 Exemplos Práticos

### 1. **Criar um Pedido Completo**

```graphql
# 1. Criar usuário
mutation CreateUser {
  createUser(
    input: { name: "João Silva", email: "joao@exemplo.com", age: 30 }
  ) {
    id
    name
    email
  }
}

# 2. Criar produto
mutation CreateProduct {
  createProduct(
    input: {
      name: "Ração Premium"
      price: 89.90
      category: "Alimentação"
      stock: 50
    }
  ) {
    id
    name
    price
    stock
  }
}

# 3. Criar pedido
mutation CreateOrder {
  createOrder(
    input: {
      user_id: "USER_ID_AQUI"
      status: "PENDENTE"
      products: [{ produto_id: "PRODUCT_ID_AQUI", quantidade: 2 }]
      enderecoEntrega: {
        rua: "Rua das Flores, 123"
        cidade: "São Paulo"
        estado: "SP"
        cep: "01234-567"
      }
    }
  ) {
    id
    numeroPedido
    status
    total_amount
  }
}
```

### 2. **Dashboard Completo**

```graphql
query GetDashboard {
  # Estatísticas gerais
  users(pagination: { page: 1, per_page: 1 }) {
    pagination {
      total
    }
  }

  products(pagination: { page: 1, per_page: 1 }) {
    pagination {
      total
    }
  }

  orders(pagination: { page: 1, per_page: 1 }) {
    pagination {
      total
    }
  }

  # Pedidos por status
  pendingOrders: orders(
    filter: { status: PENDENTE }
    pagination: { page: 1, per_page: 1 }
  ) {
    pagination {
      total
    }
  }

  deliveredOrders: orders(
    filter: { status: ENTREGUE }
    pagination: { page: 1, per_page: 1 }
  ) {
    pagination {
      total
    }
  }
}
```

### 3. **Filtros Avançados**

```graphql
# Produtos com filtros
query GetProductsWithFilters {
  products(
    filter: {
      category: "Higiene"
      min_price: 10.0
      max_price: 100.0
      in_stock: true
    }
    pagination: { page: 1, per_page: 20 }
  ) {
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
```

## 🛠️ Ferramentas Recomendadas

### 1. **GraphQL Playground**

- **Instalação**: Já incluído no backend
- **Acesso**: `http://localhost:8000/graphql`
- **Recursos**: Interface visual, autocompletar, documentação

### 2. **Postman**

- **Instalação**: [postman.com](https://www.postman.com/)
- **Recursos**: Coleções, testes automatizados, variáveis

### 3. **VS Code Extensions**

```bash
# Instalar extensões
code --install-extension GraphQL.vscode-graphql
code --install-extension GraphQL.vscode-graphql-syntax
```

### 4. **Insomnia**

- **Instalação**: [insomnia.rest](https://insomnia.rest/)
- **Recursos**: Interface limpa, organização por pastas

## 💡 Dicas e Boas Práticas

### 1. **Organização**

- Use os arquivos específicos para cada funcionalidade
- Mantenha queries simples e focadas
- Use variáveis para dados dinâmicos

### 2. **Performance**

- Solicite apenas os campos necessários
- Use paginação para listas grandes
- Implemente cache quando possível

### 3. **Segurança**

- Sempre use autenticação para operações sensíveis
- Valide dados de entrada
- Use HTTPS em produção

### 4. **Testes**

- Teste cenários de sucesso e erro
- Valide respostas esperadas
- Use os arquivos de teste de integração

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. **Erro de Autenticação**

```
Error: Unauthorized
```

**Solução**: Verifique se o token JWT está correto e não expirou

#### 2. **Erro de Validação**

```
Error: Validation failed
```

**Solução**: Verifique se todos os campos obrigatórios estão preenchidos

#### 3. **Erro de Conexão**

```
Error: Connection refused
```

**Solução**: Verifique se o backend está rodando na porta correta

#### 4. **Erro de Permissão**

```
Error: Forbidden
```

**Solução**: Verifique se o usuário tem permissão para a operação

### Logs e Debug

#### Backend

```bash
# Ver logs do backend
docker-compose logs -f backend

# Ver logs específicos
docker-compose logs -f backend | grep GraphQL
```

#### Frontend

```javascript
// Debug no console
console.log("GraphQL Response:", response);
console.log("GraphQL Errors:", errors);
```

## 📚 Recursos Adicionais

### Documentação

- [GraphQL Official Docs](https://graphql.org/learn/)
- [Strawberry GraphQL](https://strawberry-graphql.com/)
- [Apollo Client](https://www.apollographql.com/docs/react/)

### Exemplos

- `graphql_examples/complete/full_examples.graphql` - Exemplos completos
- `graphql_examples/complete/integration_tests.graphql` - Testes de integração

### Suporte

- Verifique os logs do sistema
- Consulte a documentação da API
- Teste com dados de exemplo

## 🎉 Conclusão

Os arquivos `.graphql` modularizados do sistema Dover ERP fornecem uma base sólida para desenvolvimento e teste. Use-os como referência para implementar funcionalidades no frontend e para testar a API GraphQL.

**Lembre-se**: Sempre teste em ambiente de desenvolvimento antes de usar em produção!
