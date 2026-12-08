# Índice de Exemplos GraphQL - Sistema Dover ERP

## 📁 Estrutura de Arquivos

### 🔐 Autenticação (`auth/`)

- [`login.graphql`](auth/login.graphql) - Exemplos de login
- [`register.graphql`](auth/register.graphql) - Exemplos de registro

### 👥 Usuários (`users/`)

- [`queries.graphql`](users/queries.graphql) - Queries de usuários
- [`mutations.graphql`](users/mutations.graphql) - Mutations de usuários

### 📦 Produtos (`products/`)

- [`queries.graphql`](products/queries.graphql) - Queries de produtos
- [`mutations.graphql`](products/mutations.graphql) - Mutations de produtos

### 🛒 Pedidos (`orders/`)

- [`queries.graphql`](orders/queries.graphql) - Queries de pedidos
- [`mutations.graphql`](orders/mutations.graphql) - Mutations de pedidos
- [`subscriptions.graphql`](orders/subscriptions.graphql) - Subscriptions de pedidos

### 🏪 Lojas (`stores/`)

- [`queries.graphql`](stores/queries.graphql) - Queries de lojas
- [`mutations.graphql`](stores/mutations.graphql) - Mutations de lojas

### 📊 Relatórios (`reports/`)

- [`dashboard.graphql`](reports/dashboard.graphql) - Exemplos de dashboard e relatórios

### 🔄 Completos (`complete/`)

- [`full_examples.graphql`](complete/full_examples.graphql) - Exemplos completos
- [`integration_tests.graphql`](complete/integration_tests.graphql) - Testes de integração

## 🚀 Como Usar

### 1. **Desenvolvimento**

Use os exemplos específicos de cada módulo para entender as funcionalidades:

```bash
# Exemplo: Testar login
cat auth/login.graphql

# Exemplo: Testar queries de usuários
cat users/queries.graphql
```

### 2. **Testes**

Use os exemplos completos para testes de integração:

```bash
# Teste completo
cat complete/full_examples.graphql

# Testes de integração
cat complete/integration_tests.graphql
```

### 3. **GraphQL Playground**

Copie e cole os exemplos no GraphQL Playground para testar:

1. Acesse `http://localhost:8000/graphql`
2. Cole o exemplo desejado
3. Execute a query/mutation

## 📋 Exemplos por Categoria

### 🔐 Autenticação

- Login básico e com variáveis
- Registro de usuários e administradores
- Tratamento de erros de autenticação

### 👥 Usuários

- Listagem com filtros e paginação
- Criação, atualização e remoção
- Busca por nome, email e role

### 📦 Produtos

- Listagem com filtros avançados
- Gestão de estoque
- Busca por categoria e preço

### 🛒 Pedidos

- Criação com validação de estoque
- Atualização de status
- Filtros por usuário, status e período

### 🏪 Lojas

- Gestão de lojas por localização
- Filtros por cidade e estado
- CRUD completo

### 📊 Relatórios

- Dashboard com estatísticas
- Relatórios de vendas
- Análises de performance

## 🛠️ Ferramentas Recomendadas

### GraphQL Playground

- Interface visual para testar queries
- Documentação automática
- Histórico de queries

### Apollo Studio

- Desenvolvimento colaborativo
- Monitoramento de performance
- Análise de schema

### Postman

- Testes de API
- Coleções organizadas
- Automação de testes

## 📚 Documentação Relacionada

- [Estrutura GraphQL Modularizada](../GRAPHQL_MODULAR_STRUCTURE.md)
- [Guia GraphQL Aprimorado](../GRAPHQL_ENHANCED_GUIDE.md)
- [Guia de Integração](../GRAPHQL_INTEGRATION_GUIDE.md)

## 🔧 Configuração

### Variáveis de Ambiente

```bash
# .env
JWT_SECRET_KEY=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=30
```

### Docker Compose

```yaml
services:
  backend:
    environment:
      - JWT_SECRET_KEY=${JWT_SECRET_KEY}
      - JWT_ALGORITHM=${JWT_ALGORITHM}
      - JWT_EXPIRE_MINUTES=${JWT_EXPIRE_MINUTES}
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **Erro de Autenticação**

   - Verificar se o usuário existe
   - Confirmar senha correta
   - Verificar se o usuário está ativo

2. **Erro de Validação**

   - Verificar campos obrigatórios
   - Confirmar tipos de dados
   - Validar formatos (email, CEP, etc.)

3. **Erro de Estoque**
   - Verificar disponibilidade
   - Confirmar quantidade solicitada
   - Verificar se o produto existe

### Logs e Debug

```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 📞 Suporte

Para dúvidas ou problemas:

1. Consulte a documentação
2. Verifique os logs do sistema
3. Teste com os exemplos fornecidos
4. Entre em contato com a equipe de desenvolvimento

---

**Última atualização**: Janeiro 2025  
**Versão**: 1.0.0  
**Sistema**: Dover ERP
