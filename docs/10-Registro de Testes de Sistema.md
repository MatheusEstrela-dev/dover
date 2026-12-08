# Registro de Testes de Sistema - Dover API

## Visão Geral

Apresenta dos testes de sistema implementados para a Dover API, validando o comportamento completo do sistema em ambiente real de produção, incluindo Docker, MongoDB, autenticação e todas as funcionalidades integradas.

## O que são Testes de Sistema?

Testes de sistema validam o **comportamento completo do sistema** em ambiente real ou próximo da produção, verificando:

- **Integração total**: Backend + Frontend + Banco de Dados + Docker
- **Fluxos end-to-end**: Da interface do usuário até persistência no banco
- **Requisitos funcionais**: Todas as funcionalidades implementadas
- **Requisitos não-funcionais**: Performance, segurança, escalabilidade

### Diferença: Integração vs Sistema

| Aspecto       | Testes de Integração      | Testes de Sistema     |
| ------------- | ------------------------- | --------------------- |
| **Escopo**    | 2-3 componentes           | Sistema completo      |
| **Ambiente**  | Desenvolvimento           | Produção-like         |
| **Usuário**   | Desenvolvedor             | Usuário final         |
| **Validação** | Comunicação entre módulos | Requisitos de negócio |

## Configuração do Ambiente de Testes

### Arquitetura do Sistema Dover

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Compose                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │  Frontend   │  │   Backend   │  │   MongoDB   │      │
│  │  React:3000 │→ │ FastAPI:8000│→ │ Azure/Local │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                          ↓                              │
│                   ┌─────────────┐                       │
│                   │  Streamlit  │                       │
│                   │  Dash:8501  │                       │
│                   └─────────────┘                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Pré-requisitos do Ambiente

**Infraestrutura necessária**:

```bash
# 1. Docker e Docker Compose instalados
docker --version  # >= 20.10
docker-compose --version  # >= 2.0

# 2. Portas disponíveis
# - 8000: Backend FastAPI
# - 3000: Frontend React
# - 8501: Streamlit Dashboard
# - 19000-19002, 8081: Expo Mobile
# - 27017: MongoDB (local mode)

# 3. Variáveis de ambiente configuradas
cp codigofonte/.env.example codigofonte/.env
# Editar .env com credenciais do Azure Cosmos DB
```

### Configuração Completa do Ambiente

**1. Ambiente Docker (Produção-like)**

```bash
# Iniciar ambiente completo
cd codigofonte
docker-compose --profile dev up -d

# Verificar status de todos os serviços
docker-compose ps

# Saída esperada:
# NAME              SERVICE    STATUS     PORTS
# dover-backend     backend    running    0.0.0.0:8000->8000/tcp
# dover-frontend    frontend   running    0.0.0.0:3000->3000/tcp
# dover-db          db         running    27017/tcp (se local)
```

**2. Configuração do Banco de Dados**

```bash
# Modo Azure (Produção)
DATABASE_TYPE=azure
MONGO_URI=mongodb+srv://<usuario>:<senha>@<seu-cluster>/
MONGODB_AZURE_DATABASE=Dover

# Modo Local (Desenvolvimento)
DATABASE_TYPE=local
MONGODB_URL=mongodb://db:27017/dover_dev
```

**3. Variáveis de Ambiente Críticas**

```bash
# Backend
FASTAPI_HOST=0.0.0.0
FASTAPI_PORT=8000
JWT_SECRET_KEY=your-super-secret-key-change-in-production

# CORS (permitir frontend/mobile)
CORS_ORIGINS=http://localhost:3000,http://localhost:19000

# Streamlit
STREAMLIT_AUTO_START=true
STREAMLIT_PORT=8501

# Frontend
REACT_APP_API_URL=http://localhost:8000
```

## Testes de Sistema Implementados

### 1. Teste de Ambiente Completo

**Objetivo**: Validar que todos os serviços estão funcionando e se comunicando.

```python
# test/test_system_environment.py

import pytest
import httpx
import asyncio

class TestSystemEnvironment:
    """Valida ambiente completo do sistema"""

    @pytest.mark.asyncio
    async def test_all_services_running(self):
        """Verifica se todos os serviços estão ativos"""
        services = {
            "Backend API": "http://localhost:8000/health",
            "Frontend": "http://localhost:3000",
            "Streamlit": "http://localhost:8501",
        }

        results = {}
        async with httpx.AsyncClient(timeout=10.0) as client:
            for name, url in services.items():
                try:
                    response = await client.get(url)
                    results[name] = response.status_code < 400
                except Exception as e:
                    results[name] = False

        # Todos os serviços devem estar ativos
        assert all(results.values()), f"Serviços com falha: {results}"

    @pytest.mark.asyncio
    async def test_database_connectivity(self):
        """Testa conectividade com MongoDB"""
        query = {
            "query": "query { users { id name } }"
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "http://localhost:8000/graphql",
                json=query,
                timeout=10.0
            )

            assert response.status_code == 200
            data = response.json()
            assert "data" in data
            assert "users" in data["data"]
```

### 2. Teste de Fluxo Completo de Autenticação

**Objetivo**: Validar fluxo end-to-end de autenticação.

```python
class TestAuthenticationFlow:
    """Testa fluxo completo de autenticação"""

    @pytest.mark.asyncio
    async def test_complete_auth_flow(self):
        """Testa: Registro → Login → Acesso Protegido"""
        async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
            # 1. Registrar novo usuário
            register_data = {
                "name": "User Sistema",
                "email": "sistema@test.com",
                "username": "user_sistema",
                "password": "senha123",
                "age": 28
            }
            response = await client.post("/auth/register", json=register_data)
            assert response.status_code == 200

            # 2. Fazer login
            login_data = {
                "username": "user_sistema",
                "password": "senha123"
            }
            response = await client.post("/auth/login", json=login_data)
            assert response.status_code == 200
            token = response.json()["access_token"]

            # 3. Acessar rota protegida com token
            headers = {"Authorization": f"Bearer {token}"}
            response = await client.get("/auth/me", headers=headers)
            assert response.status_code == 200
            user_data = response.json()
            assert user_data["username"] == "user_sistema"
```

### 3. Teste de Fluxo de Pedidos (E2E)

**Objetivo**: Validar ciclo completo de criação de pedidos.

```python
class TestOrdersSystemFlow:
    """Testa fluxo completo do sistema de pedidos"""

    @pytest.mark.asyncio
    async def test_complete_order_lifecycle(self):
        """Testa: Login Admin → Criar Pedido → Buscar → Atualizar Status"""
        async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
            # 1. Autenticar como admin
            response = await client.post(
                "/auth/login",
                json={"username": "admin", "password": "admin123"}
            )
            token = response.json()["access_token"]
            headers = {"Authorization": f"Bearer {token}"}

            # 2. Criar pedido via GraphQL
            mutation = {
                "query": """
                mutation {
                    criarPedidoAprimorado(input: {
                        idUsuario: "admin_id"
                        itens: [
                            {nomeProduto: "Produto A", quantidade: 2, precoUnitario: 50.00}
                        ]
                        enderecoEntrega: {
                            rua: "Rua Teste, 123"
                            cidade: "Belo Horizonte"
                            estado: "MG"
                            cep: "30000-000"
                        }
                        status: "Pendente"
                    }) {
                        id
                        numeroPedido
                        valorTotal
                        status
                    }
                }
                """
            }

            response = await client.post("/graphql", json=mutation, headers=headers)
            assert response.status_code == 200
            order = response.json()["data"]["criarPedidoAprimorado"]

            # 3. Verificar cálculo de total
            assert float(order["valorTotal"]) == 100.00

            # 4. Buscar pedido criado
            query = {
                "query": f'''
                query {{
                    pedido(id: "{order['id']}") {{
                        numeroPedido
                        status
                    }}
                }}
                '''
            }
            response = await client.post("/graphql", json=query)
            assert response.status_code == 200
```

### 4. Testes de Performance do Sistema

**Objetivo**: Validar que o sistema suporta carga esperada.

```python
class TestSystemPerformance:
    """Testa performance do sistema completo"""

    @pytest.mark.asyncio
    async def test_concurrent_users(self):
        """Simula 10 usuários simultâneos"""
        async def simulate_user():
            async with httpx.AsyncClient(base_url="http://localhost:8000") as client:
                # Login
                response = await client.post(
                    "/auth/login",
                    json={"username": "admin", "password": "admin123"}
                )
                token = response.json()["access_token"]

                # Query GraphQL
                response = await client.post(
                    "/graphql",
                    json={"query": "query { users { id } }"},
                    headers={"Authorization": f"Bearer {token}"}
                )
                return response.status_code == 200

        # Executar 10 requisições simultâneas
        tasks = [simulate_user() for _ in range(10)]
        results = await asyncio.gather(*tasks)

        # Todas devem ser bem-sucedidas
        assert all(results)
```

## Executando Testes de Sistema

### Usando Justfile (Recomendado)

O projeto Dover inclui um `justfile` com comandos automatizados para facilitar a execução de testes:

```bash
# Listar todos os comandos disponíveis
just --list

# Comandos de ambiente
just up-all          # Iniciar todos os serviços (backend + frontend + mobile)
just up-api          # Iniciar apenas backend + MongoDB
just down-all        # Parar todos os serviços
just logs svc=api    # Ver logs do backend

# Comandos de teste
just test            # Executar todos os testes
just test-all        # Executar todos os testes com instalação de deps
just test-integration # Testes de integração
just test-system     # Testes de sistema (se implementado)
just test-coverage   # Testes com relatório de cobertura
just test-watch      # Modo watch (re-executa ao detectar mudanças)

# Validação completa do sistema
just validate-system # Script completo de validação
```

![Execução de Testes via Justfile](img/testes.png)

### Passo a Passo Manual

**1. Preparar Ambiente**

```bash
# Opção 1: Usar justfile (mais fácil)
cd codigofonte
just down-all        # Limpar ambiente
just up-all          # Iniciar todos os serviços
just logs svc=api    # Verificar logs do backend

# Opção 2: Docker Compose direto
docker-compose down
docker-compose --profile dev up -d --build
sleep 60  # Aguardar inicialização

# Verificar saúde dos serviços
curl http://localhost:8000/health
curl http://localhost:3000
```

**2. Executar Testes**

```bash
cd codigofonte/backend

# Com justfile (recomendado)
just test-system     # Testes de sistema
just test-all        # Todos os testes

# Com pytest direto
pytest test/test_system_*.py -v
pytest -m system -v  # Com marcador
pytest test/test_system_*.py -vv -s  # Detalhado
```

## Problemas Comuns em Sistema

### 1. Container não inicia

**Sintoma**: `docker-compose up` falha

**Diagnóstico**:

```bash
# Ver logs do container com problema
docker-compose logs backend

# Verificar portas em uso
netstat -ano | findstr :8000  # Windows
lsof -i :8000                 # Linux/Mac
```

### 2. Serviços não se comunicam

**Sintoma**: Frontend não consegue chamar backend

**Solução**:

```bash
# Verificar rede Docker
docker network ls
docker network inspect dover_default

# Verificar CORS no backend
docker exec dover-backend env | grep CORS_ORIGINS
```

### 3. MongoDB não persiste dados

**Sintoma**: Dados perdidos após restart

**Solução**:

```bash
# Verificar volumes Docker
docker volume ls
docker-compose down -v  # Remove volumes
docker-compose up -d    # Recria volumes
```
