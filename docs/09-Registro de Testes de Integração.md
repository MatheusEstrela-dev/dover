# Registro de Testes de Integração - Dover API

## Visão Geral

Este documento apresenta os testes de integração implementados para a Dover API, com foco em validações backend e testes automatizados via Postman e pytest.

### Métricas dos Testes

| Categoria              | Testes Automatizados  | Ferramenta         | Status       |
| ---------------------- | --------------------- | ------------------ | ------------ |
| **Backend (pytest)**   | 35 testes             | pytest + httpx     | ✅ Funcional |
| **API REST (Postman)** | 39 requisições        | Postman Collection | ✅ Funcional |
| **GraphQL**            | 15+ queries/mutations | GraphiQL + Postman | ✅ Funcional |
| **Docker Integration** | 6 testes              | pytest + Docker    | ✅ Funcional |

## O que são Testes de Integração?

Testes de integração validam a comunicação entre diferentes componentes do sistema:

- **Backend ↔ MongoDB**: Persistência de dados via Beanie ODM
- **API REST ↔ Clientes**: Endpoints HTTP com autenticação JWT
- **GraphQL ↔ Frontend**: Queries e mutations complexas
- **Docker ↔ Containers**: Comunicação entre serviços containerizados

### Diferença: Testes Unitários vs Integração

| Aspecto          | Testes Unitários   | Testes de Integração   |
| ---------------- | ------------------ | ---------------------- |
| **Escopo**       | Função isolada     | Múltiplos componentes  |
| **Dependências** | Mocks/stubs        | Banco de dados real    |
| **Velocidade**   | Muito rápido (ms)  | Mais lento (segundos)  |
| **Ambiente**     | Sem infraestrutura | Docker + MongoDB + API |

## Testes Automatizados Backend (pytest)

### Estrutura dos Testes

```
codigofonte/backend/test/
├── conftest.py                      # Fixtures globais
├── test_integration_api.py          # API completa (11 testes)
├── test_integration_orders.py       # Sistema de pedidos (10 testes)
├── test_docker_integration.py       # Docker (6 testes)
└── test_mongodb_direct.py          # MongoDB direto (8 testes)
```

### 1. Testes de API Completa (test_integration_api.py)

**11 testes** validando endpoints REST e GraphQL:

```python
# Exemplo: Teste de Health Check
@pytest.mark.asyncio
async def test_health_check(self, api_client):
    """Testa endpoint de saúde da API"""
    response = await api_client.get("/health")
    assert response.status_code == 200
    assert "healthy" in response.text.lower()

# Exemplo: Teste de Query GraphQL
@pytest.mark.asyncio
async def test_graphql_users_query(self, api_client):
    """Testa listagem de usuários via GraphQL"""
    query = {
        "query": """
        query {
            users {
                id name email age
            }
        }
        """
    }
    response = await api_client.post("/graphql", json=query)
    assert response.status_code == 200
    data = response.json()
    assert "users" in data["data"]
```

### 2. Testes de Pedidos (test_integration_orders.py)

**10 testes** validando fluxo completo de pedidos:

```python
@pytest.mark.asyncio
async def test_order_workflow(self, api_client, test_user):
    """Testa fluxo: criar pedido → buscar → validar"""
    # 1. Criar pedido
    create_mutation = {
        "query": """
        mutation CreateOrder($input: OrderInputType!) {
            createOrder(input: $input) {
                id userId totalAmount status
            }
        }
        """,
        "variables": {
            "input": {
                "userId": test_user["id"],
                "products": ['{"produto": "Item", "preco": 29.90}'],
                "totalAmount": 29.90,
                "status": "pending"
            }
        }
    }
    response = await api_client.post("/graphql", json=create_mutation)
    order_id = response.json()["data"]["createOrder"]["id"]

    # 2. Buscar pedido criado
    query = {"query": f'query {{ order(id: "{order_id}") {{ status }} }}'}
    response = await api_client.post("/graphql", json=query)

    # 3. Validar persistência
    assert response.json()["data"]["order"]["status"] == "pending"
```

### 3. Testes Docker (test_docker_integration.py)

**6 testes** validando ambiente containerizado:

```python
@pytest.mark.asyncio
async def test_backend_health_check(self):
    """Verifica backend no container Docker"""
    base_url = os.getenv("FASTAPI_HOST", "localhost")
    port = os.getenv("FASTAPI_PORT", "8000")

    async with httpx.AsyncClient() as client:
        response = await client.get(f"http://{base_url}:{port}/health")
        assert response.status_code == 200
```

## Coleção Postman - Testes de Integração Manual

### Visão Geral da Coleção

![Coleção Postman Dover API](img/postman.png)

A coleção Postman contém **39 requisições** organizadas em categorias, com testes automatizados em cada endpoint.

### Estrutura da Coleção

```json
Dover API - Coleção Completa
├── 🏠 Endpoints Básicos (3)
│   ├── Health Check
│   ├── Landing Page
│   └── API Documentation
├── 🔐 Autenticação (8)
│   ├── Login Admin
│   ├── Login Usuário
│   ├── Registrar Usuário
│   └── Obter Perfil
├── 👥 Gestão de Usuários (6)
│   ├── Listar Usuários (Admin)
│   ├── Criar Usuário
│   └── Atualizar/Deletar
├── 📦 Sistema de Pedidos (10)
│   ├── Listar Pedidos
│   ├── Criar Pedido
│   ├── Filtrar por Status
│   └── Validações
├── 🔍 GraphQL Queries (8)
│   ├── Queries Complexas
│   ├── Mutations
│   └── Introspecção
└── 📊 Streamlit Dashboard (4)
    ├── Status Dashboard
    ├── Iniciar/Parar
    └── Métricas
```

### Exemplo: Teste de Login com Validação Automática

```json
{
  "name": "Login do Administrador",
  "event": [
    {
      "listen": "test",
      "script": {
        "exec": [
          "pm.test('Status code is 200', function () {",
          "    pm.response.to.have.status(200);",
          "});",
          "",
          "pm.test('Response contains access token', function () {",
          "    const responseJson = pm.response.json();",
          "    pm.expect(responseJson).to.have.property('access_token');",
          "    pm.environment.set('authToken', responseJson.access_token);",
          "});",
          "",
          "pm.test('Token type is bearer', function () {",
          "    const responseJson = pm.response.json();",
          "    pm.expect(responseJson.token_type).to.eql('bearer');",
          "});"
        ]
      }
    }
  ],
  "request": {
    "method": "POST",
    "header": [],
    "body": {
      "mode": "raw",
      "raw": "{\n  \"username\": \"admin\",\n  \"password\": \"admin123\"\n}",
      "options": { "raw": { "language": "json" } }
    },
    "url": { "raw": "{{baseUrl}}/auth/login" }
  }
}
```

### Variáveis de Ambiente Postman

```json
{
  "baseUrl": "http://localhost:8000",
  "authToken": "{{generated_token}}",
  "testUserId": "{{dynamic_user_id}}",
  "testOrderId": "{{dynamic_order_id}}"
}
```

### Testes Automáticos na Coleção

Cada requisição inclui validações:

1. **Status Code**: Verifica código HTTP esperado
2. **Schema Validation**: Valida estrutura da resposta
3. **Business Rules**: Valida regras de negócio
4. **Performance**: Verifica tempo de resposta
5. **Data Persistence**: Valida persistência no banco

## Executando os Testes

### Testes Backend (pytest)

```bash
# Pré-requisito: Backend rodando
cd codigofonte
docker-compose --profile dev up -d

# Executar todos os testes de integração
cd backend
pytest test/test_integration_*.py -v

# Executar categoria específica
pytest test/test_integration_api.py -v        # API completa
pytest test/test_integration_orders.py -v     # Pedidos
pytest test/test_docker_integration.py -v     # Docker

# Com relatório de cobertura
pytest test/test_integration_*.py --cov=app --cov-report=html
```

### Testes Postman

#### Importar Coleção

1. Abrir Postman
2. **Import** → Selecionar `codigofonte/templates/postman_completo.json`
3. Criar Environment:
   - `baseUrl`: `http://localhost:8000`
4. **Run Collection** para executar todos os testes

#### Executar via CLI (Newman)

```bash
# Instalar Newman
npm install -g newman

# Executar coleção completa
newman run codigofonte/templates/postman_completo.json \
  --environment postman_environment.json \
  --reporters cli,json,html

# Executar pasta específica
newman run postman_completo.json \
  --folder "🔐 Autenticação"
```

## Fixtures e Configurações

### Fixtures pytest (conftest.py)

```python
import pytest
import httpx

@pytest.fixture
def api_client(self):
    """Cliente HTTP base"""
    return httpx.AsyncClient(
        base_url="http://localhost:8000",
        timeout=30.0
    )

@pytest.fixture
async def authenticated_client(self):
    """Cliente autenticado como admin"""
    async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
        response = await client.post(
            "/auth/login",
            json={"username": "admin", "password": "admin123"}
        )
        token = response.json()["access_token"]
        client.headers["Authorization"] = f"Bearer {token}"
        yield client

@pytest.fixture
async def test_user(self, api_client):
    """Cria usuário de teste único"""
    import uuid
    mutation = {
        "query": """mutation CreateUser($input: UserInputType!) {
            createUser(input: $input) { id name email }
        }""",
        "variables": {
            "input": {
                "name": "Teste User",
                "email": f"test_{uuid.uuid4()}@test.com",
                "age": 30
            }
        }
    }
    response = await api_client.post("/graphql", json=mutation)
    return response.json()["data"]["createUser"]
```

## Problemas Comuns e Soluções

### 1. Backend não responde

**Sintoma**: `httpx.ConnectError: Connection refused`

**Solução**:

```bash
# Verificar container
docker ps | grep dover-backend

# Reiniciar
docker-compose --profile dev restart dover-backend

# Verificar logs
docker logs dover-backend
```

### 2. MongoDB não conectado

**Sintoma**: Erros em queries de banco

**Solução**:

```bash
# Verificar DATABASE_TYPE
docker exec dover-backend env | grep DATABASE_TYPE

# Testar conexão
docker exec dover-backend python -c "
from app.database import connect_to_mongo
import asyncio
asyncio.run(connect_to_mongo())
print('Conexão OK')
"
```

### 3. Autenticação falha no Postman

**Sintoma**: 401 Unauthorized

**Solução**:

1. Executar request "Login do Administrador" primeiro
2. Verificar se token foi salvo em `{{authToken}}`
3. Conferir header: `Authorization: Bearer {{authToken}}`

### 4. Timeout em testes

**Sintoma**: `httpx.ReadTimeout`

**Solução**:

```python
# Aumentar timeout
@pytest.fixture
def api_client(self):
    return httpx.AsyncClient(
        base_url="http://localhost:8000",
        timeout=60.0  # Aumentar para 60s
    )
```

## Boas Práticas

### 1. Isolamento de Dados

```python
# Usar UUIDs para evitar conflitos
import uuid

unique_email = f"test_{uuid.uuid4()}@test.com"
```

### 2. Cleanup após Testes

```python
@pytest.fixture
async def cleanup():
    yield
    # Limpar dados de teste após execução
    await cleanup_test_data()
```

### 3. Marcadores pytest

```python
@pytest.mark.integration
@pytest.mark.slow
@pytest.mark.asyncio
async def test_complex_workflow(self):
    pass
```

### 4. Retry para Testes Flaky

```python
from tenacity import retry, stop_after_attempt

@retry(stop=stop_after_attempt(3))
async def test_flaky_endpoint(self):
    pass
```

## Métricas e Resultados

### Tempo de Execução

```bash
# Medir performance dos testes
pytest test/test_integration_*.py --durations=10

# Exemplo de saída:
# slowest durations:
# 2.45s test_integration_orders.py::test_order_workflow
# 1.89s test_integration_api.py::test_graphql_users_query
# 0.95s test_docker_integration.py::test_backend_health_check
```

### Cobertura de Código

```bash
# Gerar relatório de cobertura
pytest test/test_integration_*.py --cov=app --cov-report=term

# Exemplo:
# Name                    Stmts   Miss  Cover
# -------------------------------------------
# app/main.py               45      2    95%
# app/auth/routes.py        78      5    94%
# app/graphql_schema.py    125      8    94%
# -------------------------------------------
# TOTAL                    248     15    94%
```

### Relatórios Postman

```bash
# Gerar relatório HTML com Newman
newman run postman_completo.json \
  --reporters html \
  --reporter-html-export newman-report.html

# Abrir relatório
open newman-report.html
```

## CI/CD Integration

### GitHub Actions

```yaml
name: Integration Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      mongodb:
        image: mongo:latest
        ports:
          - 27017:27017

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: "3.11"

      - name: Install dependencies
        run: |
          cd codigofonte/backend
          pip install uv
          uv sync --extra test

      - name: Start backend
        run: |
          cd codigofonte/backend
          uvicorn app.main:app --host 0.0.0.0 --port 8000 &
          sleep 5

      - name: Run pytest integration tests
        env:
          DATABASE_TYPE: local
          MONGODB_URL: mongodb://localhost:27017/dover_test
        run: |
          cd codigofonte/backend
          uv run pytest test/test_integration_*.py -v

      - name: Run Postman tests
        run: |
          npm install -g newman
          newman run codigofonte/templates/postman_completo.json \
            --environment postman_env_ci.json
```
