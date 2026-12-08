# Guia de Integração - GraphQL Aprimorado

# Sistema Dover ERP

## Visão Geral

Este guia explica como integrar a nova estrutura GraphQL aprimorada ao sistema Dover ERP existente, mantendo compatibilidade com o código atual e adicionando as novas funcionalidades.

## Arquivos Criados

### 1. Schema GraphQL Aprimorado

- **Arquivo**: `app/graphql_schema_enhanced.py`
- **Descrição**: Nova estrutura GraphQL completa com todas as funcionalidades
- **Características**: Autenticação, CRUD, filtros, paginação, subscriptions

### 2. Documentação Completa

- **Arquivo**: `GRAPHQL_ENHANCED_GUIDE.md`
- **Descrição**: Guia detalhado de uso da nova estrutura
- **Conteúdo**: Exemplos, filtros, paginação, segurança

### 3. Exemplos Práticos

- **Arquivo**: `examples_graphql_enhanced.graphql`
- **Descrição**: Queries e mutations de exemplo
- **Uso**: Testes, desenvolvimento, referência

## Estrutura de Integração

### Opção 1: Substituição Gradual (Recomendada)

```python
# main.py - Configuração híbrida
from app.graphql_schema import schema as old_schema
from app.graphql_schema_enhanced import schema as new_schema

# Manter ambos os schemas durante transição
app.add_route("/graphql", GraphQLApp(schema=old_schema), name="graphql_legacy")
app.add_route("/graphql/v2", GraphQLApp(schema=new_schema), name="graphql_enhanced")
```

### Opção 2: Substituição Completa

```python
# main.py - Substituir schema atual
from app.graphql_schema_enhanced import schema

app.add_route("/graphql", GraphQLApp(schema=schema), name="graphql")
```

## Passos de Integração

### 1. Backup do Schema Atual

```bash
# Fazer backup do schema atual
cp app/graphql_schema.py app/graphql_schema_backup.py
```

### 2. Teste da Nova Estrutura

```python
# test_enhanced_graphql.py
import pytest
from app.graphql_schema_enhanced import schema

def test_enhanced_schema():
    """Testa se o schema aprimorado está funcionando"""
    assert schema is not None
    assert hasattr(schema, 'query')
    assert hasattr(schema, 'mutation')
    assert hasattr(schema, 'subscription')
```

### 3. Migração de Dados (se necessário)

```python
# migrate_to_enhanced.py
from app.models import User, Product, Order, Store
from app.auth.auth import migrate_existing_users

async def migrate_data():
    """Migra dados existentes para nova estrutura"""
    # Migrar usuários para autenticação
    await migrate_existing_users()

    # Verificar integridade dos dados
    users_count = await User.find_all().count()
    products_count = await Product.find_all().count()
    orders_count = await Order.find_all().count()
    stores_count = await Store.find_all().count()

    print(f"✅ Migração concluída:")
    print(f"   - Usuários: {users_count}")
    print(f"   - Produtos: {products_count}")
    print(f"   - Pedidos: {orders_count}")
    print(f"   - Lojas: {stores_count}")
```

### 4. Atualização do Frontend

#### React/Next.js

```javascript
// apollo-client.js - Configuração atualizada
import { ApolloClient, InMemoryCache, createHttpLink } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";

const httpLink = createHttpLink({
  uri: "http://localhost:8000/graphql/v2", // Nova rota
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

export const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
```

#### React Native/Expo

```javascript
// api.config.ts - Configuração atualizada
export const API_CONFIG = {
  GRAPHQL_ENDPOINT: "http://localhost:8000/graphql/v2",
  WS_ENDPOINT: "ws://localhost:8000/graphql/v2/ws", // Para subscriptions
};
```

### 5. Testes de Integração

```python
# test_integration.py
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_enhanced_graphql_endpoint():
    """Testa endpoint GraphQL aprimorado"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Teste de query simples
        response = await ac.post(
            "/graphql/v2",
            json={
                "query": """
                query {
                    users(pagination: { page: 1, per_page: 1 }) {
                        pagination { total }
                    }
                }
                """
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "data" in data

@pytest.mark.asyncio
async def test_authentication():
    """Testa autenticação JWT"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Teste de login
        response = await ac.post(
            "/graphql/v2",
            json={
                "query": """
                mutation {
                    login(input: {
                        username: "admin@dover.com"
                        password: "admin123"
                    }) {
                        access_token
                        user { id name email }
                    }
                }
                """
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data["data"]["login"]
```

## Configurações de Ambiente

### Variáveis de Ambiente Adicionais

```bash
# .env - Adicionar configurações JWT
JWT_SECRET_KEY=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=30

# Configurações GraphQL
GRAPHQL_ENHANCED_ENABLED=true
GRAPHQL_LEGACY_ENABLED=false
```

### Docker Compose Atualizado

```yaml
# docker-compose.yml - Adicionar variáveis
services:
  backend:
    environment:
      - JWT_SECRET_KEY=${JWT_SECRET_KEY}
      - JWT_ALGORITHM=${JWT_ALGORITHM}
      - JWT_EXPIRE_MINUTES=${JWT_EXPIRE_MINUTES}
      - GRAPHQL_ENHANCED_ENABLED=${GRAPHQL_ENHANCED_ENABLED}
```

## Comparação: Schema Atual vs Aprimorado

### Schema Atual (`graphql_schema.py`)

```python
# Funcionalidades básicas
- CRUD simples para todas as entidades
- Queries básicas sem filtros
- Mutations sem validações avançadas
- Sem autenticação JWT
- Sem paginação
- Sem subscriptions
```

### Schema Aprimorado (`graphql_schema_enhanced.py`)

```python
# Funcionalidades avançadas
+ Autenticação JWT completa
+ Filtros avançados para todas as queries
+ Paginação em todas as listagens
+ Validações de negócio (estoque, etc.)
+ Subscriptions para tempo real
+ Tipagem forte com enums
+ Tratamento de erros estruturado
+ Segurança baseada em roles
```

## Migração de Queries Existentes

### Antes (Schema Atual)

```graphql
query {
  users {
    id
    name
    email
  }
}
```

### Depois (Schema Aprimorado)

```graphql
query {
  users(pagination: { page: 1, per_page: 10 }) {
    items {
      id
      name
      email
      role
      is_active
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

## Benefícios da Migração

### 1. Performance

- **Paginação**: Evita sobrecarga com grandes volumes de dados
- **Filtros**: Reduz transferência de dados desnecessários
- **Índices**: Consultas otimizadas no MongoDB

### 2. Segurança

- **JWT**: Autenticação robusta e escalável
- **Roles**: Controle de acesso baseado em permissões
- **Validações**: Prevenção de dados inválidos

### 3. Usabilidade

- **Flexibilidade**: Queries personalizáveis
- **Tempo Real**: Subscriptions para atualizações
- **Feedback**: Tratamento de erros claro

### 4. Manutenibilidade

- **Tipagem**: Menos erros em tempo de execução
- **Documentação**: Schema auto-documentado
- **Testes**: Estrutura preparada para testes

## Checklist de Migração

### ✅ Preparação

- [ ] Backup do schema atual
- [ ] Teste da nova estrutura em ambiente de desenvolvimento
- [ ] Verificação de dependências

### ✅ Implementação

- [ ] Configuração de rotas híbridas
- [ ] Migração de dados (se necessário)
- [ ] Atualização de variáveis de ambiente
- [ ] Testes de integração

### ✅ Frontend

- [ ] Atualização de configurações Apollo Client
- [ ] Migração de queries existentes
- [ ] Implementação de autenticação
- [ ] Testes de interface

### ✅ Produção

- [ ] Deploy gradual
- [ ] Monitoramento de performance
- [ ] Rollback plan (se necessário)
- [ ] Documentação atualizada

## Suporte e Troubleshooting

### Problemas Comuns

#### 1. Erro de Import

```
ImportError: cannot import name 'verify_token' from 'app.auth.auth'
```

**Solução**: O módulo `auth.py` não possui `verify_token`, apenas `create_access_token`

#### 2. Erro de Autenticação

```
Exception: Credenciais inválidas
```

**Solução**: Verificar se usuário existe e senha está correta

#### 3. Erro de Paginação

```
TypeError: 'NoneType' object is not iterable
```

**Solução**: Sempre fornecer parâmetros de paginação

### Logs e Debug

```python
# Habilitar logs detalhados
import logging
logging.basicConfig(level=logging.DEBUG)

# Logs específicos do GraphQL
import strawberry
strawberry.logger.setLevel(logging.DEBUG)
```

## Próximos Passos

### Fase 1: Implementação Básica

1. Integrar schema aprimorado
2. Configurar autenticação JWT
3. Testar funcionalidades básicas

### Fase 2: Funcionalidades Avançadas

1. Implementar subscriptions reais
2. Adicionar cache
3. Otimizar performance

### Fase 3: Melhorias

1. Rate limiting
2. Auditoria completa
3. Métricas e monitoramento

## Conclusão

A nova estrutura GraphQL aprimorada oferece uma base sólida para o crescimento do Sistema Dover ERP, com funcionalidades modernas e escaláveis. A migração pode ser feita gradualmente, mantendo compatibilidade com o sistema atual.

Para dúvidas ou suporte, consulte a documentação completa em `GRAPHQL_ENHANCED_GUIDE.md` ou os exemplos em `examples_graphql_enhanced.graphql`.
